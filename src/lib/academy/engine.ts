import { analyzeGreekWord } from '../greekG2P';
import { stripGreekDiacritics } from '../greekPhonetics';
import type { AcademyAssessmentItem, AcademyLesson, CompetencyMasteryView, PtToGrExercise } from './typesInternal';

export { analyzeGreekWord };

/** Normalização para comparar respostas PT→GR: pontuação final e espaços não contam como erro. */
export function normalizeGreekAnswer(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/[.,;·!?'\"“”()\[\]—–-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function normalizeBaseAnswer(raw: string): string {
  return stripGreekDiacritics(normalizeGreekAnswer(raw)).replace(/ς/g, 'σ').replace(/\s+/g, ' ').trim();
}

export type PtToGrVerdict =
  | { status: 'empty' }
  | { status: 'exact'; form: string }
  | { status: 'diacritics'; form: string; message: string }
  | { status: 'movable_nu'; form: string; message: string }
  | { status: 'incorrect'; message: string };

export function gradePtToGr(ex: PtToGrExercise, raw: string): PtToGrVerdict {
  const value = normalizeGreekAnswer(raw);
  if (!value) return { status: 'empty' };
  for (const form of ex.acceptedForms) {
    if (value === normalizeGreekAnswer(form)) return { status: 'exact', form: form.normalize('NFC') };
  }
  const base = normalizeBaseAnswer(raw);
  for (const form of ex.acceptedForms) {
    const targetBase = normalizeBaseAnswer(form);
    if (base === targetBase) {
      return {
        status: 'diacritics',
        form: form.normalize('NFC'),
        message: 'As letras-base estão certas; reveja espírito, acento, iota subscrito e sigma final na politónica.',
      };
    }
    if (base.replace(/ν$/, '') === targetBase.replace(/ν$/, '') && /(?:τι|σι|ει)ν?$/.test(targetBase)) {
      return {
        status: 'movable_nu',
        form: form.normalize('NFC'),
        message: 'Quase: diferença de ν móvel (ou de diacrítico). Compare com a forma de referência e leia em voz alta.',
      };
    }
  }
  return {
    status: 'incorrect',
    message: 'Ainda não corresponde a uma forma aceite. Use a 1.ª pista, reconstrua palavra a palavra e compare depois com a chave.',
  };
}

export function rubricPct(checkedIds: readonly string[], rubric: ReadonlyArray<{ id: string; required: boolean }>): number {
  const required = rubric.filter((r) => r.required);
  const pool = required.length ? required : rubric;
  if (pool.length === 0) return 0;
  const set = new Set(checkedIds);
  const hit = pool.filter((r) => set.has(r.id)).length;
  return Math.round((hit / pool.length) * 100);
}

export interface CompetencyTally {
  competencyId: string;
  correct: number;
  total: number;
  pct: number;
  mastered: boolean;
  missedItemIds: string[];
}

export interface AssessmentResult {
  total: number;
  correct: number;
  pct: number;
  passed: boolean;
  byCompetency: CompetencyTally[];
  needsRemediation: Array<{
    competencyId: string;
    pct: number;
    items: AcademyAssessmentItem[];
    check?: AcademyAssessmentItem;
  }>;
}

export function scoreAssessment(
  lesson: AcademyLesson,
  answers: Readonly<Record<string, number>>,
  itemPool: readonly AcademyAssessmentItem[] = lesson.blocks.avaliacao.items,
): AssessmentResult {
  const total = itemPool.length;
  let correct = 0;
  const groups = new Map<string, { correct: number; total: number; missed: AcademyAssessmentItem[] }>();
  for (const item of itemPool) {
    const ok = answers[item.id] === item.correctIndex;
    if (ok) correct++;
    const g = groups.get(item.competencyId) ?? { correct: 0, total: 0, missed: [] };
    g.total++;
    if (ok) g.correct++;
    else g.missed.push(item);
    groups.set(item.competencyId, g);
  }
  const threshold = lesson.blocks.avaliacao.competencyMasteryPct;
  const byCompetency: CompetencyTally[] = [...groups.entries()].map(([competencyId, g]) => {
    const pct = g.total ? Math.round((g.correct / g.total) * 100) : 0;
    return {
      competencyId,
      correct: g.correct,
      total: g.total,
      pct,
      mastered: pct >= threshold,
      missedItemIds: g.missed.map((i) => i.id),
    };
  });
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const needsRemediation = byCompetency
    .filter((c) => !c.mastered)
    .map((c) => {
      const items = groups.get(c.competencyId)!.missed;
      const check = lesson.blocks.avaliacao.remediationChecks.find((r) => r.competencyId === c.competencyId);
      return { competencyId: c.competencyId, pct: c.pct, items, ...(check ? { check } : {}) };
    });
  return {
    total,
    correct,
    pct,
    passed: pct >= lesson.blocks.avaliacao.passPct,
    byCompetency,
    needsRemediation,
  };
}

export const ALL_BLOCKS_PCT = 100;

/** A lição só fecha quando: avaliação global >=80% E todas as competências avaliadas >=80% (após check de remediação). */
export function canCompleteAcademyLesson(
  result: AssessmentResult,
  remediationPassedIds: ReadonlySet<string>,
): boolean {
  if (!result.passed) return false;
  return result.needsRemediation.every((r) => remediationPassedIds.has(r.competencyId));
}

/** Média exponencial por competência: nova evidência pesa 60%, histórico 40%; nunca reduz abaixo de domínio já consolidado por acaso. */
export function mergeCompetencyMastery(
  prev: CompetencyMasteryView | undefined,
  competencyId: string,
  lesson: AcademyLesson,
  observedPct: number,
  seen: number,
  correct: number,
  now: number,
): CompetencyMasteryView {
  const masteryPct = prev
    ? Math.round(prev.masteryPct * 0.4 + observedPct * 0.6)
    : observedPct;
  const lapses = observedPct < lesson.blocks.avaliacao.competencyMasteryPct
    ? (prev?.lapses ?? 0) + 1
    : prev?.lapses ?? 0;
  const intervalDays = masteryPct >= 90 ? 14 : masteryPct >= 80 ? 7 : 1;
  return {
    competencyId,
    courseId: lesson.courseId,
    masteryPct,
    seen: (prev?.seen ?? 0) + seen,
    correct: (prev?.correct ?? 0) + correct,
    lapses,
    lastLessonId: lesson.id,
    dueAt: now + intervalDays * 86_400_000,
    updatedAt: now,
  };
}
