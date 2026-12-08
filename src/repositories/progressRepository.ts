import type { LexiconEntry } from '../data/lexiconData';
import {
  db,
  ensureDatabaseSeeded,
  lookupSrsCard,
  toLocalDateKey,
  type BlindTranslationRecord,
  type DailyActivityRecord,
  type DailyChallengeRecord,
  type EpignosisDB,
  type GameRunRecord,
  type GameStatRecord,
  type LessonProgressRecord,
  type UserStatsRecord,
} from '../db/koineDb';
import type {
  AcademyLessonRecord,
  CompetencyMasteryRecord,
  NotebookEntry,
} from '../lib/academy/records';
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  type BackupImportMode,
  toBackupV2,
  type AnyBackupPayload,
  type BackupPayloadV2,
} from '../lib/backup';
import { calculateStreak } from '../lib/dashboardMetrics';
import { compareVersesCanonically, type MorphToken, type NtVerse } from '../lib/morphGntParser';
import { transliterateGreek } from '../lib/greekPhonetics';
import {
  calculateSM2,
  createInitialSrsState,
  getSrsKey,
  type SrsCardState,
} from '../lib/sm2';
import { computeDailyChallengeXp, computeGameXp, computeSrsXp, XP_RULES } from '../lib/xpEconomy';

export interface ProgressSnapshot {
  ready: boolean;
  verses: NtVerse[];
  lexicon: LexiconEntry[];
  /** Indexado por chave canónica Strong (ex.: 'G3056'). */
  srsCards: Record<string, SrsCardState>;
  completedLessons: Record<string, LessonProgressRecord>;
  blindTranslations: Record<string, BlindTranslationRecord>;
  gameStats: Record<string, GameStatRecord>;
  /** Últimas partidas com erros (máx. 25) para recomendar lições ligadas às lacunas. */
  recentMistakeRuns: GameRunRecord[];
  dailyActivity: Record<string, DailyActivityRecord>;
  dailyChallenges: Record<string, DailyChallengeRecord>;
  xpTotal: number;
  longestStreak: number;
  placementLevel?: 1 | 2 | 3 | 4 | 5;
  placementCompletedAt?: number;
  academyProgress: Record<string, AcademyLessonRecord>;
  competencyMastery: Record<string, CompetencyMasteryRecord>;
  notebookEntries: Record<string, NotebookEntry>;
}

export const EMPTY_SNAPSHOT: ProgressSnapshot = {
  ready: false,
  verses: [],
  lexicon: [],
  srsCards: {},
  completedLessons: {},
  blindTranslations: {},
  gameStats: {},
  recentMistakeRuns: [],
  dailyActivity: {},
  dailyChallenges: {},
  xpTotal: 0,
  longestStreak: 0,
  academyProgress: {},
  competencyMastery: {},
  notebookEntries: {},
};

export interface GameRunResult {
  xpAwarded: number;
  capped: boolean;
  bestScore: number;
}

/**
 * Contrato único de persistência de progresso.
 * A v1.0.0 usa DexieProgressRepository (100% local). Uma futura camada Supabase
 * poderá sincronizar este mesmo contrato sem alterar nenhum ecrã da UI.
 */
export interface ProgressRepository {
  loadSnapshot(): Promise<ProgressSnapshot>;
  completeLesson(
    lessonId: string,
    moduleId: string,
    quizScore: number,
    options?: { markComplete?: boolean; lastStep?: LessonProgressRecord['lastStep'] },
  ): Promise<{ xpAwarded: number; completed: boolean }>;
  updateLessonStep(
    lessonId: string,
    moduleId: string,
    step: NonNullable<LessonProgressRecord['lastStep']>,
  ): Promise<void>;
  recordGameRun(
    gameId: string,
    score: number,
    durationSec: number,
    mistakes?: Array<{ strongs?: string; prompt: string; topic?: string }>,
  ): Promise<GameRunResult>;
  saveBlindTranslation(verseId: string, userText: string, selfScore?: BlindTranslationRecord['selfScore']): Promise<{ xpAwarded: number }>;
  revealBlindTranslation(verseId: string, selfScore?: BlindTranslationRecord['selfScore']): Promise<void>;
  reviewSrsCard(card: SrsCardState, quality: 0 | 1 | 2 | 3 | 4 | 5, now?: number): Promise<SrsCardState>;
  addWordToSrs(token: Pick<MorphToken, 'lemma' | 'strongs' | 'glossPt' | 'lexiconDef' | 'pos' | 'freqNT' | 'surface'> & { exampleRef?: string }): Promise<SrsCardState>;
  importVerses(verses: NtVerse[]): Promise<void>;
  completeDailyChallenge(dateKey: string, seed: number, answers: boolean[], totalItems: number): Promise<{ xpAwarded: number; alreadyCompleted: boolean }>;
  savePlacement(level: 1 | 2 | 3 | 4 | 5): Promise<{ xpAwarded: number }>;
  exportBackup(settings?: Record<string, string>): Promise<BackupPayloadV2>;
  importBackup(backup: AnyBackupPayload, mode: BackupImportMode): Promise<{ safetySnapshot: BackupPayloadV2 }>;
}

