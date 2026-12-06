export type FrequencyTier = 'core_50plus' | 'frequent_20_49' | 'intermediate_10_19' | 'rare_2_9' | 'hapax';

export interface SrsCardState {
  /** Chave primária canónica (Dexie v3): 'G3056' ou 'G0000_<hash>' quando Strong é desconhecido. */
  strongs: string;
  lemma: string;
  repetitions: number;
  interval: number; // days
  easeFactor: number;
  nextReview: number; // epoch ms
  lastReviewed?: number;
  lapses: number;
}

export const DAY_MS = 24 * 60 * 60 * 1000;
/** Reaprendizagem após lapso (<3): volta à fila em 10 minutos, sem saltar 24h. */
export const LAPSE_DELAY_MS = 10 * 60 * 1000;

export function normalizeStrongsCode(raw: string | undefined | null): string {
  if (!raw) return 'G0000';
  const cleaned = String(raw).trim().toUpperCase();
  if (/^G0000_[A-Z0-9]+$/.test(cleaned)) return cleaned.toLowerCase();
  const digits = cleaned
    .replace(/^[GH]/, '')
    .replace(/[^0-9]/g, '')
    .replace(/^0+/, '')
    .slice(0, 5);
  return digits ? `G${digits}` : 'G0000';
}

function hashLemmaFnv1a(lemma: string): string {
  let h = 2166136261;
  const text = lemma.normalize('NFC');
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/** Lemas nucleares de altíssima frequência resolúveis mesmo quando um jogo omite o código Strong. */
const CORE_LEMMA_STRONGS: Record<string, string> = {
  'ὁ': 'G3588',
  'ἡ': 'G3588',
  'τό': 'G3588',
  'ὁ, ἡ, τό': 'G3588',
  'καί': 'G2532',
  'αὐτός': 'G846',
  'σύ': 'G4771',
  'ἐγώ': 'G1473',
  'δέ': 'G1161',
  'ἐν': 'G1722',
  'εἰμί': 'G1510',
  'λέγω': 'G3004',
  'εἰς': 'G1519',
  'οὐ': 'G3756',
  'ὅς': 'G3739',
  'οὗτος': 'G3778',
  'θεός': 'G2316',
  'ὅτι': 'G3754',
  'πᾶς': 'G3956',
  'γάρ': 'G1063',
  'μή': 'G3361',
  'ἐκ': 'G1537',
  'Ἰησοῦς': 'G2424',
  'ἐπί': 'G1909',
  'κύριος': 'G2962',
  'ἵνα': 'G2443',
  'πρός': 'G4314',
  'γίνομαι': 'G1096',
  'διά': 'G1223',
  'ἔρχομαι': 'G2064',
  'λόγος': 'G3056',
  'ἀγάπη': 'G26',
  'πίστις': 'G4102',
  'χάρις': 'G5485',
  'δόξα': 'G1391',
  'πνεῦμα': 'G4151',
};

/**
 * Resolve a chave canónica do cartão SM-2 pelo código Strong.
 * Lemas distintos com o mesmo Strong ('ὁ' vs 'ὁ, ἡ, τό') partilham SEMPRE o mesmo cartão.
 */
export function getSrsKey(strongs: string | undefined | null, lemma: string): string {
  const norm = normalizeStrongsCode(strongs);
  if (norm.startsWith('G0000_')) return norm;
  if (norm !== 'G0000') return norm;
  const clean = lemma.normalize('NFC').trim();
  const known = CORE_LEMMA_STRONGS[clean];
  if (known) return known;
  return `G0000_${hashLemmaFnv1a(clean || 'unknown')}`;
}

export function createInitialSrsState(
  lemma: string,
  now = Date.now(),
  strongs?: string,
): SrsCardState {
  const cleanLemma = lemma.normalize('NFC');
  return {
    strongs: getSrsKey(strongs, cleanLemma),
    lemma: cleanLemma,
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
  now = Date.now(),
): SrsCardState {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  let repetitions = Math.max(0, Math.floor(card.repetitions));
  let interval = Math.max(0, card.interval);
  let easeFactor = Number.isFinite(card.easeFactor) ? card.easeFactor : 2.5;
  let lapses = Math.max(0, Math.floor(card.lapses ?? 0));

  if (q < 3) {
    repetitions = 0;
    interval = 0;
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
  easeFactor = Math.max(1.3, Math.min(10.0, Number(easeFactor.toFixed(2))));

  return {
    strongs: getSrsKey(card.strongs, card.lemma),
    lemma: card.lemma.normalize('NFC'),
    repetitions,
    interval,
    easeFactor,
    nextReview: q < 3 ? now + LAPSE_DELAY_MS : now + Math.max(1, interval) * DAY_MS,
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
  quality: 0 | 1 | 2 | 3 | 4 | 5,
): number {
  return calculateSM2(card, quality, 0).interval;
}
