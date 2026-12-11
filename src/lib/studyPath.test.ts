import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CURATED_LEXICON } from '../data/curatedLexicon';
import { createInitialSrsState } from './sm2';
import { curatedBandForStrong, curatedWordsForBand, isStudyBand, selectReviewQueues, STUDY_BANDS, studyBandForFrequency, summarizeStudyBand, wordReviewStatus } from './studyPath';

test('faixas particionam o léxico curado por frequência, sem afirmar cobertura total', () => {
  assert.deepEqual([25, 26, 49, 50].map(studyBandForFrequency), ['ate25', '26a49', '26a49', '50plus']);
  const words = STUDY_BANDS.flatMap((b) => curatedWordsForBand(b.id));
  assert.equal(words.length, CURATED_LEXICON.length);
  assert.equal(new Set(words.map((w) => w.strongs)).size, words.length);
  assert.deepEqual(STUDY_BANDS.map((b) => curatedWordsForBand(b.id).length), [309, 216, 21]);
  assert.equal(isStudyBand('50plus'), true); assert.equal(isStudyBand('all'), false);
  assert.equal(curatedBandForStrong('G999999'), undefined);
  for (const band of STUDY_BANDS) {
    const entries = curatedWordsForBand(band.id);
    assert.ok(entries.every((e) => curatedBandForStrong(e.strongs) === band.id));
    assert.ok(entries.every((e, i) => i === 0 || entries[i - 1]!.freqNT >= e.freqNT));
  }
});

test('contadores SM-2 distinguem em falta, por iniciar, vencidos e agendados sem presumir domínio', () => {
  const words = curatedWordsForBand('50plus').slice(0, 4);
  const card = (idx: number) => createInitialSrsState(words[idx]!.lemma, 1000, words[idx]!.strongs);
  const a = card(0), b = { ...card(1), lastReviewed: 1, nextReview: 900 }, c = { ...card(2), lastReviewed: 1, nextReview: 1100 };
  const cards = { [a.strongs]: a, [b.strongs]: b, [c.strongs]: c };
  assert.deepEqual(summarizeStudyBand(words, cards, 1000), { total: 4, 'sem-cartao': 1, 'por-iniciar': 1, 'a-rever': 1, agendada: 1 });
  assert.equal(wordReviewStatus(undefined, 1000), 'sem-cartao');
  assert.equal(wordReviewStatus({ ...a, lastReviewed: 0, nextReview: 1100 }, 1000), 'agendada');
});

test('sessão filtrada só inclui a faixa, prioriza revisões e ignora novos sem cartão', () => {
  const core = curatedWordsForBand('50plus').slice(0, 4);
  const other = curatedWordsForBand('26a49')[0]!;
  const card = (i: number) => createInitialSrsState(core[i]!.lemma, 1000, core[i]!.strongs);
  const due = { ...card(0), lastReviewed: 500, nextReview: 900 };
  const dueOther = { ...createInitialSrsState(other.lemma, 1000, other.strongs), lastReviewed: 500, nextReview: 900 };
  const cards = { [due.strongs]: due, [core[1]!.strongs]: card(1), [core[2]!.strongs]: card(2), [dueOther.strongs]: dueOther };
  const before = JSON.stringify(cards);
  const queue = selectReviewQueues([...core, other], cards, '50plus', 1000);
  assert.deepEqual(queue.dueReviews.map((c) => c.strongs), [due.strongs]);
  assert.deepEqual(queue.newEntries.map((e) => e.strongs), [core[1]!.strongs, core[2]!.strongs]);
  assert.equal(queue.newEntries.some((e) => e.strongs === core[3]!.strongs), false);
  assert.equal(selectReviewQueues([...core, other], cards, null, 1000).dueReviews.length, 2);
  assert.equal(JSON.stringify(cards), before);
});

test('recorte da lição cruza faixa, Strong e cartões sem modificar histórico', () => {
  const words = curatedWordsForBand('50plus').slice(0, 4);
  const due = { ...createInitialSrsState(words[0]!.lemma, 1000, words[0]!.strongs), lastReviewed: 100, nextReview: 900 };
  const newCard = createInitialSrsState(words[1]!.lemma, 1000, words[1]!.strongs);
  const outside = createInitialSrsState(words[2]!.lemma, 1000, words[2]!.strongs);
  const cards = { [due.strongs]: due, [newCard.strongs]: newCard, [outside.strongs]: outside };
  const before = JSON.stringify(cards);
  const scope = new Set([due.strongs, newCard.strongs, words[3]!.strongs]);
  const queue = selectReviewQueues(words, cards, '50plus', 1000, scope);
  assert.deepEqual(queue.dueReviews.map((c) => c.strongs), [due.strongs]);
  assert.deepEqual(queue.newEntries.map((e) => e.strongs), [newCard.strongs]);
  assert.equal(selectReviewQueues(words, cards, '26a49', 1000, scope).newEntries.length, 0);
  assert.equal(selectReviewQueues(words, cards, null, 1000, new Set()).dueReviews.length, 0);
  assert.equal(JSON.stringify(cards), before);
});