const ALL_TABLES = (target: EpignosisDB) => [
  target.verses,
  target.lexicon,
  target.srsCards,
  target.lessonProgress,
  target.blindTranslations,
  target.gameStats,
  target.gameRuns,
  target.xpLedger,
  target.dailyChallenges,
  target.dailyActivity,
  target.userStats,
  target.academyProgress,
  target.competencyMastery,
  target.academyDrafts,
  target.notebookEntries,
  target.readerProfile,
];

export class DexieProgressRepository implements ProgressRepository {
  constructor(private readonly target: EpignosisDB = db) {}

  /**
   * Leitura ESTRITAMENTE read-only: é chamada dentro de Dexie liveQuery(), que proíbe
   * transações 'rw'. O seed corre ANTES da subscrição em ProgressProvider (e nos métodos de escrita).
   */
  async loadSnapshot(): Promise<ProgressSnapshot> {
    return this.target.transaction('r', ALL_TABLES(this.target), async () => {
      const [verses, lexicon, srsCards, lessons, blinds, games, mistakeRuns, activity, challenges, stats, academyLessons, compMastery, notes] =
        await Promise.all([
          this.target.verses.toArray(),
          this.target.lexicon.toArray(),
          this.target.srsCards.toArray(),
          this.target.lessonProgress.toArray(),
          this.target.blindTranslations.toArray(),
          this.target.gameStats.toArray(),
          this.target.gameRuns
            .orderBy('playedAt')
            .reverse()
            .filter((run) => Boolean(run.mistakes?.length))
            .limit(25)
            .toArray(),
          this.target.dailyActivity.toArray(),
          this.target.dailyChallenges.toArray(),
          this.target.userStats.get('singleton'),
          this.target.academyProgress.toArray(),
          this.target.competencyMastery.toArray(),
          this.target.notebookEntries.toArray(),
        ]);

      verses.sort(compareVersesCanonically);

      return {
        ready: true,
        verses,
        lexicon,
        srsCards: Object.fromEntries(srsCards.map((c) => [c.strongs, c])),
        completedLessons: Object.fromEntries(lessons.map((l) => [l.lessonId, l])),
        blindTranslations: Object.fromEntries(blinds.map((b) => [b.verseId, b])),
        gameStats: Object.fromEntries(games.map((g) => [g.gameId, g])),
        recentMistakeRuns: mistakeRuns,
        dailyActivity: Object.fromEntries(activity.map((d) => [d.dateKey, d])),
        dailyChallenges: Object.fromEntries(challenges.map((c) => [c.dateKey, c])),
        xpTotal: stats?.xpTotal ?? 0,
        longestStreak: stats?.longestStreak ?? 0,
        ...(stats?.placementLevel ? { placementLevel: stats.placementLevel } : {}),
        ...(stats?.placementCompletedAt ? { placementCompletedAt: stats.placementCompletedAt } : {}),
        academyProgress: Object.fromEntries(academyLessons.map((r) => [r.lessonId, r])),
        competencyMastery: Object.fromEntries(compMastery.map((c) => [c.competencyId, c])),
        notebookEntries: Object.fromEntries(notes.map((n) => [n.entryId, n])),
      };
    });
  }

  private async awardXp(params: {
    source: 'lesson' | 'srs' | 'game' | 'translation' | 'daily' | 'placement';
    amount: number;
    refId: string;
    now: number;
    unique?: boolean;
  }): Promise<number> {
    if (params.amount <= 0) return 0;
    if (params.unique) {
      const existing = await this.target.xpLedger.where('refId').equals(params.refId).first();
      if (existing) return 0;
    }
    const dateKey = toLocalDateKey(params.now);
    await this.target.xpLedger.add({
      source: params.source,
      amount: params.amount,
      refId: params.refId,
      dateKey,
      createdAt: params.now,
    });
    const stats = await this.getOrCreateStats(params.now);
    stats.xpTotal += params.amount;
    stats.updatedAt = params.now;
    await this.target.userStats.put(stats);
    return params.amount;
  }

