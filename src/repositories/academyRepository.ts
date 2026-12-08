import { CURATED_BY_STRONGS } from '../data/curatedLexicon';
import { db, ensureDatabaseSeeded, type EpignosisDB } from '../db/koineDb';
import {
  canCompleteAcademyLesson,
  mergeCompetencyMastery,
  type AssessmentResult,
} from '../lib/academy/engine';
import type {
  AcademyDraftRecord,
  AcademyLessonRecord,
  CompetencyMasteryRecord,
  NotebookEntry,
  ReaderProfile,
} from '../lib/academy/records';
import type { AcademyBlockId, AcademyLesson } from '../lib/academy/types';
import { progressRepository, type ProgressRepository } from './progressRepository';

export interface AcademyLessonState {
  record: AcademyLessonRecord;
  drafts: Record<string, AcademyDraftRecord>;
}

export function emptyAcademyRecord(lesson: AcademyLesson): AcademyLessonRecord {
  return {
    lessonId: lesson.id,
    courseId: lesson.courseId,
    unitId: lesson.unitId,
    completedBlocks: [],
    readAloudChecks: {},
    workbookSelfScores: {},
    lastOverallPct: 0,
    bestOverallPct: 0,
    competencyScores: {},
    remediatedCompetencies: [],
    mastered: false,
    completed: false,
    attempts: 0,
    updatedAt: 0,
  };
}

function draftKey(lessonId: string, kind: AcademyDraftRecord['kind'], itemId: string): string {
  return `${lessonId}:${kind}:${itemId}`;
}

/**
 * Persistência da Academia sobre as tabelas aditivas v8. XP, sequência de dias e SM-2 continuam
 * centralizados no ProgressRepository existente (nenhuma economia paralela).
 */
export class AcademyRepository {
  constructor(
    private readonly target: EpignosisDB = db,
    private readonly progress: Pick<ProgressRepository, 'completeLesson' | 'addWordToSrs'> = progressRepository,
  ) {}

  async loadLessonState(lesson: AcademyLesson): Promise<AcademyLessonState> {
    await ensureDatabaseSeeded(this.target);
    const [rec, drafts] = await Promise.all([
      this.target.academyProgress.get(lesson.id),
      this.target.academyDrafts.where('lessonId').equals(lesson.id).toArray(),
    ]);
    return {
      record: rec ?? emptyAcademyRecord(lesson),
      drafts: Object.fromEntries(drafts.map((d) => [`${d.kind}:${d.itemId}`, d])),
    };
  }

  private async patchRecord(
    lesson: AcademyLesson,
    mutator: (cur: AcademyLessonRecord) => AcademyLessonRecord,
  ): Promise<AcademyLessonRecord> {
    await ensureDatabaseSeeded(this.target);
    return this.target.transaction('rw', this.target.academyProgress, async () => {
      const cur = (await this.target.academyProgress.get(lesson.id)) ?? emptyAcademyRecord(lesson);
      const next = { ...mutator(cur), updatedAt: Date.now() };
      await this.target.academyProgress.put(next);
      return next;
    });
  }

  async markBlockDone(lesson: AcademyLesson, block: AcademyBlockId): Promise<AcademyLessonRecord> {
    return this.patchRecord(lesson, (cur) => ({
      ...cur,
      completedBlocks: cur.completedBlocks.includes(block) ? cur.completedBlocks : [...cur.completedBlocks, block],
    }));
  }

  async setReadAloudCheck(
    lesson: AcademyLesson,
    itemId: string,
    score: 1 | 2 | 3,
  ): Promise<AcademyLessonRecord> {
    return this.patchRecord(lesson, (cur) => ({
      ...cur,
      readAloudChecks: { ...cur.readAloudChecks, [itemId]: score },
    }));
  }

  async saveWorkbookSelfScore(
    lesson: AcademyLesson,
    itemId: string,
    pct: number,
  ): Promise<AcademyLessonRecord> {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    return this.patchRecord(lesson, (cur) => ({
      ...cur,
      workbookSelfScores: { ...cur.workbookSelfScores, [itemId]: clamped },
    }));
  }

  async saveDraft(
    lesson: AcademyLesson,
    kind: AcademyDraftRecord['kind'],
    itemId: string,
    text: string,
    revealed = false,
  ): Promise<void> {
    await ensureDatabaseSeeded(this.target);
    const id = draftKey(lesson.id, kind, itemId);
    await this.target.academyDrafts.put({
      draftId: id,
      lessonId: lesson.id,
      kind,
      itemId,
      text: text.slice(0, 30_000),
      revealed,
      updatedAt: Date.now(),
    });
  }

  /** Envia lemas da lição para o SM-2 de forma idempotente (não reinicia cartões existentes). */
  async addLemmasToSrs(lesson: AcademyLesson, onlyStrongs?: readonly string[]): Promise<{ added: number; alreadyPresent: number }> {
    await ensureDatabaseSeeded(this.target);
    const filter = onlyStrongs ? new Set(onlyStrongs) : null;
    let added = 0;
    let alreadyPresent = 0;
    for (const lem of lesson.blocks.lexico.items) {
      if (filter && !filter.has(lem.strongs)) continue;
      const existing = await this.target.srsCards.get(lem.strongs);
      const curated = CURATED_BY_STRONGS.get(lem.strongs);
      const firstForm = lem.exampleGreek.split(/\s+/).find((w) => w.normalize('NFC').startsWith(lem.lemma.slice(0, 3))) ?? lem.lemma;
      await this.progress.addWordToSrs({
        lemma: lem.lemma,
        strongs: lem.strongs,
        glossPt: curated?.glossPt ?? lem.glossPt,
        lexiconDef: curated?.definitionPt ?? `${lem.glossPt}. ${lem.phoneticNote}`,
        pos: curated?.pos ?? lem.posPt,
        freqNT: lem.freqNT,
        surface: firstForm,
        exampleRef: lem.exampleRef,
      });
      if (existing) alreadyPresent++;
      else added++;
    }
    return { added, alreadyPresent };
  }

