import type { LessonProgressRecord } from '../../db/koineDb';
import type { CourseLesson, CourseModule, CurriculumLevelId } from '../courseData';
import { NIVEL_1 } from './nivel1';
import { NIVEL_2 } from './nivel2';
import { NIVEL_3 } from './nivel3';
import { NIVEL_4 } from './nivel4';
import { NIVEL_5 } from './nivel5';
import { buildLessonPath, type CurriculumLevel, type LessonLocation } from './types';

export { buildLessonPath, PLACEMENT_QUESTIONS, evaluatePlacement };
export type { CurriculumLevel, CurriculumLevelId, LessonLocation };
import { evaluatePlacement, PLACEMENT_QUESTIONS } from './placementData';

export const CURRICULUM_LEVELS: CurriculumLevel[] = [
  NIVEL_1,
  NIVEL_2,
  NIVEL_3,
  NIVEL_4,
  NIVEL_5,
];

export const ALL_MODULES: CourseModule[] = CURRICULUM_LEVELS.flatMap((lvl) => lvl.modules);
export const ALL_LESSONS: CourseLesson[] = ALL_MODULES.flatMap((m) => m.lessons);

const FLAT_LOCATIONS: LessonLocation[] = (() => {
  const list: LessonLocation[] = [];
  let globalIndex = 0;
  CURRICULUM_LEVELS.forEach((level, levelIndex) => {
    level.modules.forEach((module, moduleIndex) => {
      module.lessons.forEach((lesson, lessonIndex) => {
        list.push({
          level,
          module,
          lesson,
          levelIndex,
          moduleIndex,
          lessonIndex,
          globalIndex,
          prev: null,
          next: null,
        });
        globalIndex++;
      });
    });
  });
  return list.map((loc, i) => {
    const p = list[i - 1];
    const n = list[i + 1];
    return {
      ...loc,
      prev: p
        ? { levelId: p.level.id, moduleId: p.module.id, lessonId: p.lesson.id }
        : null,
      next: n
        ? { levelId: n.level.id, moduleId: n.module.id, lessonId: n.lesson.id }
        : null,
    };
  });
})();

export function getLevelById(levelId: string | undefined): CurriculumLevel | undefined {
  return CURRICULUM_LEVELS.find((l) => l.id === levelId);
}

export function findLessonLocation(
  levelId?: string,
  moduleId?: string,
  lessonId?: string,
): LessonLocation | undefined {
  return FLAT_LOCATIONS.find((loc) => {
    if (levelId && loc.level.id !== levelId) return false;
    if (moduleId && loc.module.id !== moduleId) return false;
    if (lessonId) {
      return loc.lesson.id === lessonId || Boolean(loc.lesson.legacyIds?.includes(lessonId));
    }
    return true;
  });
}

export function isLessonCompleted(
  completedLessons: Record<string, LessonProgressRecord>,
  lesson: CourseLesson,
): boolean {
  if (completedLessons[lesson.id]?.completed) return true;
  return Boolean(lesson.legacyIds?.some((id) => completedLessons[id]?.completed));
}

export function getLessonRecord(
  completedLessons: Record<string, LessonProgressRecord>,
  lesson: CourseLesson,
): LessonProgressRecord | undefined {
  if (completedLessons[lesson.id]) return completedLessons[lesson.id];
  if (lesson.legacyIds) {
    for (const legacy of lesson.legacyIds) {
      if (completedLessons[legacy]) return completedLessons[legacy];
    }
  }
  return undefined;
}

export function getLevelStats(
  level: CurriculumLevel,
  completedLessons: Record<string, LessonProgressRecord>,
): { done: number; total: number; pct: number; avgScore: number } {
  const lessons = level.modules.flatMap((m) => m.lessons);
  let done = 0;
  let scoreSum = 0;
  for (const lesson of lessons) {
    const rec = getLessonRecord(completedLessons, lesson);
    if (rec?.completed) {
      done += 1;
      scoreSum += rec.bestQuizScore ?? rec.quizScore;
    }
  }
  const total = lessons.length;
  return {
    done,
    total,
    pct: total ? Math.round((done / total) * 100) : 0,
    avgScore: done ? Math.round(scoreSum / done) : 0,
  };
}

/**
 * Decide qual lição abrir no botão "Continuar Lição":
 * 1) lição iniciada (lastStep) ainda não concluída a partir da fase recomendada;
 * 2) primeira lição não concluída a partir do início de `placementLevel` (ou N1 se não definido);
 * 3) se tudo a partir da fase estiver concluído, a última lição para revisão.
 */
export function getContinueLocation(
  completedLessons: Record<string, LessonProgressRecord>,
  placementLevel?: 1 | 2 | 3 | 4 | 5,
): { location: LessonLocation; step: 'exposicao' | 'laboratorio' | 'leitura' | 'quiz'; path: string } {
  const minLevel = placementLevel ?? 1;
  const eligible = minLevel <= 1 ? FLAT_LOCATIONS : FLAT_LOCATIONS.filter((loc) => loc.level.number >= minLevel);
  const pool = eligible.length > 0 ? eligible : FLAT_LOCATIONS;

  const started = [...pool].reverse().find((loc) => {
    const rec = getLessonRecord(completedLessons, loc.lesson);
    return rec && !rec.completed && rec.lastStep && rec.lastStep !== 'exposicao';
  });
  if (started) {
    const rec = getLessonRecord(completedLessons, started.lesson)!;
    const step = rec.lastStep ?? 'exposicao';
    return {
      location: started,
      step,
      path: buildLessonPath(
        { levelId: started.level.id, moduleId: started.module.id, lessonId: started.lesson.id },
        step,
      ),
    };
  }

  const firstUnfinished =
    pool.find((loc) => !isLessonCompleted(completedLessons, loc.lesson)) ??
    pool[pool.length - 1]!;

  return {
    location: firstUnfinished,
    step: 'exposicao',
    path: buildLessonPath({
      levelId: firstUnfinished.level.id,
      moduleId: firstUnfinished.module.id,
      lessonId: firstUnfinished.lesson.id,
    }),
  };
}