  private async sumXpToday(source: 'srs' | 'game', dateKey: string, gameId?: string): Promise<number> {
    if (gameId) {
      const runs = await this.target.gameRuns
        .where('[gameId+playedAt]')
        .between([gameId, 0], [gameId, Number.MAX_SAFE_INTEGER])
        .filter((r) => r.dateKey === dateKey)
        .toArray();
      return runs.reduce((acc, r) => acc + r.xpAwarded, 0);
    }
    const entries = await this.target.xpLedger.where('[source+dateKey]').equals([source, dateKey]).toArray();
    return entries.reduce((acc, e) => acc + e.amount, 0);
  }

  private async getOrCreateStats(now: number): Promise<UserStatsRecord> {
    return (
      (await this.target.userStats.get('singleton')) ?? {
        id: 'singleton',
        xpTotal: 0,
        longestStreak: 0,
        updatedAt: now,
      }
    );
  }

  private async bumpDailyActivityAndStreak(
    delta: Partial<Pick<DailyActivityRecord, 'reviewsCount' | 'lessonsCompleted' | 'translationsSaved' | 'gamesPlayed'>>,
    now: number,
  ): Promise<void> {
    const dateKey = toLocalDateKey(now);
    const existing = await this.target.dailyActivity.get(dateKey);
    await this.target.dailyActivity.put({
      dateKey,
      reviewsCount: (existing?.reviewsCount ?? 0) + (delta.reviewsCount ?? 0),
      lessonsCompleted: (existing?.lessonsCompleted ?? 0) + (delta.lessonsCompleted ?? 0),
      translationsSaved: (existing?.translationsSaved ?? 0) + (delta.translationsSaved ?? 0),
      gamesPlayed: (existing?.gamesPlayed ?? 0) + (delta.gamesPlayed ?? 0),
      updatedAt: now,
    });

    const recent = await this.target.dailyActivity.toArray();
    const map = Object.fromEntries(recent.map((d) => [d.dateKey, d]));
    const currentStreak = calculateStreak(map, new Date(now));
    const stats = await this.getOrCreateStats(now);
    if (currentStreak > stats.longestStreak) {
      stats.longestStreak = currentStreak;
      stats.updatedAt = now;
      await this.target.userStats.put(stats);
    }
  }

  async completeLesson(
    lessonId: string,
    moduleId: string,
    quizScore: number,
    options?: { markComplete?: boolean; lastStep?: LessonProgressRecord['lastStep'] },
  ): Promise<{ xpAwarded: number; completed: boolean }> {
    await ensureDatabaseSeeded(this.target);
    const now = Date.now();
    const clamped = Math.max(0, Math.min(100, Math.round(quizScore)));
    const passed = clamped >= 70;
    const markComplete = options?.markComplete ?? passed;

    return this.target.transaction(
      'rw',
      [this.target.lessonProgress, this.target.xpLedger, this.target.userStats, this.target.dailyActivity],
      async () => {
        const existing = await this.target.lessonProgress.get(lessonId);
        const bestQuizScore = Math.max(existing?.bestQuizScore ?? existing?.quizScore ?? 0, clamped);
        const completed = Boolean(existing?.completed) || markComplete;
        const rec: LessonProgressRecord = {
          lessonId,
          moduleId,
          completed,
          quizScore: bestQuizScore,
          bestQuizScore,
          completedAt: existing?.completedAt ?? (completed ? now : 0),
          attempts: (existing?.attempts ?? 0) + 1,
          lastStep: options?.lastStep ?? 'quiz',
          ...(existing?.legacyIds ? { legacyIds: existing.legacyIds } : {}),
        };
        await this.target.lessonProgress.put(rec);

        let xpAwarded = 0;
        if (completed && !existing?.completed) {
          xpAwarded += await this.awardXp({
            source: 'lesson',
            amount: XP_RULES.lessonFirstComplete,
            refId: `lesson:${lessonId}:complete`,
            now,
            unique: true,
          });
          await this.bumpDailyActivityAndStreak({ lessonsCompleted: 1 }, now);
        }
        if (clamped === 100) {
          xpAwarded += await this.awardXp({
            source: 'lesson',
            amount: XP_RULES.lessonPerfectBonus,
            refId: `lesson:${lessonId}:perfect`,
            now,
            unique: true,
          });
        }
        return { xpAwarded, completed };
      },
    );
  }

