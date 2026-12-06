import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSM2,
  classifyFrequencyTier,
  createInitialSrsState,
  DAY_MS,
  isCardDue,
  normalizeStrongsCode,
} from './sm2';

test('SM-2 schedules 1 day, then 6 days, then ease-multiplied interval on recall', () => {
  const start = 1_000_000;
  let card = createInitialSrsState('λόγος', start, 'G3056');
  assert.equal(card.strongs, 'G3056');

  card = calculateSM2(card, 4, start);
  assert.equal(card.repetitions, 1);
  assert.equal(card.interval, 1);
  assert.equal(card.nextReview, start + DAY_MS);
  assert.equal(card.strongs, 'G3056');

  card = calculateSM2(card, 4, start + DAY_MS);
  assert.equal(card.repetitions, 2);
  assert.equal(card.interval, 6);

  card = calculateSM2(card, 5, start + 7 * DAY_MS);
  assert.equal(card.repetitions, 3);
  assert.ok(card.interval >= 15);
  assert.ok(card.easeFactor >= 2.5);
});

test('SM-2 resets repetitions and increments lapses when quality < 3', () => {
  let card = createInitialSrsState('ἀγάπη', 0, 'G26');
  card = calculateSM2(card, 5, 0);
  card = calculateSM2(card, 5, DAY_MS);
  assert.equal(card.repetitions, 2);

  card = calculateSM2(card, 2, 7 * DAY_MS);
  assert.equal(card.repetitions, 0);
  assert.equal(card.interval, 0);
  assert.equal(card.nextReview, 7 * DAY_MS + 10 * 60 * 1000);
  assert.equal(card.lapses, 1);
  assert.equal(card.strongs, 'G26');
});

test('SM-2 easeFactor never drops below 1.3', () => {
  let card = createInitialSrsState('χαίρω', 0);
  for (let i = 0; i < 10; i++) {
    card = calculateSM2(card, 0, i * DAY_MS);
  }
  assert.ok(card.easeFactor >= 1.3);
});

test('normalizeStrongsCode normalizes Strong numbers safely', () => {
  assert.equal(normalizeStrongsCode('g3056'), 'G3056');
  assert.equal(normalizeStrongsCode('2316'), 'G2316');
  assert.equal(normalizeStrongsCode(undefined), 'G0000');
});

test('classifyFrequencyTier sorts NT frequencies accurately', () => {
  assert.equal(classifyFrequencyTier(330), 'core_50plus');
  assert.equal(classifyFrequencyTier(50), 'core_50plus');
  assert.equal(classifyFrequencyTier(35), 'frequent_20_49');
  assert.equal(classifyFrequencyTier(12), 'intermediate_10_19');
  assert.equal(classifyFrequencyTier(5), 'rare_2_9');
  assert.equal(classifyFrequencyTier(1), 'hapax');
});

test('isCardDue identifies due and future cards', () => {
  assert.equal(isCardDue(undefined, 1000), true);
  const futureCard = calculateSM2(createInitialSrsState('θεός', 1000, 'G2316'), 4, 1000);
  assert.equal(isCardDue(futureCard, 1000 + 1000), false);
  assert.equal(isCardDue(futureCard, 1000 + DAY_MS + 1), true);
});
