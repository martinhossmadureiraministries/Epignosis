import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import { CURATED_BY_STRONGS } from '../data/curatedLexicon';
import { ONE_JOHN_SRS_KEYS, ONE_JOHN_VOCABULARY, oneJohnChapterKeys } from '../data/letters/oneJohnVocabulary';
import { READING_QUESTIONS } from './readingGame';
import { selectReviewQueues } from './studyPath';
import { createInitialSrsState } from './sm2';
import type { CompactVerse } from './declension';

test('1 João: ocorrências, excertos e seleção por capítulo seguem o corpus', () => {
  const corpus = corpusJson as unknown as CompactVerse[];
  assert.equal(ONE_JOHN_VOCABULARY.length, 22); assert.equal(ONE_JOHN_SRS_KEYS.size, 22);
  for (const item of ONE_JOHN_VOCABULARY) {
    const [, ch, v] = item.verseId.split('.'); const row = corpus.find(r => r[0] === 62 && r[1] === Number(ch) && r[2] === Number(v));
    assert.ok(row?.[3].includes(item.excerpt), item.excerpt); assert.ok(item.excerpt.includes(item.surface));
    assert.ok(row?.[4].some(([surface, strong]) => surface === item.surface && `G${strong}` === item.strongs), item.surface);
    assert.ok(CURATED_BY_STRONGS.has(item.strongs), item.strongs); assert.ok(oneJohnChapterKeys(Number(ch)).has(item.strongs));
  }
  for (let c = 1; c <= 5; c++) assert.ok(oneJohnChapterKeys(c).size >= 4);
  assert.equal(oneJohnChapterKeys(6).size, 0);
});

test('jogo de 1 João liga cada questão ao trecho que contém o versículo', () => {
  const ranges = [
    [1, 1, 4, 'inicio'], [1, 5, 7, 'luz'], [1, 8, 10, 'confissao'],
    [2, 1, 6, 'conhecer'], [2, 7, 11, 'mandamento'], [2, 12, 17, 'mundo'], [2, 18, 23, 'testemunho'], [2, 24, 29, 'permanecer'],
    [3, 1, 3, 'filhos'], [3, 4, 10, 'justica'], [3, 11, 18, 'amor'], [3, 19, 24, 'confianca'],
    [4, 1, 6, 'espiritos'], [4, 7, 12, 'deus-amor'], [4, 13, 21, 'permanecer-amor'],
    [5, 1, 5, 'fe'], [5, 6, 12, 'vida'], [5, 13, 21, 'final'],
  ] as const;
  const questions = READING_QUESTIONS.filter(q => q.source === '1joao'); assert.equal(questions.length, 36);
  for (const q of questions) { const [, ch, v] = q.verseId.split('.').map(Number); const range = ranges.find(([c, lo, hi]) => c === ch && v! >= lo && v! <= hi); assert.ok(range, q.id); assert.equal(q.passagePath, `/academia/cartas/1joao/${range[3]}`); }
});

test('revisão contextual limita cartões existentes e não os altera', () => {
  const selected = CURATED_BY_STRONGS.get('G5457')!; const other = CURATED_BY_STRONGS.get('G3306')!;
  const a = { ...createInitialSrsState(selected.lemma, 100, selected.strongs), lastReviewed: 100, nextReview: 200 };
  const b = { ...createInitialSrsState(other.lemma, 100, other.strongs), lastReviewed: 100, nextReview: 200 };
  const cards = { [a.strongs]: a, [b.strongs]: b }; const before = structuredClone(cards);
  const queue = selectReviewQueues([selected, other], cards, null, 300, oneJohnChapterKeys(1));
  assert.deepEqual(queue.dueReviews.map(c => c.strongs), ['G5457']); assert.deepEqual(queue.newEntries, []); assert.deepEqual(cards, before);
});