  async updateLessonStep(
    lessonId: string,
    moduleId: string,
    step: NonNullable<LessonProgressRecord['lastStep']>,
  ): Promise<void> {
    await ensureDatabaseSeeded(this.target);
    await this.target.transaction('rw', this.target.lessonProgress, async () => {
      const existing = await this.target.lessonProgress.get(lessonId);
      await this.target.lessonProgress.put({
        lessonId,
        moduleId,
        completed: existing?.completed ?? false,
        quizScore: existing?.quizScore ?? 0,
        bestQuizScore: existing?.bestQuizScore ?? existing?.quizScore ?? 0,
        completedAt: existing?.completedAt ?? 0,
        attempts: existing?.attempts ?? 0,
        lastStep: step,
        ...(existing?.legacyIds ? { legacyIds: existing.legacyIds } : {}),
      });
    });
  }

  async recordGameRun(
    gameId: string,
    score: number,
    durationSec: number,
    mistakes?: Array<{ strongs?: string; prompt: string; topic?: string }>,
  ): Promise<GameRunResult> {
    await ensureDatabaseSeeded(this.target);
    const now = Date.now();
    const dateKey = toLocalDateKey(now);
    const safeScore = Math.max(0, Math.min(100_000, Math.round(score)));

    return this.target.transaction(
      'rw',
      [
        this.target.gameStats,
        this.target.gameRuns,
        this.target.xpLedger,
        this.target.userStats,
        this.target.dailyActivity,
        this.target.srsCards,
      ],
      async () => {
        const [gameToday, allGamesToday] = await Promise.all([
          this.sumXpToday('game', dateKey, gameId),
          this.sumXpToday('game', dateKey),
        ]);
        const { xp, capped } = computeGameXp({
          score: safeScore,
          durationSec,
          xpEarnedThisGameToday: gameToday,
          xpEarnedAllGamesToday: allGamesToday,
        });

        await this.target.gameRuns.add({
          gameId,
          score: safeScore,
          xpAwarded: xp,
          playedAt: now,
          durationSec: Math.max(0, Math.round(durationSec)),
          dateKey,
          ...(mistakes?.length ? { mistakes: mistakes.slice(0, 30) } : {}),
        });

        const existing = await this.target.gameStats.get(gameId);
        const bestScore = Math.max(existing?.bestScore ?? 0, safeScore);
        await this.target.gameStats.put({
          gameId,
          bestScore,
          plays: (existing?.plays ?? 0) + 1,
          lastPlayedAt: now,
        });

        const awarded = await this.awardXp({
          source: 'game',
          amount: xp,
          refId: `game:${gameId}:${now}:${Math.random().toString(36).slice(2, 8)}`,
          now,
        });
        await this.bumpDailyActivityAndStreak({ gamesPlayed: 1 }, now);

        // Erros alimentam o SM-2 (penaliza facilidade e traz o cartão para revisão)
        if (mistakes?.length) {
          const updated = new Set<string>();
          for (const m of mistakes.slice(0, 10)) {
            if (!m.strongs || updated.has(m.strongs)) continue;
            updated.add(m.strongs);
            const card = await this.target.srsCards.get(m.strongs);
            if (card && card.repetitions > 0) {
              await this.target.srsCards.put({
                ...card,
                easeFactor: Math.max(1.3, Number((card.easeFactor - 0.1).toFixed(2))),
                nextReview: Math.min(card.nextReview, now),
              });
            }
          }
        }

        return { xpAwarded: awarded, capped, bestScore };
      },
    );
  }

  async saveBlindTranslation(
    verseId: string,
    userText: string,
    selfScore?: BlindTranslationRecord['selfScore'],
  ): Promise<{ xpAwarded: number }> {
    await ensureDatabaseSeeded(this.target);
    const now = Date.now();
    const trimmed = userText.trim();
    if (trimmed.length < 3) throw new Error('A tradução deve ter pelo menos 3 caracteres.');

    return this.target.transaction(
      'rw',
      [this.target.blindTranslations, this.target.xpLedger, this.target.userStats, this.target.dailyActivity],
      async () => {
        const existing = await this.target.blindTranslations.get(verseId);
        const rec: BlindTranslationRecord = {
          verseId,
          userText: trimmed,
          updatedAt: now,
          ...(existing?.revealedAt ? { revealedAt: existing.revealedAt } : {}),
          ...(selfScore !== undefined ? { selfScore } : existing?.selfScore !== undefined ? { selfScore: existing.selfScore } : {}),
        };
        await this.target.blindTranslations.put(rec);

        let xpAwarded = 0;
        if (!existing) {
          xpAwarded = await this.awardXp({
            source: 'translation',
            amount: XP_RULES.translationFirstSave,
            refId: `translation:${verseId}:first`,
            now,
            unique: true,
          });
          await this.bumpDailyActivityAndStreak({ translationsSaved: 1 }, now);
        }
        return { xpAwarded };
      },
    );
  }

