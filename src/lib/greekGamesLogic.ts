import { getAcceptedTransliterations, stripGreekDiacritics } from './greekPhonetics';
import { normalizeFinalSigma, normalizeLatinTransliteration } from './greekOrthography';

export interface GridCoord {
  row: number;
  col: number;
}

export interface WordSearchPuzzle {
  id: string;
  prompt: string;
  hint: string;
  targetWord: string;
  lemma: string;
  grid: string[][];
  solutionCoords: GridCoord[];
}

const GREEK_ALPHABET_FILL = 'αβγδεζηθικλμνξοπρστυφχψω';

export function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function wordSearchLetters(word: string, mode: 'base' | 'roots' = 'base'): string[] {
  const normalized = normalizeFinalSigma(word.normalize('NFC'));
  const plain = mode === 'roots' ? normalized.toLowerCase() : stripGreekDiacritics(normalized);
  return Array.from(plain);
}

export function areCoordsStraightLine(selected: GridCoord[]): boolean {
  if (selected.length <= 1) return selected.length === 1;
  const first = selected[0]!;
  const second = selected[1]!;
  const dr = Math.sign(second.row - first.row);
  const dc = Math.sign(second.col - first.col);
  if (dr === 0 && dc === 0) return false;
  // Verifica passo unitário constante: horizontal, vertical ou diagonal a 45°.
  if (Math.abs(second.row - first.row) > 1 || Math.abs(second.col - first.col) > 1) return false;
  for (let i = 1; i < selected.length; i++) {
    const prev = selected[i - 1]!;
    const curr = selected[i]!;
    if (curr.row - prev.row !== dr || curr.col - prev.col !== dc) return false;
  }
  return true;
}

/**
 * Gera grelha 8x8 preservando o sigma final (ς) na última posição da palavra.
 */
export function generateMorphWordSearch(
  id: string,
  prompt: string,
  hint: string,
  targetWord: string,
  lemma: string,
  seed = 42,
  size = 8,
): WordSearchPuzzle {
  const rand = seededRandom(seed);
  const chars = wordSearchLetters(targetWord);
  const grid: string[][] = Array.from({ length: size }, () => Array<string>(size).fill(''));

  const directions: Array<[number, number]> = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
    [0, -1],
  ];

  let placedCoords: GridCoord[] = [];
  for (let attempt = 0; attempt < 50; attempt++) {
    const [dr, dc] = directions[Math.floor(rand() * directions.length)]!;
    const maxRow = dr === 0 ? size - 1 : size - chars.length;
    const minCol = dc < 0 ? chars.length - 1 : 0;
    const maxCol = dc <= 0 ? size - 1 : size - chars.length;
    if (maxRow < 0 || maxCol < minCol) continue;

    const startRow = Math.floor(rand() * (maxRow + 1));
    const startCol = minCol + Math.floor(rand() * (maxCol - minCol + 1));

    const coords: GridCoord[] = [];
    let ok = true;
    for (let i = 0; i < chars.length; i++) {
      const r = startRow + i * dr;
      const c = startCol + i * dc;
      if (r < 0 || r >= size || c < 0 || c >= size) {
        ok = false;
        break;
      }
      coords.push({ row: r, col: c });
    }
    if (ok && coords.length === chars.length) {
      coords.forEach((coord, idx) => {
        grid[coord.row]![coord.col] = chars[idx]!;
      });
      placedCoords = coords;
      break;
    }
  }

  if (placedCoords.length === 0 && chars.length <= size) {
    placedCoords = chars.map((ch, idx) => {
      grid[0]![idx] = ch;
      return { row: 0, col: idx };
    });
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r]![c]) {
        grid[r]![c] = GREEK_ALPHABET_FILL[Math.floor(rand() * GREEK_ALPHABET_FILL.length)]!;
      }
    }
  }

  return {
    id,
    prompt,
    hint,
    targetWord,
    lemma,
    grid,
    solutionCoords: placedCoords,
  };
}

export function checkWordSearchSelection(
  grid: string[][],
  selected: GridCoord[],
  targetWord: string,
): boolean {
  if (selected.length === 0) return false;
  if (!areCoordsStraightLine(selected)) return false;
  const targetNormalized = wordSearchLetters(targetWord).join('');
  const picked = selected
    .map((c) => grid[c.row]?.[c.col] ?? '')
    .join('');
  return picked === targetNormalized;
}

export interface WordOrderToken {
  id: string;
  greek: string;
  gloss: string;
  role: string;
}

export function createShuffledTokens(tokens: WordOrderToken[], seed = 7): WordOrderToken[] {
  const rand = seededRandom(seed);
  const copy = [...tokens];
  if (copy.length <= 1) return copy;

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }

  const sameOrder = copy.every((t, idx) => t.id === tokens[idx]!.id);
  if (sameOrder) {
    [copy[0], copy[copy.length - 1]] = [copy[copy.length - 1]!, copy[0]!];
  }
  return copy;
}

export function checkWordOrder(
  placedIds: string[],
  expectedTokens: WordOrderToken[],
): { isCorrect: boolean; correctPositions: number; total: number } {
  let correctPositions = 0;
  for (let i = 0; i < expectedTokens.length; i++) {
    if (placedIds[i] === expectedTokens[i]!.id) {
      correctPositions++;
    }
  }
  return {
    isCorrect: placedIds.length === expectedTokens.length && correctPositions === expectedTokens.length,
    correctPositions,
    total: expectedTokens.length,
  };
}

export interface MemoryCardItem {
  uid: string;
  pairId: string;
  kind: 'greek' | 'analysis';
  label: string;
  sublabel?: string;
}

export interface MemoryPairSeed {
  pairId: string;
  greek: string;
  analysis: string;
  gloss: string;
}

export function createMemoryDeck(pairs: MemoryPairSeed[], seed = 19): MemoryCardItem[] {
  const cards: MemoryCardItem[] = [];
  for (const p of pairs) {
    cards.push({ uid: `${p.pairId}-g`, pairId: p.pairId, kind: 'greek', label: p.greek, sublabel: p.gloss });
    cards.push({ uid: `${p.pairId}-a`, pairId: p.pairId, kind: 'analysis', label: p.analysis });
  }

  const rand = seededRandom(seed);
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cards[i], cards[j]] = [cards[j]!, cards[i]!];
  }
  return cards;
}

export function matchTransliteration(greekWord: string, typedInput: string): boolean {
  const cleanTyped = normalizeLatinTransliteration(typedInput);
  if (!cleanTyped) return false;
  const accepted = getAcceptedTransliterations(greekWord);
  return accepted.includes(cleanTyped);
}

export function evaluateRootSelection(
  selectedWords: string[],
  validDerivatives: string[],
): { hits: string[]; falsePositives: string[]; missed: string[]; isPerfect: boolean } {
  const selectedSet = new Set(selectedWords);
  const validSet = new Set(validDerivatives);

  const hits = selectedWords.filter((w) => validSet.has(w));
  const falsePositives = selectedWords.filter((w) => !validSet.has(w));
  const missed = validDerivatives.filter((w) => !selectedSet.has(w));

  return {
    hits,
    falsePositives,
    missed,
    isPerfect: selectedWords.length > 0 && falsePositives.length === 0 && missed.length === 0,
  };
}
