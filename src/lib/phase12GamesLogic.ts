import { normalizeGreekNFC, normalizeFinalSigma } from './greekOrthography';

export interface ParadigmTargetLike {
  table: Array<{ caseCode: string; singular: string; plural: string }>;
  targetCase: string;
  targetNumber: 'singular' | 'plural';
  distractors: string[];
}

/** Compara formas politónicas normalizando NFC e sigma final (ς ↔ σ em input de teclado). */
export function sameGreekForm(a: string, b: string): boolean {
  const norm = (s: string) => normalizeFinalSigma(normalizeGreekNFC(s.trim())).replace(/\s+/g, '');
  return norm(a) === norm(b);
}

export function getParadigmAnswer(round: ParadigmTargetLike): string {
  const cell = round.table.find((c) => c.caseCode === round.targetCase);
  if (!cell) throw new Error(`Célula ${round.targetCase} ausente no paradigma.`);
  return cell[round.targetNumber];
}

export function uniqueOptions(correct: string, distractors: string[]): string[] {
  const seen = new Set<string>([normalizeGreekNFC(correct)]);
  const out = [correct];
  for (const d of distractors) {
    const k = normalizeGreekNFC(d);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(d);
    }
  }
  return out;
}

/** Pontuação de ronda: base + bónus de sequência (cap +20), sem pontos negativos. */
export function roundPoints(isCorrect: boolean, streakBefore: number, base = 30): number {
  if (!isCorrect) return 0;
  return base + Math.min(20, Math.max(0, streakBefore) * 5);
}

export function nextStreak(isCorrect: boolean, streakBefore: number): number {
  return isCorrect ? streakBefore + 1 : 0;
}
