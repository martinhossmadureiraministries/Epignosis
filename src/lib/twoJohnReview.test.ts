import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import { TWO_JOHN_REVIEW } from '../data/letters/twoJohnReview';
import { TWO_JOHN_VOCABULARY, TWO_JOHN_SRS_KEYS } from '../data/letters/twoJohnVocabulary';
import { CURATED_BY_STRONGS } from '../data/curatedLexicon';
import { selectReviewQueues } from './studyPath';
import { createInitialSrsState } from './sm2';
import { resolveLetterReturn } from './letterRoutes';
import type { CompactVerse } from './declension';

test('2 João: questões cobrem os 13 versículos e vocabulário existe no corpus e léxico', () => {
  const corpus = corpusJson as unknown as CompactVerse[];
  assert.deepEqual(TWO_JOHN_REVIEW.map(q => Number(q.verseId.split('.')[2])), Array.from({ length: 13 }, (_, i) => i + 1));
  for (const q of TWO_JOHN_REVIEW) { const row = corpus.find(r => r[0] === 63 && r[1] === 1 && r[2] === Number(q.verseId.split('.')[2])); assert.ok(row?.[3].includes(q.greek), q.id); assert.ok(q.correct >= 0 && q.correct < q.options.length); assert.equal(new Set(q.options).size, q.options.length); }
  assert.equal(TWO_JOHN_SRS_KEYS.size, TWO_JOHN_VOCABULARY.length);
  for (const item of TWO_JOHN_VOCABULARY) { const row = corpus.find(r => r[0] === 63 && r[1] === 1 && r[2] === Number(item.verseId.split('.')[2])); assert.ok(row?.[4].some(([surface, strong]) => surface === item.surface && `G${strong}` === item.strongs), item.surface); assert.ok(row?.[3].includes(item.excerpt), item.excerpt); assert.ok(item.excerpt.includes(item.surface)); assert.ok(CURATED_BY_STRONGS.get(item.strongs), item.strongs); }
  assert.equal(resolveLetterReturn('/academia/cartas/2joao/revisao')?.label, 'revisão de 2 João');
  assert.equal(resolveLetterReturn('/academia/cartas/2joao/revisao?next=evil'), null);
});

test('fila de 2 João seleciona cartões existentes e exclui restantes sem modificá-los', () => {
  const entries = [CURATED_BY_STRONGS.get('G225')!, CURATED_BY_STRONGS.get('G25')!, CURATED_BY_STRONGS.get('G3056')!];
  const due = { ...createInitialSrsState(entries[0]!.lemma, 100, 'G225'), lastReviewed: 100, nextReview: 200 };
  const other = { ...createInitialSrsState(entries[2]!.lemma, 100, 'G3056'), lastReviewed: 100, nextReview: 200 };
  const cards = { G225: due, G3056: other }; const before = structuredClone(cards);
  const queue = selectReviewQueues(entries, cards, null, 300, TWO_JOHN_SRS_KEYS);
  assert.deepEqual(queue.dueReviews.map(c => c.strongs), ['G225']); assert.deepEqual(queue.newEntries, []); assert.deepEqual(cards, before);
});
