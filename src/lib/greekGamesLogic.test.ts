import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  areCoordsStraightLine,
  checkWordSearchSelection,
  createMemoryDeck,
  createShuffledTokens,
  generateMorphWordSearch,
  type WordOrderToken,
} from './greekGamesLogic';

test('caça-palavras rejeita seleção em ziguezague ou com saltos', () => {
  assert.equal(areCoordsStraightLine([{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 1, col: 1 }]), false);
  assert.equal(areCoordsStraightLine([{ row: 0, col: 0 }, { row: 0, col: 2 }]), false);
  assert.equal(areCoordsStraightLine([{ row: 2, col: 2 }, { row: 1, col: 1 }, { row: 0, col: 0 }]), true);
});

test('caça-palavras preserva sigma final (ς) e valida caminho exato', () => {
  const puzzle = generateMorphWordSearch('t1', 'Ache graça', 'χάρις', 'χάρις', 'χάρις', 99);
  const letters = puzzle.solutionCoords.map((c) => puzzle.grid[c.row]![c.col]);
  assert.equal(letters.join(''), 'χαρις');
  assert.equal(checkWordSearchSelection(puzzle.grid, puzzle.solutionCoords, 'χάρις'), true);

  const kosmos = generateMorphWordSearch('t2', 'Ache mundo', 'κόσμος', 'κόσμος', 'κόσμος', 7);
  assert.equal(checkWordSearchSelection(kosmos.grid, kosmos.solutionCoords, 'κόσμος'), true);
});

test('ordem das palavras nunca devolve baralho idêntico ao original', () => {
  const tokens: WordOrderToken[] = [
    { id: '1', greek: 'Ἐν', gloss: 'em', role: 'prep' },
    { id: '2', greek: 'ἀρχῇ', gloss: 'princípio', role: 'subst' },
    { id: '3', greek: 'ἦν', gloss: 'era', role: 'verbo' },
  ];
  for (let seed = 1; seed <= 40; seed++) {
    const shuffled = createShuffledTokens(tokens, seed);
    assert.equal(shuffled.every((t, i) => t.id === tokens[i]!.id), false, `seed ${seed}`);
  }
});

test('baralho de memória contém exatamente 2 cartas por par com IDs únicos', () => {
  const deck = createMemoryDeck([
    { pairId: 'p1', greek: 'λόγος', analysis: 'N-NSM', gloss: 'palavra' },
    { pairId: 'p2', greek: 'θεός', analysis: 'N-NSM', gloss: 'Deus' },
  ]);
  assert.equal(deck.length, 4);
  assert.equal(new Set(deck.map((c) => c.uid)).size, 4);
  for (const pid of ['p1', 'p2']) {
    assert.equal(deck.filter((c) => c.pairId === pid).length, 2);
  }
});
