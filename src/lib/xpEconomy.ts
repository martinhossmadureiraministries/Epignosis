export const XP_RULES = {
  lessonFirstComplete: 40,
  lessonPerfectBonus: 20,
  translationFirstSave: 15,
  placementFirst: 30,
  srsPerReview: 2,
  srsDailyCap: 120,
  gameScoreDivisor: 4, // 100 pts -> 25 XP
  gamePerGameDailyCap: 120,
  gamesTotalDailyCap: 300,
  gameMinDurationSec: 4,
  dailyChallengeBase: 25,
  dailyChallengePerHit: 5,
  dailyChallengePerfectBonus: 15,
} as const;

export interface GameXpInput {
  score: number;
  durationSec: number;
  xpEarnedThisGameToday: number;
  xpEarnedAllGamesToday: number;
}

export function computeGameXp(input: GameXpInput): { xp: number; capped: boolean } {
  if (!Number.isFinite(input.score) || input.score <= 0) return { xp: 0, capped: false };
  if (input.durationSec < XP_RULES.gameMinDurationSec) return { xp: 0, capped: true };

  const raw = Math.floor(input.score / XP_RULES.gameScoreDivisor);
  const remainingGame = Math.max(0, XP_RULES.gamePerGameDailyCap - input.xpEarnedThisGameToday);
  const remainingAll = Math.max(0, XP_RULES.gamesTotalDailyCap - input.xpEarnedAllGamesToday);
  const xp = Math.min(raw, remainingGame, remainingAll);
  return { xp, capped: xp < raw };
}

export function computeSrsXp(earnedToday: number): number {
  return Math.max(0, Math.min(XP_RULES.srsPerReview, XP_RULES.srsDailyCap - earnedToday));
}

export function computeDailyChallengeXp(score: number, totalItems: number): number {
  if (totalItems <= 0) return 0;
  const clamped = Math.max(0, Math.min(totalItems, score));
  const perfect = clamped === totalItems ? XP_RULES.dailyChallengePerfectBonus : 0;
  return XP_RULES.dailyChallengeBase + clamped * XP_RULES.dailyChallengePerHit + perfect;
}
