import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkWordOrder,
  checkWordSearchSelection,
  createMemoryDeck,
  createShuffledTokens,
  evaluateRootSelection,
  generateMorphWordSearch,
  matchTransliteration,
} from './greekGamesLogic';

test('generateMorphWordSearch embeds target inflected form and validates selection', () => {
  const puzzle = generateMorphWordSearch(
    'ws1',
    'Encontre o Aoristo Ativo Indicativo de λύω',
    'Forma flexionada de 1ª pessoa singular',
    'ἔλυσα',
    'λύω',
    42,
    8
  );

  assert.equal(puzzle.grid.length, 8);
  assert.equal(puzzle.solutionCoords.length, 5);
  assert.equal(checkWordSearchSelection(puzzle.grid, puzzle.solutionCoords, 'ἔλυσα'), true);
  assert.equal(
    checkWordSearchSelection(puzzle.grid, puzzle.solutionCoords.slice(0, 3), 'ἔλυσα'),
    false
  );
});

test('createShuffledTokens alters order and checkWordOrder scores positions', () => {
  const tokens = [
    { id: '1', greek: 'Ἐν', gloss: 'Em', role: 'Preposição' },
    { id: '2', greek: 'ἀρχῇ', gloss: 'princípio', role: 'Dativo' },
    { id: '3', greek: 'ἦν', gloss: 'era', role: 'Verbo' },
    { id: '4', greek: 'ὁ', gloss: 'o', role: 'Artigo' },
    { id: '5', greek: 'λόγος', gloss: 'Verbo', role: 'Nominativo' },
  ];

  const shuffled = createShuffledTokens(tokens, 99);
  assert.equal(shuffled.length, 5);
  assert.notDeepEqual(
    shuffled.map((t) => t.id),
    tokens.map((t) => t.id)
  );

  const exact = checkWordOrder(['1', '2', '3', '4', '5'], tokens);
  assert.equal(exact.isCorrect, true);
  assert.equal(exact.correctPositions, 5);

  const partial = checkWordOrder(['1', '3', '2', '4', '5'], tokens);
  assert.equal(partial.isCorrect, false);
  assert.equal(partial.correctPositions, 3);
});

test('createMemoryDeck creates balanced paired cards', () => {
  const deck = createMemoryDeck([
    { pairId: 'p1', greek: 'λόγῳ', analysis: 'Subst., Dat., Sing., Masc.', gloss: 'à palavra' },
    { pairId: 'p2', greek: 'ἔλυσα', analysis: 'Verbo, Aor. At. Ind., 1ª Sg.', gloss: 'desatei' },
  ]);
  assert.equal(deck.length, 4);
  assert.equal(deck.filter((c) => c.pairId === 'p1').length, 2);
});

test('matchTransliteration and evaluateRootSelection evaluate accurately', () => {
  assert.equal(matchTransliteration('χάρις', 'charis'), true);
  assert.equal(matchTransliteration('χάρις', 'kharis'), true);
  assert.equal(matchTransliteration('χάρις', 'logos'), false);

  const rootEval = evaluateRootSelection(
    ['γραφή', 'γράφω', 'λόγος'],
    ['γραφή', 'γράφω', 'γραμματεύς']
  );
  assert.equal(rootEval.isPerfect, false);
  assert.deepEqual(rootEval.hits, ['γραφή', 'γράφω']);
  assert.deepEqual(rootEval.falsePositives, ['λόγος']);
  assert.deepEqual(rootEval.missed, ['γραμματεύς']);
});
