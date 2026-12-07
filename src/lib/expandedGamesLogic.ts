import { normalizeFinalSigma } from './greekOrthography';
import { stripGreekDiacritics } from './greekPhonetics';

/**
 * Converte texto grego politónico em uncial de manuscrito (scriptio continua):
 * remove diacríticos, passa a maiúsculas, unifica σ/ς → Σ e remove pontuação/espaços.
 */
export function toUncialScriptio(greekWords: string[]): string {
  return greekWords
    .map((w) => stripGreekDiacritics(normalizeFinalSigma(w)).toUpperCase().replace(/[^Α-Ω]/g, ''))
    .join('');
}

/** Índices de corte verdadeiros: posição (0..n-1) da última letra de cada palavra exceto a final. */
export function getTrueBreakIndices(wordLengths: number[]): number[] {
  const breaks: number[] = [];
  let acc = 0;
  for (let i = 0; i < wordLengths.length - 1; i++) {
    acc += wordLengths[i]!;
    breaks.push(acc - 1);
  }
  return breaks;
}

export interface ScriptioResult {
  hits: number;
  falseBreaks: number;
  missedBreaks: number;
  totalBreaks: number;
  isPerfect: boolean;
  points: number;
}

export function evaluateScriptioContinua(
  wordLengths: number[],
  chosenBreaks: number[],
): ScriptioResult {
  const trueSet = new Set(getTrueBreakIndices(wordLengths));
  const chosenSet = new Set(chosenBreaks);
  let hits = 0;
  let falseBreaks = 0;
  for (const b of chosenSet) {
    if (trueSet.has(b)) hits++;
    else falseBreaks++;
  }
  const missedBreaks = trueSet.size - hits;
  const isPerfect = falseBreaks === 0 && missedBreaks === 0;
  // +15 por corte certo + 25 de bónus se perfeito; −10 por corte falso
  const points = Math.max(0, hits * 15 + (isPerfect ? 25 : 0) - falseBreaks * 10);
  return {
    hits,
    falseBreaks,
    missedBreaks,
    totalBreaks: trueSet.size,
    isPerfect,
    points,
  };
}

/** Normaliza palavra grega para comparação no modo Léxis (sem acentos, minúsculas, ς → σ). */
export function normalizeLexisLetters(input: string): string {
  return stripGreekDiacritics(input)
    .toLowerCase()
    .replace(/ς/g, 'σ')
    .replace(/[^α-ω]/g, '');
}

export type LexisLetterState = 'correct' | 'present' | 'absent';

/**
 * Algoritmo de avaliação estilo Wordle com tratamento correto de letras repetidas:
 * 1.º pass marca posições exatas e decrementa o saldo de letras disponíveis do alvo;
 * 2.º pass marca 'present' apenas enquanto houver saldo dessa letra no alvo.
 * Exige o mesmo comprimento; devolve array vazio se inválido.
 */
export function evaluateLexisGuess(targetRaw: string, guessRaw: string): LexisLetterState[] {
  const target = normalizeLexisLetters(targetRaw);
  const guess = normalizeLexisLetters(guessRaw);
  if (!target || target.length !== guess.length) return [];

  const states: LexisLetterState[] = new Array<LexisLetterState>(target.length).fill('absent');
  const remaining = new Map<string, number>();
  for (let i = 0; i < target.length; i++) {
    const t = target[i]!;
    const g = guess[i]!;
    if (t === g) {
      states[i] = 'correct';
    } else {
      remaining.set(t, (remaining.get(t) ?? 0) + 1);
    }
  }
  for (let i = 0; i < target.length; i++) {
    if (states[i] === 'correct') continue;
    const g = guess[i]!;
    const count = remaining.get(g) ?? 0;
    if (count > 0) {
      states[i] = 'present';
      remaining.set(g, count - 1);
    }
  }
  return states;
}

/** Combina estados de teclado mantendo sempre o melhor estado conhecido por letra. */
export function mergeLexisKeyboardStates(
  prev: Readonly<Record<string, LexisLetterState>>,
  guessRaw: string,
  states: LexisLetterState[],
): Record<string, LexisLetterState> {
  const rank: Record<LexisLetterState, number> = { absent: 1, present: 2, correct: 3 };
  const next = { ...prev };
  const guess = normalizeLexisLetters(guessRaw);
  for (let i = 0; i < guess.length; i++) {
    const ch = guess[i]!;
    const st = states[i]!;
    const cur = next[ch];
    if (!cur || rank[st] > rank[cur]) next[ch] = st;
  }
  return next;
}

