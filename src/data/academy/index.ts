import type { AcademyLesson } from '../../lib/academy/types';
import { GR101_U1_L1 } from './gr101/u1l1';
import { GR101_U1_L2 } from './gr101/u1l2';
import { GR101_U1_L3 } from './gr101/u1l3';
import { GR102_U1_L1 } from './gr102/u1l1';
import { GR102_U1_L2 } from './gr102/u1l2';
import { GR102_U1_L3 } from './gr102/u1l3';
import { GR102_U1_L4 } from './gr102/u1l4';
import { GR102_U2_L1 } from './gr102/u2l1';
import { GR102_U2_L2 } from './gr102/u2l2';
import { GR102_U2_L3 } from './gr102/u2l3';
import { GR102_U2_L4 } from './gr102/u2l4';
import { GR102_U3_L1 } from './gr102/u3l1';
import { GR102_U3_L2 } from './gr102/u3l2';
import { GR102_U3_L3 } from './gr102/u3l3';
import { GR102_U3_L4 } from './gr102/u3l4';
import { GR201_U1_L1 } from './gr201/u1l1';
import { GR201_U1_L2 } from './gr201/u1l2';
import { GR201_U1_L3 } from './gr201/u1l3';
import { GR201_U1_L4 } from './gr201/u1l4';
import { GR201_U1_L5 } from './gr201/u1l5';
import { GR201_U1_L6 } from './gr201/u1l6';
import { GR201_U1_L7 } from './gr201/u1l7';
import { GR201_U1_L8 } from './gr201/u1l8';
import { GR201_U1_L9 } from './gr201/u1l9';

/** Lições da Academia publicadas/em validação. Cresce unidade a unidade após aprovação da lição-modelo. */
export const ACADEMY_LESSONS: readonly AcademyLesson[] = [
  GR101_U1_L1,
  GR101_U1_L2,
  GR101_U1_L3,
  GR102_U1_L1,
  GR102_U1_L2,
  GR102_U1_L3,
  GR102_U1_L4,
  GR102_U2_L1,
  GR102_U2_L2,
  GR102_U2_L3,
  GR102_U2_L4,
  GR102_U3_L1,
  GR102_U3_L2,
  GR102_U3_L3,
  GR102_U3_L4,
  GR201_U1_L1,
  GR201_U1_L2,
  GR201_U1_L3,
  GR201_U1_L4,
  GR201_U1_L5,
  GR201_U1_L6,
  GR201_U1_L7,
  GR201_U1_L8,
  GR201_U1_L9,
];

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

export {
  GR101_U1_L1,
  GR101_U1_L2,
  GR101_U1_L3,
  GR102_U1_L1,
  GR102_U1_L2,
  GR102_U1_L3,
  GR102_U1_L4,
  GR102_U2_L1,
  GR102_U2_L2,
  GR102_U2_L3,
  GR102_U2_L4,
  GR102_U3_L1,
  GR102_U3_L2,
  GR102_U3_L3,
  GR102_U3_L4,
  GR201_U1_L1,
  GR201_U1_L2,
  GR201_U1_L3,
  GR201_U1_L4,
  GR201_U1_L5,
  GR201_U1_L6,
  GR201_U1_L7,
  GR201_U1_L8,
  GR201_U1_L9,
};
