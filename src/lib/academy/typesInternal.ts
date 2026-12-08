export type {
  AcademyAssessmentItem,
  AcademyLesson,
  PtToGrExercise,
} from './types';

import type { AcademyCourseId } from './types';

/** Visão de leitura/escrita partilhada entre motor puro e tabela Dexie (sem depender de Dexie nos testes puros). */
export interface CompetencyMasteryView {
  competencyId: string;
  courseId: AcademyCourseId;
  masteryPct: number;
  seen: number;
  correct: number;
  lapses: number;
  lastLessonId: string;
  dueAt: number;
  updatedAt: number;
}
