import Dexie, { type Table } from 'dexie';
import type { NtVerse } from '../lib/morphGntParser';
import { createInitialSrsState, normalizeStrongsCode, type SrsCardState } from '../lib/sm2';
import { INITIAL_LEXICON, type LexiconEntry } from '../data/lexiconData';
import { SBLGNT_CORPUS } from '../data/sblgntCorpus';

export interface LessonProgressRecord {
  lessonId: string;
  moduleId: string;
  completed: boolean;
  quizScore: number;
  completedAt: number;
}

export interface BlindTranslationRecord {
  verseId: string;
  userText: string;
  updatedAt: number;
}

export interface GameStatRecord {
  gameId: string;
  bestScore: number;
  plays: number;
  lastPlayedAt: number;
}

export interface DailyActivityRecord {
  dateKey: string; // YYYY-MM-DD
  reviewsCount: number;
  lessonsCompleted: number;
  translationsSaved: number;
  gamesPlayed: number;
  updatedAt: number;
}

export function toLocalDateKey(ts = Date.now()): string {
  const d = new Date(ts);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

class KoineStudioDB extends Dexie {
  verses!: Table<NtVerse, string>;
  lexicon!: Table<LexiconEntry, string>;
  srsCards!: Table<SrsCardState, string>;
  lessonProgress!: Table<LessonProgressRecord, string>;
  blindTranslations!: Table<BlindTranslationRecord, string>;
  gameStats!: Table<GameStatRecord, string>;
  dailyActivity!: Table<DailyActivityRecord, string>;

  constructor() {
    super('KoineStudioOfflineDB');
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
          INITIAL_LEXICON.map((item) => [item.lemma, normalizeStrongsCode(item.strongs)])
        );
        await tx
          .table<SrsCardState>('srsCards')
          .toCollection()
          .modify((card) => {
            if (!card.strongs) {
              const matched = strongsByLemma.get(card.lemma);
              if (matched) {
                card.strongs = matched;
              }
            }
          });
      });
  }
}

export const db = new KoineStudioDB();

let seedPromise: Promise<void> | null = null;

export async function ensureDatabaseSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const verseCount = await db.verses.count();
    if (verseCount === 0) {
      await db.verses.bulkPut(SBLGNT_CORPUS);
    }

    const lexCount = await db.lexicon.count();
    if (lexCount === 0) {
      await db.lexicon.bulkPut(INITIAL_LEXICON);
    }

    const allLex = await db.lexicon.toArray();
    const strongsByLemma = new Map(
      allLex.map((e) => [e.lemma, normalizeStrongsCode(e.strongs)])
    );

    const srsCount = await db.srsCards.count();
    if (srsCount === 0) {
      const now = Date.now();
      const initialCards = allLex.map((entry) =>
        createInitialSrsState(entry.lemma, now, entry.strongs)
      );
      await db.srsCards.bulkPut(initialCards);
    } else {
      const existingCards = await db.srsCards.toArray();
      const missingStrongs = existingCards.filter((c) => !c.strongs);
      if (missingStrongs.length > 0) {
        await db.srsCards.bulkPut(
          missingStrongs.map((c) => ({
            ...c,
            strongs: strongsByLemma.get(c.lemma) ?? 'G0000',
          }))
        );
      }
    }
  })();

  return seedPromise;
}

export async function recordDailyActivity(
  delta: Partial<
    Pick<
      DailyActivityRecord,
      'reviewsCount' | 'lessonsCompleted' | 'translationsSaved' | 'gamesPlayed'
    >
  >,
  ts = Date.now()
): Promise<DailyActivityRecord> {
  const dateKey = toLocalDateKey(ts);
  const existing = await db.dailyActivity.get(dateKey);
  const next: DailyActivityRecord = {
    dateKey,
    reviewsCount: (existing?.reviewsCount ?? 0) + (delta.reviewsCount ?? 0),
    lessonsCompleted: (existing?.lessonsCompleted ?? 0) + (delta.lessonsCompleted ?? 0),
    translationsSaved: (existing?.translationsSaved ?? 0) + (delta.translationsSaved ?? 0),
    gamesPlayed: (existing?.gamesPlayed ?? 0) + (delta.gamesPlayed ?? 0),
    updatedAt: ts,
  };
  await db.dailyActivity.put(next);
  return next;
}