  async revealBlindTranslation(
    verseId: string,
    selfScore?: BlindTranslationRecord['selfScore'],
  ): Promise<void> {
    await ensureDatabaseSeeded(this.target);
    const now = Date.now();
    const existing = await this.target.blindTranslations.get(verseId);
    if (!existing) return;
    await this.target.blindTranslations.put({
      ...existing,
      revealedAt: existing.revealedAt ?? now,
      updatedAt: now,
      ...(selfScore !== undefined ? { selfScore } : {}),
    });
  }

  async reviewSrsCard(
    card: SrsCardState,
    quality: 0 | 1 | 2 | 3 | 4 | 5,
    now = Date.now(),
  ): Promise<SrsCardState> {
    await ensureDatabaseSeeded(this.target);
    const dateKey = toLocalDateKey(now);

    return this.target.transaction(
      'rw',
      [this.target.srsCards, this.target.xpLedger, this.target.userStats, this.target.dailyActivity],
      async () => {
        const updated = calculateSM2(card, quality, now);
        await this.target.srsCards.put(updated);

        const earnedToday = await this.sumXpToday('srs', dateKey);
        const xp = computeSrsXp(earnedToday);
        await this.awardXp({
          source: 'srs',
          amount: xp,
          refId: `srs:${updated.strongs}:${now}:${quality}`,
          now,
        });
        await this.bumpDailyActivityAndStreak({ reviewsCount: 1 }, now);
        return updated;
      },
    );
  }

  async addWordToSrs(
    token: Pick<MorphToken, 'lemma' | 'strongs' | 'glossPt' | 'lexiconDef' | 'pos' | 'freqNT' | 'surface'> & {
      exampleRef?: string;
    },
  ): Promise<SrsCardState> {
    await ensureDatabaseSeeded(this.target);
    const now = Date.now();
    const key = getSrsKey(token.strongs, token.lemma);

    return this.target.transaction('rw', [this.target.lexicon, this.target.srsCards], async () => {
      let lex = await this.target.lexicon.get(key);
      if (!lex) {
        lex = {
          lemma: token.lemma,
          strongs: key,
          transliteration: transliterateGreek(token.lemma, 'erasmian'),
          glossPt: token.glossPt,
          definitionPt: token.lexiconDef,
          pos: token.pos,
          freqNT: Math.max(1, token.freqNT || 1),
          exampleRef: token.exampleRef ?? 'SBLGNT',
          exampleGreek: token.surface,
        };
        await this.target.lexicon.put(lex);
      }
      const existing = await this.target.srsCards.get(key);
      if (existing) return existing;
      const card = createInitialSrsState(lex.lemma, now, key);
      await this.target.srsCards.put(card);
      return card;
    });
  }

  async importVerses(verses: NtVerse[]): Promise<void> {
    await ensureDatabaseSeeded(this.target);
    await this.target.verses.bulkPut(verses);
  }

  async completeDailyChallenge(
    dateKey: string,
    seed: number,
    answers: boolean[],
    totalItems: number,
  ): Promise<{ xpAwarded: number; alreadyCompleted: boolean }> {
    await ensureDatabaseSeeded(this.target);
    const now = Date.now();
    const score = answers.filter(Boolean).length;

    return this.target.transaction(
      'rw',
      [this.target.dailyChallenges, this.target.xpLedger, this.target.userStats, this.target.dailyActivity],
      async () => {
        const existing = await this.target.dailyChallenges.get(dateKey);
        const xp = computeDailyChallengeXp(score, totalItems);
        const alreadyCompleted = Boolean(existing);
        const xpAwarded = alreadyCompleted
          ? 0
          : await this.awardXp({
              source: 'daily',
              amount: xp,
              refId: `daily:${dateKey}`,
              now,
              unique: true,
            });

        await this.target.dailyChallenges.put({
          dateKey,
          seed,
          score: Math.max(existing?.score ?? 0, score),
          totalItems,
          xpAwarded: Math.max(existing?.xpAwarded ?? 0, xp),
          completedAt: existing?.completedAt ?? now,
          answers,
        });
        if (!alreadyCompleted) {
          await this.bumpDailyActivityAndStreak({ gamesPlayed: 1 }, now);
        }
        return { xpAwarded, alreadyCompleted };
      },
    );
  }

