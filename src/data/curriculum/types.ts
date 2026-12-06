import type { CourseLesson, CourseModule, CurriculumLevelId } from '../courseData';

export interface CurriculumLevel {
  id: CurriculumLevelId;
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  greekMotto: string;
  greekMottoGloss: string;
  modules: CourseModule[];
  /** Total planeado quando todas as atualizações v1.1–v1.5 forem lançadas. */
  plannedLessonsTotal: number;
}

export interface LessonLocation {
  level: CurriculumLevel;
  module: CourseModule;
  lesson: CourseLesson;
  levelIndex: number;
  moduleIndex: number;
  lessonIndex: number;
  globalIndex: number;
  prev: { levelId: CurriculumLevelId; moduleId: string; lessonId: string } | null;
  next: { levelId: CurriculumLevelId; moduleId: string; lessonId: string } | null;
}

export function buildLessonPath(loc: {
  levelId: string;
  moduleId: string;
  lessonId: string;
}, step: 'exposicao' | 'laboratorio' | 'leitura' | 'quiz' = 'exposicao'): string {
  return `/curso/${loc.levelId}/${loc.moduleId}/${loc.lessonId}/${step}`;
}