/** Pontuação Léxis: 120 no 1.º try, 100, 80, 60, 40, 20 no 6.º; +15 se tentativa vencedora era lema real do NT. */
export function scoreLexisWin(attemptNumber: number, isNtLemmaGuess: boolean): number {
  const base = Math.max(20, 140 - attemptNumber * 20);
  return base + (isNtLemmaGuess ? 15 : 0);
}

export interface UncialOption {
  upper: string;
  lower: string;
  name: string;
  isTarget: boolean;
}

/**
 * Constrói 4 opções de pares maiúscula↔minúscula. Se o alvo for sigma final 'ς',
 * o par correspondente usa o mesmo 'Σ', testando que ς e σ partilham a maiúscula Σ.
 */
export function buildUncialOptions(
  targetLower: string,
  alphabet: Array<{ upper: string; lower: string; name: string; finalForm?: string }>,
  seed: number,
): UncialOption[] {
  const canonicalLower = targetLower === 'ς' ? 'σ' : targetLower;
  const target = alphabet.find((l) => l.lower === canonicalLower);
  if (!target) throw new Error(`Letra desconhecida: ${targetLower}`);
  const others = alphabet.filter((l) => l.lower !== canonicalLower && l.finalForm !== 'ς');
  const picks = sampleDeterministic(others, 3, seed);
  const options: UncialOption[] = [
    { upper: target.upper, lower: targetLower, name: target.name, isTarget: true },
    ...picks.map((p) => ({ upper: p.upper, lower: p.lower, name: p.name, isTarget: false })),
  ];
  return sampleDeterministic(options, options.length, seed ^ 0x9e37);
}

/** Amostragem determinística sem substituição (Fisher–Yates com mulberry32). */
export function sampleDeterministic<T>(items: readonly T[], count: number, seed: number): T[] {
  const copy = [...items];
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

/** Agrupa cada letra base com os seus sinais combinantes NFD (acessível por grafema). */
function toNfdGlyphs(input: string): Array<{ raw: string; phonKey: string }> {
  const nfd = input.normalize('NFD');
  const glyphs: Array<{ raw: string; phonKey: string }> = [];
  for (const ch of nfd) {
    if (/\p{M}/u.test(ch)) {
      const last = glyphs[glyphs.length - 1];
      if (last) {
        last.raw += ch;
        // Mantemos iota subscrito (ͅ) e trema (¨) na chave fonética; ignoramos acentos/espíritos
        if (ch === '\u0345' || ch === '\u0308') last.phonKey += ch;
        continue;
      }
    }
    glyphs.push({ raw: ch, phonKey: ch });
  }
  return glyphs;
}

/**
 * Divide uma palavra grega em { before, marked, after } em torno de um cluster vocálico.
 * Ignora acentos e espíritos ao procurar (assim 'ῳ' encontra 'ῷ', 'ηυ' encontra 'ηύ'),
 * mas respeita iota subscrito (ᾳ ≠ α) e trema/diérese (αϊ ≠ αι). Preserva toda a ortografia original.
 */
export function splitWordAroundCluster(
  word: string,
  cluster: string,
): { before: string; marked: string; after: string } | null {
  const wGlyphs = toNfdGlyphs(word);
  const cGlyphs = toNfdGlyphs(cluster);
  if (cGlyphs.length === 0 || cGlyphs.length > wGlyphs.length) return null;

  for (let start = 0; start + cGlyphs.length <= wGlyphs.length; start++) {
    let ok = true;
    for (let k = 0; k < cGlyphs.length; k++) {
      if (wGlyphs[start + k]!.phonKey !== cGlyphs[k]!.phonKey) {
        ok = false;
        break;
      }
    }
    if (ok) {
      const end = start + cGlyphs.length;
      return {
        before: wGlyphs.slice(0, start).map((g) => g.raw).join('').normalize('NFC'),
        marked: wGlyphs.slice(start, end).map((g) => g.raw).join('').normalize('NFC'),
        after: wGlyphs.slice(end).map((g) => g.raw).join('').normalize('NFC'),
      };
    }
  }
  return null;
}

/** Semente diária estável (YYYY-MM-DD → uint32), usada no Léxis diário e sessões variadas. */
export function hashStringSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