  async savePlacement(level: 1 | 2 | 3 | 4 | 5): Promise<{ xpAwarded: number }> {
    await ensureDatabaseSeeded(this.target);
    const now = Date.now();
    return this.target.transaction('rw', [this.target.userStats, this.target.xpLedger], async () => {
      const stats = await this.getOrCreateStats(now);
      stats.placementLevel = level;
      stats.placementCompletedAt = now;
      stats.updatedAt = now;
      await this.target.userStats.put(stats);
      const xpAwarded = await this.awardXp({
        source: 'placement',
        amount: XP_RULES.placementFirst,
        refId: 'placement:first',
        now,
        unique: true,
      });
      return { xpAwarded };
    });
  }

  async exportBackup(settings?: Record<string, string>): Promise<BackupPayloadV2> {
    await ensureDatabaseSeeded(this.target);
    return this.target.transaction('r', ALL_TABLES(this.target), async () => {
      const [
        lexicon,
        verses,
        srsCards,
        lessonProgress,
        blindTranslations,
        gameStats,
        gameRuns,
        xpLedger,
        dailyChallenges,
        dailyActivity,
        userStats,
        academyProgress,
        competencyMastery,
        academyDrafts,
        notebookEntries,
        readerProfile,
      ] = await Promise.all([
        this.target.lexicon.toArray(),
        this.target.verses.toArray(),
        this.target.srsCards.toArray(),
        this.target.lessonProgress.toArray(),
        this.target.blindTranslations.toArray(),
        this.target.gameStats.toArray(),
        this.target.gameRuns.toArray(),
        this.target.xpLedger.toArray(),
        this.target.dailyChallenges.toArray(),
        this.target.dailyActivity.toArray(),
        this.target.userStats.toArray(),
        this.target.academyProgress.toArray(),
        this.target.competencyMastery.toArray(),
        this.target.academyDrafts.toArray(),
        this.target.notebookEntries.toArray(),
        this.target.readerProfile.toArray(),
      ]);
      return {
        format: BACKUP_FORMAT,
        version: BACKUP_VERSION,
        appId: 'ao.martinhossmadureira.epignosiskoine',
        exportedAt: new Date().toISOString(),
        data: {
          lexicon,
          verses,
          srsCards,
          lessonProgress,
          blindTranslations,
          gameStats,
          gameRuns,
          xpLedger,
          dailyChallenges,
          dailyActivity,
          userStats,
          academyProgress,
          competencyMastery,
          academyDrafts,
          notebookEntries,
          readerProfile,
          ...(settings ? { settings } : {}),
        },
      };
    });
  }

