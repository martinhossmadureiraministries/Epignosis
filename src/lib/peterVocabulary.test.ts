import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import { CURATED_BY_STRONGS } from '../data/curatedLexicon';
import { FIRST_PETER_VOCABULARY, SECOND_PETER_VOCABULARY, peterChapterKeys } from '../data/letters/peterVocabulary';
import { TWO_JOHN_SRS_KEYS } from '../data/letters/twoJohnVocabulary';
import { ONE_JOHN_SRS_KEYS } from '../data/letters/oneJohnVocabulary';
import { resolveLetterReturn } from './letterRoutes';
import { selectReviewQueues } from './studyPath';
import { createInitialSrsState } from './sm2';
import type { CompactVerse } from './declension';

test('vocabulário de Pedro: ocorrências e capítulos são atestados no corpus e no léxico', () => {
  const corpus = corpusJson as unknown as CompactVerse[];
  for (const [letter, list, book, count, chapters] of [['1pedro', FIRST_PETER_VOCABULARY, 60, 20, 5], ['2pedro', SECOND_PETER_VOCABULARY, 61, 12, 3]] as const) {
    assert.equal(list.length, count); assert.equal(peterChapterKeys(letter).size, count);
    for (const item of list) {
      const [, ch, v] = item.verseId.split('.'); const row = corpus.find(r => r[0] === book && r[1] === Number(ch) && r[2] === Number(v));
      assert.ok(row?.[3].includes(item.excerpt), item.excerpt); assert.ok(item.excerpt.includes(item.surface), item.surface);
      assert.ok(row?.[4].some(([surface, strong]) => surface === item.surface && `G${strong}` === item.strongs), item.surface);
      assert.ok(CURATED_BY_STRONGS.has(item.strongs), item.strongs); assert.ok(peterChapterKeys(letter, Number(ch)).has(item.strongs));
    }
    for (let c = 1; c <= chapters; c++) assert.equal(peterChapterKeys(letter, c).size, 4);
    assert.equal(peterChapterKeys(letter, chapters + 1).size, 0);
    const path = `/academia/cartas/${letter}/vocabulario`;
    assert.ok(resolveLetterReturn(path)); assert.equal(resolveLetterReturn(`${path}?x=1`), null);
  }
  assert.ok(ONE_JOHN_SRS_KEYS.has('G4102') && TWO_JOHN_SRS_KEYS.has('G1515') && peterChapterKeys('1pedro').has('G4102') && peterChapterKeys('1pedro').has('G1515'));
});

test('filtros de Pedro restringem cartões existentes e não alteram estado', () => {
  const first = CURATED_BY_STRONGS.get('G4102')!; const other = CURATED_BY_STRONGS.get('G1860')!;
  const a = { ...createInitialSrsState(first.lemma, 100, first.strongs), lastReviewed: 100, nextReview: 200 };
  const b = { ...createInitialSrsState(other.lemma, 100, other.strongs), lastReviewed: 100, nextReview: 200 };
  const cards = { [a.strongs]: a, [b.strongs]: b }; const before = structuredClone(cards);
  const queue = selectReviewQueues([first, other], cards, null, 300, peterChapterKeys('1pedro', 1));
  assert.deepEqual(queue.dueReviews.map(c => c.strongs), ['G4102']); assert.deepEqual(queue.newEntries, []); assert.deepEqual(cards, before);
  assert.equal(selectReviewQueues([first, other], cards, null, 300, peterChapterKeys('2pedro', 1)).dueReviews[0]?.strongs, 'G4102');
});
