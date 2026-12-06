export type FrequencyTier = 'core_50plus' | 'frequent_20_49' | 'intermediate_10_19' | 'rare_2_9' | 'hapax';

export interface SrsCardState {
  lemma: string;
  strongs?: string;
  repetitions: number;
  interval: number; // days
  easeFactor: number;
  nextReview: number; // epoch ms
  lastReviewed?: number;
  lapses: number;
}

export const DAY_MS = 24 * 60 * 60 * 1000;

export function normalizeStrongsCode(raw: string | undefined): string {
  if (!raw) return 'G0000';
  const cleaned = raw.trim().toUpperCase();
  if (/^G[0-9]{1,5}$/.test(cleaned)) return cleaned;
  const digits = cleaned.replace(/[^0-9]/g, '').slice(0, 5);
  return digits ? `G${digits}` : 'G0000';
}

export function createInitialSrsState(
  lemma: string,
  now = Date.now(),
  strongs?: string
): SrsCardState {
  return {
    lemma,
    ...(strongs ? { strongs: normalizeStrongsCode(strongs) } : {}),
    repetitions: 0,
    interval: 0,
    easeFactor: 2.5,
    nextReview: now,
    lapses: 0,
  };
}

/**
 * SuperMemo-2 (SM-2) Spaced Repetition Algorithm
 * quality: 0 (Blackout) .. 5 (Perfect recall)
 */
export function calculateSM2(
  card: SrsCardState,
  quality: 0 | 1 | 2 | 3 | 4 | 5,
  now = Date.now()
): SrsCardState {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  let { repetitions, interval, easeFactor, lapses } = card;

  if (q < 3) {
    repetitions = 0;
    interval = 1;
    lapses += 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (easeFactor < 1.3) {
    easeFactor = 1.3;
  } else if (easeFactor > 10.0) {
    easeFactor = 10.0;
  }
  easeFactor = Number(easeFactor.toFixed(2));

  return {
    lemma: card.lemma,
    ...(card.strongs ? { strongs: normalizeStrongsCode(card.strongs) } : {}),
    repetitions,
    interval,
    easeFactor,
    nextReview: now + interval * DAY_MS,
    lastReviewed: now,
    lapses,
  };
}

export function classifyFrequencyTier(freqNT: number): FrequencyTier {
  if (freqNT >= 50) return 'core_50plus';
  if (freqNT >= 20) return 'frequent_20_49';
  if (freqNT >= 10) return 'intermediate_10_19';
  if (freqNT >= 2) return 'rare_2_9';
  return 'hapax';
}

export function getTierLabel(tier: FrequencyTier): string {
  switch (tier) {
    case 'core_50plus':
      return 'Núcleo (50+ no NT)';
    case 'frequent_20_49':
      return 'Frequente (20–49×)';
    case 'intermediate_10_19':
      return 'Intermediário (10–19×)';
    case 'rare_2_9':
      return 'Raro (2–9×)';
    case 'hapax':
      return 'Hapax Legomena (1×)';
  }
}

export function isCardDue(card: SrsCardState | undefined, now = Date.now()): boolean {
  if (!card) return true;
  return card.nextReview <= now;
}

export function previewNextIntervalDays(
  card: SrsCardState,
  quality: 0 | 1 | 2 | 3 | 4 | 5
): number {
  return calculateSM2(card, quality, 0).interval;
}
