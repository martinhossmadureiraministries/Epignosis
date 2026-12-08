import { formatVerseRanges, getBookByCode, getBookByOrder } from '../../data/ntBooks';
import type { AcademyLessonRecord } from './records';
import type { AcademyBlockId, AcademyCourseId, AcademyLesson } from './types';

export const ACADEMY_BLOCK_ORDER: readonly AcademyBlockId[] = [
  'objetivos',
  'exposicao',
  'voz_alta',
  'lexico',
  'analise',
  'workbook',
  'leitura',
  'avaliacao',
];

export type AcademyLessonBrief = Pick<
  AcademyLessonRecord,
  'lessonId' | 'completedBlocks' | 'completed' | 'bestOverallPct'
>;
export type AcademyProgressIndex = Readonly<Record<string, AcademyLessonBrief | undefined>>;

/** Próximo bloco a percorrer; numa lição concluída, a revisão recomeça pelos objetivos. */
export function getAcademyNextBlock(rec: Pick<AcademyLessonBrief, 'completedBlocks' | 'completed'> | undefined): AcademyBlockId {
  if (rec?.completed) return 'objetivos';
  return ACADEMY_BLOCK_ORDER.find((b) => !rec?.completedBlocks.includes(b)) ?? 'avaliacao';
}

export function getAcademyBlockPct(rec: Pick<AcademyLessonBrief, 'completedBlocks' | 'completed'> | undefined): number {
  if (rec?.completed) return 100;
  const done = new Set(rec?.completedBlocks ?? []);
  const count = ACADEMY_BLOCK_ORDER.filter((b) => done.has(b)).length;
  return Math.round((count / ACADEMY_BLOCK_ORDER.length) * 100);
}

export interface AcademyCurrentSelection {
  lesson: AcademyLesson | undefined;
  record: AcademyLessonBrief | undefined;
  nextBlock: AcademyBlockId;
  blockPct: number;
  completedCount: number;
  totalCount: number;
  allCompleted: boolean;
  /** Primeira lição ainda não concluída (antes de o utilizador a abrir). */
  isFresh: boolean;
}

/**
 * Escolhe a primeira lição publicada ainda não concluída; se todas estiverem concluídas,
 * devolve a última para revisão. Nunca salta uma lição anterior por concluir uma posterior.
 */
export function selectAcademyCurrentLesson(
  lessons: readonly AcademyLesson[],
  progress: AcademyProgressIndex,
): AcademyCurrentSelection {
  const completedCount = lessons.filter((l) => progress[l.id]?.completed).length;
  const pending = lessons.find((l) => !progress[l.id]?.completed);
  const lesson = pending ?? lessons[lessons.length - 1];
  const record = lesson ? progress[lesson.id] : undefined;
  return {
    lesson,
    record,
    nextBlock: getAcademyNextBlock(record),
    blockPct: getAcademyBlockPct(record),
    completedCount,
    totalCount: lessons.length,
    allCompleted: lessons.length > 0 && completedCount === lessons.length,
    isFresh: Boolean(pending && !record),
  };
}

export function getAdjacentAcademyLesson(
  lessons: readonly AcademyLesson[],
  lessonId: string,
  delta: -1 | 1,
): AcademyLesson | undefined {
  const idx = lessons.findIndex((l) => l.id === lessonId);
  if (idx < 0) return undefined;
  return lessons[idx + delta];
}

export interface AcademyUnitGroup {
  key: string;
  courseId: AcademyCourseId;
  semester: AcademyLesson['semester'];
  unitId: string;
  unitTitle: string;
  unitIndex: number;
  lessons: AcademyLesson[];
}

export function groupAcademyLessonsByUnit(lessons: readonly AcademyLesson[]): AcademyUnitGroup[] {
  const groups: AcademyUnitGroup[] = [];
  const byKey = new Map<string, AcademyUnitGroup>();
  for (const lesson of lessons) {
    const key = `${lesson.courseId}:${lesson.unitId}`;
    let g = byKey.get(key);
    if (!g) {
      g = {
        key,
        courseId: lesson.courseId,
        semester: lesson.semester,
        unitId: lesson.unitId,
        unitTitle: lesson.unitTitle,
        unitIndex: lesson.unitIndex,
        lessons: [],
      };
      byKey.set(key, g);
      groups.push(g);
    }
    g.lessons.push(lesson);
  }
  return groups;
}

/** Número de lemas Strong distintos cobertos pelo conjunto de lições (SM-2 idempotente). */
export function countUniqueAcademyLemmas(lessons: readonly AcademyLesson[]): number {
  const set = new Set<string>();
  for (const l of lessons) for (const item of l.blocks.lexico.items) set.add(item.strongs);
  return set.size;
}

export interface AcademyChapterLessonLink {
  lesson: AcademyLesson;
  bookOrder: number;
  chapter: number;
  verseNumbers: number[];
  /** Ex.: «Jo 1:19–28»; vazio quando a ligação vem apenas de readingTrackHint. */
  spanLabel: string;
}

const CHAPTER_LINK_CACHE = new WeakMap<readonly AcademyLesson[], Map<string, AcademyChapterLessonLink[]>>();

/** Indexa leitura.verseIds (+ readingTrackHint) por livro/capítulo sem importar o corpus no bundle da UI. */
export function getAcademyLessonsForChapter(
  lessons: readonly AcademyLesson[],
  bookOrder: number,
  chapter: number,
): AcademyChapterLessonLink[] {
  let byChapter = CHAPTER_LINK_CACHE.get(lessons);
  if (!byChapter) {
    byChapter = new Map<string, AcademyChapterLessonLink[]>();
    for (const lesson of lessons) {
      const perChapter = new Map<string, { bookOrder: number; chapter: number; verses: Set<number>; abbr: string }>();
      for (const vid of lesson.blocks.leitura.verseIds) {
        const m = /^([A-Z0-9]+)\.(\d+)\.(\d+)$/.exec(vid);
        if (!m) continue;
        const book = getBookByCode(m[1]!);
        if (!book) continue;
        const ch = Number(m[2]);
        const key = `${book.order}:${ch}`;
        const entry = perChapter.get(key) ?? { bookOrder: book.order, chapter: ch, verses: new Set<number>(), abbr: book.abbr };
        entry.verses.add(Number(m[3]));
        perChapter.set(key, entry);
      }
      if (lesson.readingTrackHint) {
        const h = lesson.readingTrackHint;
        const abbr = getBookByOrder(h.bookOrder)?.abbr ?? 'NT';
        const key = `${h.bookOrder}:${h.chapter}`;
        if (!perChapter.has(key)) perChapter.set(key, { bookOrder: h.bookOrder, chapter: h.chapter, verses: new Set<number>(), abbr });
      }
      for (const [key, entry] of perChapter) {
        const verseNumbers = [...entry.verses].sort((a, b) => a - b);
        const spanLabel = verseNumbers.length ? `${entry.abbr} ${entry.chapter}:${formatVerseRanges(verseNumbers)}` : '';
        const list = byChapter.get(key) ?? [];
        list.push({ lesson, bookOrder: entry.bookOrder, chapter: entry.chapter, verseNumbers, spanLabel });
        byChapter.set(key, list);
      }
    }
    CHAPTER_LINK_CACHE.set(lessons, byChapter);
  }
  return byChapter.get(`${bookOrder}:${chapter}`) ?? [];
}

