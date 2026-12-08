import type { CompetencyMasteryView } from './typesInternal';
import type { AcademyBlockId, AcademyCourseId } from './types';

export type { CompetencyMasteryView } from './typesInternal';

/** Registo Dexie v8: competências avaliadas (EWMA + acumulados). */
export type CompetencyMasteryRecord = CompetencyMasteryView;

export interface AcademyCompetencyScore {
  correct: number;
  total: number;
  pct: number;
}

export interface AcademyLessonRecord {
  lessonId: string;
  courseId: AcademyCourseId;
  unitId: string;
  completedBlocks: AcademyBlockId[];
  readAloudChecks: Record<string, 1 | 2 | 3>;
  workbookSelfScores: Record<string, number>;
  lastOverallPct: number;
  bestOverallPct: number;
  competencyScores: Record<string, AcademyCompetencyScore>;
  remediatedCompetencies: string[];
  /** true quando ≥80% global E todas as competências avaliadas ≥80% (incl. checks de remediação). */
  mastered: boolean;
  completed: boolean;
  attempts: number;
  updatedAt: number;
  completedAt?: number;
}

export interface AcademyDraftRecord {
  /** `${lessonId}:${kind}:${itemId}` */
  draftId: string;
  lessonId: string;
  kind: 'grToPt' | 'ptToGr' | 'explainForm';
  itemId: string;
  text: string;
  revealed: boolean;
  updatedAt: number;
}

/** Caderno Pessoal da Bancada (100% local). */
export interface NotebookEntry {
  entryId: string;
  title: string;
  bodyPt: string;
  refId?: string;
  strongs?: string;
  lessonId?: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

/** Perfil de leitura por etapas: glossar <30× → <20× → <12× ou ainda não dominado no SM-2. */
export interface ReaderProfile {
  id: 'singleton';
  stage: 'year1' | 'sem3' | 'sem4a' | 'sem4b';
  thresholdFreq: 30 | 20 | 12;
  trackBookOrder: number;
  trackChapter: number;
  updatedAt: number;
}
