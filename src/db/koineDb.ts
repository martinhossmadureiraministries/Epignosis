import Dexie, { type Table, type Transaction } from 'dexie';
import { CURATED_LEXICON } from '../data/curatedLexicon';
import { INITIAL_LEXICON, type LexiconEntry } from '../data/lexiconData';
import { SBLGNT_CORPUS } from '../data/sblgntCorpus';
import type { NtVerse } from '../lib/morphGntParser';
import { normalizeGreekNFC } from '../lib/greekOrthography';
import type {
  AcademyDraftRecord,
  AcademyLessonRecord,
  CompetencyMasteryRecord,
  NotebookEntry,
  ReaderProfile,
} from '../lib/academy/records';
import {
  createInitialSrsState,
  getSrsKey,
  normalizeStrongsCode,
  type SrsCardState,
} from '../lib/sm2';

export interface LessonProgressRecord {
  lessonId: string;
  moduleId: string;
  completed: boolean;
  quizScore: number;
  completedAt: number;
  /** Melhor pontuação histórica (refazer o quiz nunca reduz o recorde). */
  bestQuizScore?: number;
  attempts?: number;
  /** Último passo visitado: exposicao -> laboratorio -> leitura -> quiz. */
  lastStep?: 'exposicao' | 'laboratorio' | 'leitura' | 'quiz';
  /** IDs antigos reconhecidos caso uma lição seja renumerada entre versões. */
  legacyIds?: string[];
}

export interface BlindTranslationRecord {
  verseId: string;
  userText: string;
  updatedAt: number;
  revealedAt?: number;
  selfScore?: 0 | 1 | 2 | 3 | 4 | 5;
}

export interface GameStatRecord {
  gameId: string;
  bestScore: number;
  plays: number;
  lastPlayedAt: number;
}

export interface GameRunRecord {
  runId?: number;
  gameId: string;
  score: number;
  xpAwarded: number;
  playedAt: number;
  durationSec: number;
  dateKey: string;
  mistakes?: Array<{ strongs?: string; prompt: string; topic?: string }>;
}

export interface XpLedgerRecord {
  eventId?: number;
  source: 'lesson' | 'srs' | 'game' | 'translation' | 'daily' | 'placement';
  amount: number;
  refId: string;
  dateKey: string;
  createdAt: number;
}

export interface DailyChallengeRecord {
  dateKey: string;
  seed: number;
  score: number;
  totalItems: number;
  xpAwarded: number;
  completedAt: number;
  answers: boolean[];
}

export interface DailyActivityRecord {
  dateKey: string; // YYYY-MM-DD local
  reviewsCount: number;
  lessonsCompleted: number;
  translationsSaved: number;
  gamesPlayed: number;
  updatedAt: number;
}

export interface UserStatsRecord {
  id: 'singleton';
  xpTotal: number;
  longestStreak: number;
  placementLevel?: 1 | 2 | 3 | 4 | 5;
  placementCompletedAt?: number;
  updatedAt: number;
}