  async importBackup(
    backup: AnyBackupPayload,
    mode: BackupImportMode,
  ): Promise<{ safetySnapshot: BackupPayloadV2 }> {
    await ensureDatabaseSeeded(this.target);
    const safetySnapshot = await this.exportBackup();
    const d = toBackupV2(backup).data;

    await this.target.transaction('rw', ALL_TABLES(this.target), async () => {
      if (mode === 'replace') {
        await Promise.all(ALL_TABLES(this.target).map((t) => t.clear()));
        // Remove auto-increment IDs antes de reimportar no modo replace
        await this.target.gameRuns.bulkAdd(
          d.gameRuns.map(({ runId, ...rest }) => {
            void runId;
            return rest;
          }),
        );
        await this.target.xpLedger.bulkAdd(
          d.xpLedger.map(({ eventId, ...rest }) => {
            void eventId;
            return rest;
          }),
        );
        if (d.verses.length) await this.target.verses.bulkPut(d.verses);
        if (d.lexicon.length) await this.target.lexicon.bulkPut(d.lexicon);
        if (d.srsCards.length) await this.target.srsCards.bulkPut(d.srsCards);
        if (d.lessonProgress.length) await this.target.lessonProgress.bulkPut(d.lessonProgress);
        if (d.blindTranslations.length) await this.target.blindTranslations.bulkPut(d.blindTranslations);
        if (d.gameStats.length) await this.target.gameStats.bulkPut(d.gameStats);
        if (d.dailyChallenges.length) await this.target.dailyChallenges.bulkPut(d.dailyChallenges);
        if (d.dailyActivity.length) await this.target.dailyActivity.bulkPut(d.dailyActivity);
        if (d.academyProgress.length) await this.target.academyProgress.bulkPut(d.academyProgress);
        if (d.competencyMastery.length) await this.target.competencyMastery.bulkPut(d.competencyMastery);
        if (d.academyDrafts.length) await this.target.academyDrafts.bulkPut(d.academyDrafts);
        if (d.notebookEntries.length) await this.target.notebookEntries.bulkPut(d.notebookEntries);
        if (d.readerProfile.length) await this.target.readerProfile.bulkPut(d.readerProfile);
        if (d.userStats.length) {
          await this.target.userStats.bulkPut(d.userStats);
        } else {
          const derivedXp = d.xpLedger.reduce((acc, e) => acc + e.amount, 0);
          await this.target.userStats.put({
            id: 'singleton',
            xpTotal: derivedXp,
            longestStreak: 0,
            updatedAt: Date.now(),
          });
        }
      } else {
        // MERGE: nunca apaga dados locais; funde mantendo o estado mais avançado/recente
        if (d.verses.length) await this.target.verses.bulkPut(d.verses);
        if (d.lexicon.length) await this.target.lexicon.bulkPut(d.lexicon);

        for (const incoming of d.srsCards) {
          const local = await this.target.srsCards.get(incoming.strongs);
          if (!local) {
            await this.target.srsCards.put(incoming);
          } else {
            const localRank = (local.lastReviewed ?? 0) * 100 + local.repetitions;
            const incomingRank = (incoming.lastReviewed ?? 0) * 100 + incoming.repetitions;
            const winner = incomingRank > localRank ? incoming : local;
            await this.target.srsCards.put({
              ...winner,
              lapses: Math.max(local.lapses ?? 0, incoming.lapses ?? 0),
            });
          }
        }

        for (const incoming of d.lessonProgress) {
          const local = await this.target.lessonProgress.get(incoming.lessonId);
          if (!local) {
            await this.target.lessonProgress.put(incoming);
          } else {
            const best = Math.max(local.bestQuizScore ?? local.quizScore, incoming.bestQuizScore ?? incoming.quizScore);
            await this.target.lessonProgress.put({
              ...(incoming.completedAt > local.completedAt ? incoming : local),
              completed: local.completed || incoming.completed,
              quizScore: best,
              bestQuizScore: best,
              attempts: Math.max(local.attempts ?? 1, incoming.attempts ?? 1),
            });
          }
        }

        for (const incoming of d.blindTranslations) {
          const local = await this.target.blindTranslations.get(incoming.verseId);
          if (!local || incoming.updatedAt > local.updatedAt) {
            await this.target.blindTranslations.put(incoming);
          }
        }

        for (const incoming of d.gameStats) {
          const local = await this.target.gameStats.get(incoming.gameId);
          await this.target.gameStats.put({
            gameId: incoming.gameId,
            bestScore: Math.max(local?.bestScore ?? 0, incoming.bestScore),
            plays: (local?.plays ?? 0) + (local && local.lastPlayedAt === incoming.lastPlayedAt ? 0 : incoming.plays),
            lastPlayedAt: Math.max(local?.lastPlayedAt ?? 0, incoming.lastPlayedAt),
          });
        }

        for (const incoming of d.dailyActivity) {
          const local = await this.target.dailyActivity.get(incoming.dateKey);
          if (!local) {
            await this.target.dailyActivity.put(incoming);
          } else if (local.updatedAt !== incoming.updatedAt) {
            await this.target.dailyActivity.put({
              dateKey: incoming.dateKey,
              reviewsCount: Math.max(local.reviewsCount, incoming.reviewsCount),
              lessonsCompleted: Math.max(local.lessonsCompleted, incoming.lessonsCompleted),
              translationsSaved: Math.max(local.translationsSaved, incoming.translationsSaved),
              gamesPlayed: Math.max(local.gamesPlayed, incoming.gamesPlayed),
              updatedAt: Math.max(local.updatedAt, incoming.updatedAt),
            });
          }
        }

        for (const incoming of d.dailyChallenges) {
          const local = await this.target.dailyChallenges.get(incoming.dateKey);
          if (!local || incoming.score > local.score) {
            await this.target.dailyChallenges.put({
              ...incoming,
              xpAwarded: Math.max(local?.xpAwarded ?? 0, incoming.xpAwarded),
            });
          }
        }

        // XP ledger: deduplica eventos únicos (refId + createdAt + amount)
        const existingEvents = new Set(
          (await this.target.xpLedger.toArray()).map((e) => `${e.refId}|${e.createdAt}|${e.amount}`),
        );
        let addedXp = 0;
        for (const e of d.xpLedger) {
          const sig = `${e.refId}|${e.createdAt}|${e.amount}`;
          if (!existingEvents.has(sig)) {
            existingEvents.add(sig);
            await this.target.xpLedger.add({
              source: e.source,
              amount: e.amount,
              refId: e.refId,
              dateKey: e.dateKey,
              createdAt: e.createdAt,
            });
            addedXp += e.amount;
          }
        }

        // v2 · Academia: fusão não destrutiva (melhor resultado, união de blocos e checks)
        for (const incoming of d.academyProgress) {
          const local = await this.target.academyProgress.get(incoming.lessonId);
          if (!local) { await this.target.academyProgress.put(incoming); continue; }
          const newer = incoming.updatedAt >= local.updatedAt ? incoming : local;
          const readAloud = { ...local.readAloudChecks };
          for (const [k, v] of Object.entries(incoming.readAloudChecks)) {
            readAloud[k] = Math.max(readAloud[k] ?? 0, v) as 1 | 2 | 3;
          }
          const wb = { ...local.workbookSelfScores };
          for (const [k, v] of Object.entries(incoming.workbookSelfScores)) wb[k] = Math.max(wb[k] ?? 0, v);
          const completedAt = local.completedAt && incoming.completedAt
            ? Math.min(local.completedAt, incoming.completedAt)
            : local.completedAt ?? incoming.completedAt;
          await this.target.academyProgress.put({
            ...newer,
            completed: local.completed || incoming.completed,
            mastered: local.mastered || incoming.mastered,
            bestOverallPct: Math.max(local.bestOverallPct, incoming.bestOverallPct),
            attempts: Math.max(local.attempts, incoming.attempts),
            completedBlocks: [...new Set([...local.completedBlocks, ...incoming.completedBlocks])],
            readAloudChecks: readAloud,
            workbookSelfScores: wb,
            remediatedCompetencies: [...new Set([...local.remediatedCompetencies, ...incoming.remediatedCompetencies])],
            ...(completedAt ? { completedAt } : {}),
          });
        }
        for (const incoming of d.competencyMastery) {
          const local = await this.target.competencyMastery.get(incoming.competencyId);
          if (!local) { await this.target.competencyMastery.put(incoming); continue; }
          const moreSeen = incoming.seen > local.seen ? incoming : local;
          const newer = incoming.updatedAt >= local.updatedAt ? incoming : local;
          await this.target.competencyMastery.put({
            ...newer,
            seen: moreSeen.seen,
            correct: moreSeen.correct,
            masteryPct: Math.max(local.masteryPct, incoming.masteryPct),
            lapses: Math.max(local.lapses, incoming.lapses),
          });
        }
        for (const incoming of d.academyDrafts) {
          const local = await this.target.academyDrafts.get(incoming.draftId);
          if (!local || incoming.updatedAt >= local.updatedAt) await this.target.academyDrafts.put(incoming);
        }
        for (const incoming of d.notebookEntries) {
          const local = await this.target.notebookEntries.get(incoming.entryId);
          if (!local || incoming.updatedAt >= local.updatedAt) await this.target.notebookEntries.put(incoming);
        }
        for (const incoming of d.readerProfile) {
          const local = await this.target.readerProfile.get(incoming.id);
          if (!local || incoming.updatedAt >= local.updatedAt) await this.target.readerProfile.put(incoming);
        }

        const localStats = await this.getOrCreateStats(Date.now());
        const incomingStats = d.userStats.find((u) => u.id === 'singleton');
        localStats.xpTotal += addedXp;
        localStats.longestStreak = Math.max(localStats.longestStreak, incomingStats?.longestStreak ?? 0);
        if (!localStats.placementLevel && incomingStats?.placementLevel) {
          localStats.placementLevel = incomingStats.placementLevel;
          localStats.placementCompletedAt = incomingStats.placementCompletedAt;
        }
        localStats.updatedAt = Date.now();
        await this.target.userStats.put(localStats);
      }
    });

    // Garante que seeds novos voltem a existir após um replace parcial
    if (mode === 'replace') {
      await ensureDatabaseSeeded(this.target);
    }
    return { safetySnapshot };
  }
}

export const progressRepository: ProgressRepository = new DexieProgressRepository();

export function getCardForEntry(
  snapshot: Pick<ProgressSnapshot, 'srsCards'>,
  entry: LexiconEntry,
): SrsCardState | undefined {
  return lookupSrsCard(snapshot.srsCards, entry);
}
