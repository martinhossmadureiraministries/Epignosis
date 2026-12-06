import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  type BlindTranslationRecord,
  type DailyActivityRecord,
  type GameStatRecord,
  type LessonProgressRecord,
} from '../db/koineDb';
import { normalizeStrongsCode, type SrsCardState } from './sm2';
import { firestoreDb, handleFirestoreError, OperationType } from './firebase';

function hashLemmaAscii(lemma: string): string {
  let h = 2166136261;
  for (let i = 0; i < lemma.length; i++) {
    h ^= lemma.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

export function getSrsCardDocId(strongs: string | undefined, lemma: string): string {
  const norm = normalizeStrongsCode(strongs);
  if (norm !== 'G0000' && /^[a-zA-Z0-9_-]{1,64}$/.test(norm)) {
    return norm;
  }
  return `G0000_${hashLemmaAscii(lemma)}`;
}

export function getBlindVerseDocId(verseId: string): string {
  return verseId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || 'verse';
}

function canSyncUser(user: User | null): user is User {
  if (!user) return false;
  if (!user.emailVerified) return false;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
  return true;
}

export async function syncUserProfile(user: User): Promise<void> {
  if (!canSyncUser(user) || !user.email) return;
  const path = `users/${user.uid}/private/profile`;
  const payload: Record<string, unknown> = {
    uid: user.uid,
    email: user.email.slice(0, 200),
    updatedAt: serverTimestamp(),
  };
  if (user.displayName && user.displayName.trim().length > 0) {
    payload.displayName = user.displayName.trim().slice(0, 120);
  }
  try {
    await setDoc(doc(firestoreDb, 'users', user.uid, 'private', 'profile'), payload, {
      merge: true,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function pushSrsCardToCloud(
  user: User | null,
  card: SrsCardState,
  fallbackStrongs?: string
): Promise<void> {
  if (!canSyncUser(user)) return;
  const strongs = normalizeStrongsCode(card.strongs ?? fallbackStrongs);
  const docId = getSrsCardDocId(strongs, card.lemma);
  const path = `users/${user.uid}/srsCards/${docId}`;
  const payload: Record<string, unknown> = {
    ownerId: user.uid,
    lemma: card.lemma.slice(0, 80),
    strongs,
    repetitions: Math.max(0, Math.min(10000, card.repetitions)),
    interval: Math.max(0, Math.min(36500, card.interval)),
    easeFactor: Math.max(1.3, Math.min(10.0, card.easeFactor)),
    nextReview: Math.max(0, card.nextReview),
    lapses: Math.max(0, Math.min(10000, card.lapses)),
    updatedAt: serverTimestamp(),
  };
  if (typeof card.lastReviewed === 'number' && card.lastReviewed >= 0) {
    payload.lastReviewed = card.lastReviewed;
  }
  try {
    await setDoc(doc(firestoreDb, 'users', user.uid, 'srsCards', docId), payload, {
      merge: true,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function pushLessonProgressToCloud(
  user: User | null,
  rec: LessonProgressRecord
): Promise<void> {
  if (!canSyncUser(user)) return;
  const path = `users/${user.uid}/lessonProgress/${rec.lessonId}`;
  try {
    await setDoc(
      doc(firestoreDb, 'users', user.uid, 'lessonProgress', rec.lessonId),
      {
        ownerId: user.uid,
        lessonId: rec.lessonId,
        moduleId: rec.moduleId,
        completed: rec.completed,
        quizScore: Math.max(0, Math.min(100, rec.quizScore)),
        completedAt: Math.max(0, rec.completedAt),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function pushBlindTranslationToCloud(
  user: User | null,
  rec: BlindTranslationRecord
): Promise<void> {
  if (!canSyncUser(user)) return;
  const verseDocId = getBlindVerseDocId(rec.verseId);
  const path = `users/${user.uid}/blindTranslations/${verseDocId}`;
  try {
    await setDoc(
      doc(firestoreDb, 'users', user.uid, 'blindTranslations', verseDocId),
      {
        ownerId: user.uid,
        verseId: rec.verseId.slice(0, 32),
        userText: rec.userText.slice(0, 2000),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function pushDailyActivityToCloud(
  user: User | null,
  rec: DailyActivityRecord
): Promise<void> {
  if (!canSyncUser(user)) return;
  const path = `users/${user.uid}/dailyActivity/${rec.dateKey}`;
  try {
    await setDoc(
      doc(firestoreDb, 'users', user.uid, 'dailyActivity', rec.dateKey),
      {
        ownerId: user.uid,
        dateKey: rec.dateKey,
        reviewsCount: Math.min(5000, Math.max(0, rec.reviewsCount)),
        lessonsCompleted: Math.min(200, Math.max(0, rec.lessonsCompleted)),
        translationsSaved: Math.min(500, Math.max(0, rec.translationsSaved)),
        gamesPlayed: Math.min(500, Math.max(0, rec.gamesPlayed)),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function pushGameStatToCloud(
  user: User | null,
  rec: GameStatRecord
): Promise<void> {
  if (!canSyncUser(user)) return;
  const path = `users/${user.uid}/gameStats/${rec.gameId}`;
  try {
    await setDoc(
      doc(firestoreDb, 'users', user.uid, 'gameStats', rec.gameId),
      {
        ownerId: user.uid,
        gameId: rec.gameId,
        bestScore: Math.min(1000000, Math.max(0, rec.bestScore)),
        plays: Math.min(100000, Math.max(0, rec.plays)),
        lastPlayedAt: Math.max(0, rec.lastPlayedAt),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface SyncSummary {
  mergedSrs: number;
  mergedLessons: number;
  mergedTranslations: number;
  mergedDaily: number;
  mergedGames: number;
  syncedAt: number;
}

export async function pullAndMergeCloudProgress(user: User): Promise<SyncSummary> {
  if (!user.emailVerified) {
    throw new Error('Verifique seu e-mail na conta Google para sincronizar com a nuvem.');
  }

  await syncUserProfile(user);

  const uid = user.uid;

  async function fetchScoped<T>(subcollection: string): Promise<T[]> {
    const path = `users/${uid}/${subcollection}`;
    try {
      const q = query(
        collection(firestoreDb, 'users', uid, subcollection),
        where('ownerId', '==', uid),
        limit(500)
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => d.data() as T);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }

  const [cloudSrs, cloudLessons, cloudBlind, cloudDaily, cloudGames] = await Promise.all([
    fetchScoped<SrsCardState & { ownerId: string }>('srsCards'),
    fetchScoped<LessonProgressRecord & { ownerId: string }>('lessonProgress'),
    fetchScoped<{ verseId: string; userText: string; updatedAt?: unknown }>('blindTranslations'),
    fetchScoped<DailyActivityRecord & { ownerId: string }>('dailyActivity'),
    fetchScoped<GameStatRecord & { ownerId: string }>('gameStats'),
  ]);

  const [localLex, localSrs, localLessons, localBlind, localDaily, localGames] = await Promise.all([
    db.lexicon.toArray(),
    db.srsCards.toArray(),
    db.lessonProgress.toArray(),
    db.blindTranslations.toArray(),
    db.dailyActivity.toArray(),
    db.gameStats.toArray(),
  ]);

  const strongsByLemma = new Map(localLex.map((l) => [l.lemma, normalizeStrongsCode(l.strongs)]));

  // 1. Merge SRS cards
  const localSrsMap = new Map(localSrs.map((c) => [c.lemma, c]));
  const cloudSrsMap = new Map(cloudSrs.map((c) => [c.lemma, c]));
  const srsToSaveLocal: SrsCardState[] = [];
  const srsToPushCloud: SrsCardState[] = [];

  for (const c of cloudSrs) {
    const loc = localSrsMap.get(c.lemma);
    const cloudLast = c.lastReviewed ?? 0;
    const localLast = loc?.lastReviewed ?? 0;
    if (!loc || cloudLast > localLast || (cloudLast === localLast && c.repetitions > loc.repetitions)) {
      srsToSaveLocal.push({
        lemma: c.lemma,
        strongs: normalizeStrongsCode(c.strongs ?? strongsByLemma.get(c.lemma)),
        repetitions: c.repetitions,
        interval: c.interval,
        easeFactor: c.easeFactor,
        nextReview: c.nextReview,
        ...(typeof c.lastReviewed === 'number' ? { lastReviewed: c.lastReviewed } : {}),
        lapses: c.lapses,
      });
    }
  }

  for (const loc of localSrs) {
    const cl = cloudSrsMap.get(loc.lemma);
    const hasProgress = (loc.repetitions ?? 0) > 0 || (loc.lapses ?? 0) > 0 || Boolean(loc.lastReviewed);
    if (!hasProgress) continue;
    const localLast = loc.lastReviewed ?? 0;
    const cloudLast = cl?.lastReviewed ?? 0;
    if (!cl || localLast > cloudLast) {
      srsToPushCloud.push(loc);
    }
  }

  if (srsToSaveLocal.length > 0) {
    await db.srsCards.bulkPut(srsToSaveLocal);
  }
  await Promise.all(
    srsToPushCloud.map((c) => pushSrsCardToCloud(user, c, strongsByLemma.get(c.lemma)))
  );

  // 2. Merge Lesson Progress
  const localLessonMap = new Map(localLessons.map((l) => [l.lessonId, l]));
  const cloudLessonMap = new Map(cloudLessons.map((l) => [l.lessonId, l]));
  const lessonsToSaveLocal: LessonProgressRecord[] = [];
  const lessonsToPushCloud: LessonProgressRecord[] = [];

  for (const cl of cloudLessons) {
    const loc = localLessonMap.get(cl.lessonId);
    if (!loc || cl.quizScore > loc.quizScore || cl.completedAt > loc.completedAt) {
      lessonsToSaveLocal.push({
        lessonId: cl.lessonId,
        moduleId: cl.moduleId,
        completed: cl.completed,
        quizScore: cl.quizScore,
        completedAt: cl.completedAt,
      });
    }
  }
  for (const loc of localLessons) {
    const cl = cloudLessonMap.get(loc.lessonId);
    if (!cl || loc.quizScore > cl.quizScore || loc.completedAt > cl.completedAt) {
      lessonsToPushCloud.push(loc);
    }
  }
  if (lessonsToSaveLocal.length > 0) {
    await db.lessonProgress.bulkPut(lessonsToSaveLocal);
  }
  await Promise.all(lessonsToPushCloud.map((l) => pushLessonProgressToCloud(user, l)));

  // 3. Merge Blind Translations
  const localBlindMap = new Map(localBlind.map((b) => [b.verseId, b]));
  const cloudBlindMap = new Map(cloudBlind.map((b) => [b.verseId, b]));
  const blindToSaveLocal: BlindTranslationRecord[] = [];
  const blindToPushCloud: BlindTranslationRecord[] = [];

  for (const cb of cloudBlind) {
    const loc = localBlindMap.get(cb.verseId);
    if (!loc) {
      blindToSaveLocal.push({
        verseId: cb.verseId,
        userText: cb.userText,
        updatedAt: Date.now(),
      });
    }
  }
  for (const loc of localBlind) {
    const cb = cloudBlindMap.get(loc.verseId);
    if (!cb || cb.userText !== loc.userText) {
      blindToPushCloud.push(loc);
    }
  }
  if (blindToSaveLocal.length > 0) {
    await db.blindTranslations.bulkPut(blindToSaveLocal);
  }
  await Promise.all(blindToPushCloud.map((b) => pushBlindTranslationToCloud(user, b)));

  // 4. Merge Daily Activity
  const localDailyMap = new Map(localDaily.map((d) => [d.dateKey, d]));
  const cloudDailyMap = new Map(cloudDaily.map((d) => [d.dateKey, d]));
  const allDateKeys = new Set([...localDailyMap.keys(), ...cloudDailyMap.keys()]);
  const dailyToSaveLocal: DailyActivityRecord[] = [];
  const dailyToPushCloud: DailyActivityRecord[] = [];

  for (const dk of allDateKeys) {
    const loc = localDailyMap.get(dk);
    const cl = cloudDailyMap.get(dk);
    const merged: DailyActivityRecord = {
      dateKey: dk,
      reviewsCount: Math.max(loc?.reviewsCount ?? 0, cl?.reviewsCount ?? 0),
      lessonsCompleted: Math.max(loc?.lessonsCompleted ?? 0, cl?.lessonsCompleted ?? 0),
      translationsSaved: Math.max(loc?.translationsSaved ?? 0, cl?.translationsSaved ?? 0),
      gamesPlayed: Math.max(loc?.gamesPlayed ?? 0, cl?.gamesPlayed ?? 0),
      updatedAt: Date.now(),
    };
    if (
      !loc ||
      merged.reviewsCount !== loc.reviewsCount ||
      merged.lessonsCompleted !== loc.lessonsCompleted ||
      merged.translationsSaved !== loc.translationsSaved ||
      merged.gamesPlayed !== loc.gamesPlayed
    ) {
      dailyToSaveLocal.push(merged);
    }
    if (
      !cl ||
      merged.reviewsCount !== cl.reviewsCount ||
      merged.lessonsCompleted !== cl.lessonsCompleted ||
      merged.translationsSaved !== cl.translationsSaved ||
      merged.gamesPlayed !== cl.gamesPlayed
    ) {
      dailyToPushCloud.push(merged);
    }
  }
  if (dailyToSaveLocal.length > 0) {
    await db.dailyActivity.bulkPut(dailyToSaveLocal);
  }
  await Promise.all(dailyToPushCloud.map((d) => pushDailyActivityToCloud(user, d)));

  // 5. Merge Game Stats
  const localGamesMap = new Map(localGames.map((g) => [g.gameId, g]));
  const cloudGamesMap = new Map(cloudGames.map((g) => [g.gameId, g]));
  const allGameIds = new Set([...localGamesMap.keys(), ...cloudGamesMap.keys()]);
  const gamesToSaveLocal: GameStatRecord[] = [];
  const gamesToPushCloud: GameStatRecord[] = [];

  for (const gid of allGameIds) {
    const loc = localGamesMap.get(gid);
    const cl = cloudGamesMap.get(gid);
    const merged: GameStatRecord = {
      gameId: gid,
      bestScore: Math.max(loc?.bestScore ?? 0, cl?.bestScore ?? 0),
      plays: Math.max(loc?.plays ?? 0, cl?.plays ?? 0),
      lastPlayedAt: Math.max(loc?.lastPlayedAt ?? 0, cl?.lastPlayedAt ?? 0),
    };
    if (!loc || merged.bestScore !== loc.bestScore || merged.plays !== loc.plays) {
      gamesToSaveLocal.push(merged);
    }
    if (!cl || merged.bestScore !== cl.bestScore || merged.plays !== cl.plays) {
      gamesToPushCloud.push(merged);
    }
  }
  if (gamesToSaveLocal.length > 0) {
    await db.gameStats.bulkPut(gamesToSaveLocal);
  }
  await Promise.all(gamesToPushCloud.map((g) => pushGameStatToCloud(user, g)));

  return {
    mergedSrs: srsToSaveLocal.length + srsToPushCloud.length,
    mergedLessons: lessonsToSaveLocal.length + lessonsToPushCloud.length,
    mergedTranslations: blindToSaveLocal.length + blindToPushCloud.length,
    mergedDaily: dailyToSaveLocal.length + dailyToPushCloud.length,
    mergedGames: gamesToSaveLocal.length + gamesToPushCloud.length,
    syncedAt: Date.now(),
  };
}