export function toLocalDateKey(ts = Date.now()): string {
  const d = new Date(ts);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface LegacyLexiconRow extends Partial<LexiconEntry> {
  lemma: string;
  strongs?: string;
}

interface LegacySrsRow {
  lemma: string;
  strongs?: string;
  repetitions?: number;
  interval?: number;
  easeFactor?: number;
  nextReview?: number;
  lastReviewed?: number;
  lapses?: number;
}

function resolveCanonicalStrongs(
  lemmaRaw: string,
  strongsRaw: string | undefined,
  strongsByLemma: Map<string, string>,
): string {
  const lemma = normalizeGreekNFC(lemmaRaw || 'unknown');
  const known = strongsByLemma.get(lemma);
  if (known && known !== 'G0000') return known;
  return getSrsKey(strongsRaw, lemma);
}

function mergeSrsCards(existing: SrsCardState | undefined, incoming: SrsCardState): SrsCardState {
  if (!existing) return incoming;
  const existingRank = (existing.lastReviewed ?? 0) * 100 + existing.repetitions;
  const incomingRank = (incoming.lastReviewed ?? 0) * 100 + incoming.repetitions;
  const winner = incomingRank >= existingRank ? incoming : existing;
  return {
    ...winner,
    lapses: Math.max(existing.lapses ?? 0, incoming.lapses ?? 0),
  };
}

export class EpignosisDB extends Dexie {
  verses!: Table<NtVerse, string>;
  lexicon!: Table<LexiconEntry, string>;
  srsCards!: Table<SrsCardState, string>;
  lessonProgress!: Table<LessonProgressRecord, string>;
  blindTranslations!: Table<BlindTranslationRecord, string>;
  gameStats!: Table<GameStatRecord, string>;
  gameRuns!: Table<GameRunRecord, number>;
  xpLedger!: Table<XpLedgerRecord, number>;
  dailyChallenges!: Table<DailyChallengeRecord, string>;
  dailyActivity!: Table<DailyActivityRecord, string>;
  userStats!: Table<UserStatsRecord, string>;
  academyProgress!: Table<AcademyLessonRecord, string>;
  competencyMastery!: Table<CompetencyMasteryRecord, string>;
  academyDrafts!: Table<AcademyDraftRecord, string>;
  notebookEntries!: Table<NotebookEntry, string>;
  readerProfile!: Table<ReaderProfile, string>;

  constructor(name = 'KoineStudioOfflineDB') {
    super(name);

    this.version(1).stores({
      verses: 'id, bookOrder, chapter, verse',
      lexicon: 'lemma, strongs, freqNT',
      srsCards: 'lemma, nextReview, repetitions',
      lessonProgress: 'lessonId, moduleId, completed',
      blindTranslations: 'verseId, updatedAt',
      gameStats: 'gameId, bestScore',
    });

    this.version(2)
      .stores({
        verses: 'id, bookOrder, chapter, verse',
        lexicon: 'lemma, strongs, freqNT',
        srsCards: 'lemma, strongs, nextReview, repetitions',
        lessonProgress: 'lessonId, moduleId, completed',
        blindTranslations: 'verseId, updatedAt',
        gameStats: 'gameId, bestScore',
        dailyActivity: 'dateKey, updatedAt',
      })
      .upgrade(async (tx) => {
        const strongsByLemma = new Map(
          INITIAL_LEXICON.map((item) => [item.lemma, normalizeStrongsCode(item.strongs)]),
        );
        await tx
          .table('srsCards')
          .toCollection()
          .modify((card: LegacySrsRow) => {
            if (!card.strongs) {
              const matched = strongsByLemma.get(card.lemma);
              if (matched) card.strongs = matched;
            }
          });
      });

    // IndexedDB não permite alterar a primary key in-place (Dexie lança UpgradeError).
    // Fazemos uma troca atómica em 4 passos dentro da mesma transação de upgrade:
    // v3: copia para tabelas temporárias -> v4: remove antigas -> v5: recria com &strongs e funde -> v6: limpa.
    this.version(3)
      .stores({
        _legacyLexiconV2: 'lemma',
        _legacySrsCardsV2: 'lemma',
      })
      .upgrade(async (tx: Transaction) => {
        const lexRows = await tx.table('lexicon').toArray();
        const srsRows = await tx.table('srsCards').toArray();
        if (lexRows.length) await tx.table('_legacyLexiconV2').bulkPut(lexRows);
        if (srsRows.length) await tx.table('_legacySrsCardsV2').bulkPut(srsRows);
      });

    this.version(4).stores({
      lexicon: null,
      srsCards: null,
    });

    this.version(5)
      .stores({
        lexicon: '&strongs, lemma, freqNT',
        srsCards: '&strongs, lemma, nextReview, repetitions',
      })
      .upgrade(async (tx: Transaction) => {
        const strongsByLemma = new Map<string, string>();
        for (const e of INITIAL_LEXICON) {
          strongsByLemma.set(e.lemma, getSrsKey(e.strongs, e.lemma));
        }
        // Formas alternativas conhecidas do mesmo Strong
        strongsByLemma.set('ὁ', 'G3588');
        strongsByLemma.set('ἡ', 'G3588');
        strongsByLemma.set('τό', 'G3588');
        strongsByLemma.set('το', 'G3588');

        const legacyLex: LegacyLexiconRow[] = await tx.table('_legacyLexiconV2').toArray();
        const mergedLex = new Map<string, LexiconEntry>();
        for (const seed of INITIAL_LEXICON) {
          mergedLex.set(seed.strongs, seed);
        }
        for (const row of legacyLex) {
          if (!row?.lemma) continue;
          const lemma = normalizeGreekNFC(row.lemma);
          const key = resolveCanonicalStrongs(lemma, row.strongs, strongsByLemma);
          if (!mergedLex.has(key) && row.glossPt && row.definitionPt) {
            mergedLex.set(key, {
              lemma,
              strongs: key,
              transliteration: String(row.transliteration ?? ''),
              glossPt: String(row.glossPt),
              definitionPt: String(row.definitionPt),
              pos: String(row.pos ?? 'Vocábulo'),
              freqNT: Math.max(1, Number(row.freqNT ?? 1) || 1),
              ...(row.root ? { root: String(row.root) } : {}),
              exampleRef: String(row.exampleRef ?? '—'),
              exampleGreek: normalizeGreekNFC(String(row.exampleGreek ?? lemma)),
            });
          }
        }
        if (mergedLex.size) {
          await tx.table('lexicon').bulkPut([...mergedLex.values()]);
        }

        const legacySrs: LegacySrsRow[] = await tx.table('_legacySrsCardsV2').toArray();
        const mergedSrs = new Map<string, SrsCardState>();
        for (const row of legacySrs) {
          if (!row?.lemma) continue;
          const lemma = normalizeGreekNFC(row.lemma);
          const key = resolveCanonicalStrongs(lemma, row.strongs, strongsByLemma);
          const canonicalEntry = mergedLex.get(key);
          const normalized = createInitialSrsState(canonicalEntry?.lemma ?? lemma, row.nextReview ?? Date.now(), key);
          normalized.repetitions = Math.max(0, Number(row.repetitions ?? 0) || 0);
          normalized.interval = Math.max(0, Number(row.interval ?? 0) || 0);
          normalized.easeFactor = Number.isFinite(row.easeFactor) ? Number(row.easeFactor) : 2.5;
          normalized.lapses = Math.max(0, Number(row.lapses ?? 0) || 0);
          if (row.lastReviewed) normalized.lastReviewed = Number(row.lastReviewed);
          mergedSrs.set(key, mergeSrsCards(mergedSrs.get(key), normalized));
        }
        if (mergedSrs.size) {
          await tx.table('srsCards').bulkPut([...mergedSrs.values()]);
        }
      });

    this.version(6).stores({
      _legacyLexiconV2: null,
      _legacySrsCardsV2: null,
      verses: 'id, corpusId, bookOrder, chapter, verse, [bookOrder+chapter+verse]',
      gameRuns: '++runId, gameId, playedAt, dateKey, [gameId+playedAt]',
      xpLedger: '++eventId, source, refId, dateKey, [source+dateKey], createdAt',
      dailyChallenges: 'dateKey, completedAt',
      userStats: 'id, updatedAt',
    });

    // v7 (v1.1.0): NT completo vive no SQLite read-only nativo; Dexie recebe os 546 lemas curados
    // em português com frequência real no NT. Apenas lemas curados entram automaticamente no SM-2.
    this.version(7)
      .stores({
        lexicon: '&strongs, lemma, freqNT',
      })
      .upgrade(async (tx: Transaction) => {
        const now = Date.now();
        await tx.table('lexicon').bulkPut(CURATED_LEXICON);
        const existingKeys = new Set<string>(await tx.table('srsCards').toCollection().primaryKeys());
        const missingCards: SrsCardState[] = [];
        for (const entry of CURATED_LEXICON) {
          if (!existingKeys.has(entry.strongs)) {
            missingCards.push(createInitialSrsState(entry.lemma, now, entry.strongs));
          }
        }
        if (missingCards.length) {
          await tx.table('srsCards').bulkPut(missingCards);
        }
      });

    // v8 (v1.4.0): MIGRAÇÃO PURAMENTE ADITIVA — nenhuma tabela/chave v1–v7 é alterada.
    // XP, streak, SM-2, lições legadas, traduções e jogos permanecem intocados.
    this.version(8).stores({
      academyProgress: '&lessonId, courseId, unitId, completed, updatedAt',
      competencyMastery: '&competencyId, courseId, dueAt, updatedAt',
      academyDrafts: '&draftId, lessonId, updatedAt',
      notebookEntries: '&entryId, updatedAt, refId, strongs',
      readerProfile: '&id, updatedAt',
    });
  }
}

export const db = new EpignosisDB();

const seedPromises = new WeakMap<EpignosisDB, Promise<void>>();

/**
 * Seed idempotente: adiciona novos lemas/versículos também em instalações existentes
 * sem sobrescrever cartões SM-2 nem progresso do utilizador.
 */
export function ensureDatabaseSeeded(target: EpignosisDB = db): Promise<void> {
  const running = seedPromises.get(target);
  if (running) return running;

  const promise = (async () => {
    await target.open();

    const now = Date.now();
    const strongsByLemma = new Map<string, string>();
    for (const e of CURATED_LEXICON) {
      strongsByLemma.set(e.lemma, e.strongs);
    }
    strongsByLemma.set('ὁ', 'G3588');
    strongsByLemma.set('ἡ', 'G3588');
    strongsByLemma.set('τό', 'G3588');

    const normalizedCorpus: NtVerse[] = SBLGNT_CORPUS.map((v) => ({
      ...v,
      corpusId: v.corpusId ?? 'nt',
      greekText: normalizeGreekNFC(v.greekText),
      tokens: v.tokens.map((t) => {
        const lemma = normalizeGreekNFC(t.lemma);
        return {
          ...t,
          surface: normalizeGreekNFC(t.surface),
          lemma,
          strongs: strongsByLemma.get(lemma) ?? getSrsKey(t.strongs, lemma),
        };
      }),
    }));

    await target.transaction('rw', [target.verses, target.lexicon, target.srsCards], async () => {
      await target.verses.bulkPut(normalizedCorpus);

      // Upsert das entradas editoriais (atualiza frequência real/curadoria sem apagar entradas do utilizador)
      const existingLex = new Map<string, LexiconEntry>();
      for (const row of await target.lexicon.toArray()) existingLex.set(row.strongs, row);
      const lexToWrite = CURATED_LEXICON.filter((seed) => {
        const cur = existingLex.get(seed.strongs);
        return (
          !cur ||
          cur.curated !== true ||
          cur.freqNT !== seed.freqNT ||
          cur.definitionPt !== seed.definitionPt ||
          cur.glossPt !== seed.glossPt
        );
      });
      if (lexToWrite.length) {
        await target.lexicon.bulkPut(lexToWrite);
      }

      const existingSrs = new Set<string>(await target.srsCards.toCollection().primaryKeys());
      const missingCards: SrsCardState[] = [];
      for (const entry of CURATED_LEXICON) {
        if (!existingSrs.has(entry.strongs)) {
          missingCards.push(createInitialSrsState(entry.lemma, now, entry.strongs));
        }
      }
      if (missingCards.length) {
        await target.srsCards.bulkPut(missingCards);
      }
    });
  })().finally(() => {
    // Deduplica apenas execuções concorrentes; permite re-seed após importação 'replace'.
    seedPromises.delete(target);
  });

  seedPromises.set(target, promise);
  return promise;
}

export async function recordDailyActivity(
  delta: Partial<
    Pick<DailyActivityRecord, 'reviewsCount' | 'lessonsCompleted' | 'translationsSaved' | 'gamesPlayed'>
  >,
  ts = Date.now(),
  target: EpignosisDB = db,
): Promise<DailyActivityRecord> {
  const dateKey = toLocalDateKey(ts);
  return target.transaction('rw', target.dailyActivity, async () => {
    const existing = await target.dailyActivity.get(dateKey);
    const next: DailyActivityRecord = {
      dateKey,
      reviewsCount: (existing?.reviewsCount ?? 0) + (delta.reviewsCount ?? 0),
      lessonsCompleted: (existing?.lessonsCompleted ?? 0) + (delta.lessonsCompleted ?? 0),
      translationsSaved: (existing?.translationsSaved ?? 0) + (delta.translationsSaved ?? 0),
      gamesPlayed: (existing?.gamesPlayed ?? 0) + (delta.gamesPlayed ?? 0),
      updatedAt: ts,
    };
    await target.dailyActivity.put(next);
    return next;
  });
}

/** Consulta compatível com mapas indexados por Strong (v5+) ou por lema (v1–v2 em memória). */
export function lookupSrsCard(
  cardsByKey: Record<string, SrsCardState>,
  entry: { lemma: string; strongs?: string },
): SrsCardState | undefined {
  const key = getSrsKey(entry.strongs, entry.lemma);
  return cardsByKey[key] ?? cardsByKey[normalizeGreekNFC(entry.lemma)];
}