  /**
   * Regista tentativa de avaliação + EWMA por competência. Só concede conclusão/XP quando
   * global ≥ passPct E todas as competências avaliadas ≥ masteryPct (direto ou após check).
   */
  async submitAssessment(
    lesson: AcademyLesson,
    result: AssessmentResult,
    remediationPassed: ReadonlySet<string>,
    checkAnswers: Readonly<Record<string, number>> = {},
  ): Promise<{ record: AcademyLessonRecord; completedNow: boolean; xpAwarded: number; competencies: CompetencyMasteryRecord[] }> {
    await ensureDatabaseSeeded(this.target);
    const now = Date.now();
    const canComplete = canCompleteAcademyLesson(result, remediationPassed);
    const updatedComps: CompetencyMasteryRecord[] = [];

    const record = await this.target.transaction(
      'rw',
      [this.target.academyProgress, this.target.competencyMastery],
      async () => {
        const cur = (await this.target.academyProgress.get(lesson.id)) ?? emptyAcademyRecord(lesson);
        const compScores: AcademyLessonRecord['competencyScores'] = { ...cur.competencyScores };
        for (const tally of result.byCompetency) {
          const check = result.needsRemediation.find((r) => r.competencyId === tally.competencyId)?.check;
          const checkOk = Boolean(check && checkAnswers[check.id] === check.correctIndex);
          const effectivePct = tally.mastered ? tally.pct : checkOk ? 100 : tally.pct;
          compScores[tally.competencyId] = { correct: tally.correct, total: tally.total, pct: effectivePct };
          const prev = await this.target.competencyMastery.get(tally.competencyId);
          const merged = mergeCompetencyMastery(
            prev,
            tally.competencyId,
            lesson,
            effectivePct,
            tally.total + (check ? 1 : 0),
            tally.correct + (checkOk ? 1 : 0),
            now,
          );
          await this.target.competencyMastery.put(merged);
          updatedComps.push(merged);
        }
        const remediated = new Set(cur.remediatedCompetencies);
        for (const r of result.needsRemediation) {
          if (remediationPassed.has(r.competencyId)) remediated.add(r.competencyId);
        }
        const alreadyCompleted = cur.completed;
        const next: AcademyLessonRecord = {
          ...cur,
          lastOverallPct: result.pct,
          bestOverallPct: Math.max(cur.bestOverallPct, result.pct),
          competencyScores: compScores,
          remediatedCompetencies: [...remediated],
          mastered: canComplete || cur.mastered,
          completed: canComplete || cur.completed,
          attempts: cur.attempts + 1,
          updatedAt: now,
          ...(canComplete && !alreadyCompleted ? { completedAt: now } : {}),
        };
        await this.target.academyProgress.put(next);
        return next;
      },
    );

    let xpAwarded = 0;
    let completedNow = false;
    if (canComplete) {
      const res = await this.progress.completeLesson(lesson.id, lesson.unitId, result.pct, {
        markComplete: true,
        lastStep: 'quiz',
      });
      xpAwarded = res.xpAwarded;
      completedNow = res.completed && record.completedAt === now;
    }
    return { record, completedNow, xpAwarded, competencies: updatedComps };
  }

  async saveNotebookEntry(input: Omit<NotebookEntry, 'createdAt' | 'updatedAt'> & { createdAt?: number }): Promise<NotebookEntry> {
    await ensureDatabaseSeeded(this.target);
    const now = Date.now();
    const existing = await this.target.notebookEntries.get(input.entryId);
    const rec: NotebookEntry = {
      ...input,
      title: input.title.trim().slice(0, 120) || 'Nota sem título',
      bodyPt: input.bodyPt.slice(0, 50_000),
      tags: [...new Set(input.tags.map((t) => t.trim()).filter(Boolean))].slice(0, 12),
      createdAt: existing?.createdAt ?? input.createdAt ?? now,
      updatedAt: now,
    };
    await this.target.notebookEntries.put(rec);
    return rec;
  }

  async deleteNotebookEntry(entryId: string): Promise<void> {
    await ensureDatabaseSeeded(this.target);
    await this.target.notebookEntries.delete(entryId);
  }

  async getReaderProfile(): Promise<ReaderProfile> {
    await ensureDatabaseSeeded(this.target);
    return (await this.target.readerProfile.get('singleton')) ?? {
      id: 'singleton',
      stage: 'year1',
      thresholdFreq: 30,
      trackBookOrder: 62,
      trackChapter: 1,
      updatedAt: 0,
    };
  }

  async saveReaderProfile(profile: Omit<ReaderProfile, 'id' | 'updatedAt'>): Promise<ReaderProfile> {
    await ensureDatabaseSeeded(this.target);
    const rec: ReaderProfile = { ...profile, id: 'singleton', updatedAt: Date.now() };
    await this.target.readerProfile.put(rec);
    return rec;
  }
}

export const academyRepository = new AcademyRepository();
