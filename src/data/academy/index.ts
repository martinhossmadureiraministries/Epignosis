import type { AcademyLesson } from '../../lib/academy/types';
import { GR101_U1_L1 } from './gr101/u1l1';

/** Lições da Academia publicadas/em validação. Cresce unidade a unidade após aprovação da lição-modelo. */
export const ACADEMY_LESSONS: readonly AcademyLesson[] = [GR101_U1_L1];

export function getAcademyLessonById(id: string | undefined): AcademyLesson | undefined {
  if (!id) return undefined;
  return ACADEMY_LESSONS.find(
    (l) =>
      l.id === id ||
      l.code === id ||
      `${l.courseId}.${l.lessonIndex}` === id ||
      `${l.courseId}.${l.unitIndex}.${l.lessonIndex}` === id,
  );
}

export { GR101_U1_L1 };
