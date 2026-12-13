import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import { TWO_PETER_OPENING, TWO_PETER_GROWTH, TWO_PETER_WITNESS, TWO_PETER_WARNING, TWO_PETER_IMAGES, TWO_PETER_PROMISE, TWO_PETER_CLOSING } from '../data/letters/twoPeter';
import { TWO_PETER_GUIDED, TWO_PETER_GROWTH_GUIDED, TWO_PETER_WITNESS_GUIDED, TWO_PETER_WARNING_GUIDED, TWO_PETER_IMAGES_GUIDED, TWO_PETER_PROMISE_GUIDED, TWO_PETER_CLOSING_GUIDED } from '../data/letters/twoPeterGuided';
import { getAcademyLessonById } from '../data/academy';
import type { CompactVerse } from './declension';
import { resolveLetterReturn } from './letterRoutes';

const corpus = corpusJson as unknown as CompactVerse[];
test('2 Pedro 1:1–4: texto, análises e questões correspondem ao corpus e às lições partilhadas', () => {
  const p = TWO_PETER_OPENING;
  assert.equal(p.verses.length, 4);
  for (const verse of p.verses) assert.equal(corpus.find(r => r[0] === 61 && r[1] === 1 && r[2] === verse.verse)?.[3], verse.text);
  for (const word of p.words) assert.ok(corpus.find(r => r[0] === 61 && r[1] === 1 && r[2] === word.verse)?.[4].some(([form, strong, code]) => form === word.surface && strong === word.strongs && code === word.morph), word.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  for (const q of TWO_PETER_GUIDED) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek));
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/inicio')?.label, '2 Pedro 1:1–4');
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/inicio?x=1'), null);
});


test('2 Pedro 1:5–11: texto, formas e questões seguem o corpus e retornam ao trecho certo', () => {
  const p = TWO_PETER_GROWTH;
  assert.equal(p.verses.length, 7);
  for (const verse of p.verses) assert.equal(corpus.find(r => r[0] === 61 && r[1] === 1 && r[2] === verse.verse)?.[3], verse.text);
  for (const word of p.words) assert.ok(corpus.find(r => r[0] === 61 && r[1] === 1 && r[2] === word.verse)?.[4].some(([form, strong, code]) => form === word.surface && strong === word.strongs && code === word.morph), word.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(TWO_PETER_GROWTH_GUIDED.length, 7);
  for (const q of TWO_PETER_GROWTH_GUIDED) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/crescimento')?.label, '2 Pedro 1:5–11');
});


test('2 Pedro 1:12–21: corpus, análises, perguntas e lições', () => {
  const p = TWO_PETER_WITNESS;
  assert.equal(p.verses.length, 10);
  for (const verse of p.verses) assert.equal(corpus.find(r => r[0] === 61 && r[1] === 1 && r[2] === verse.verse)?.[3], verse.text);
  for (const word of p.words) assert.ok(corpus.find(r => r[0] === 61 && r[1] === 1 && r[2] === word.verse)?.[4].some(([form, strong, code]) => form === word.surface && strong === word.strongs && code === word.morph), word.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(TWO_PETER_WITNESS_GUIDED.length, 10);
  for (const q of TWO_PETER_WITNESS_GUIDED) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/testemunho')?.label, '2 Pedro 1:12–21');
});


test('2 Pedro 2:1–10: texto, formas e perguntas respeitam o capítulo, o corpus e as lições', () => {
  const p = TWO_PETER_WARNING;
  assert.equal(p.verses.length, 10);
  for (const verse of p.verses) assert.equal(corpus.find(r => r[0] === 61 && r[1] === 2 && r[2] === verse.verse)?.[3], verse.text);
  for (const word of p.words) assert.ok(corpus.find(r => r[0] === 61 && r[1] === 2 && r[2] === word.verse)?.[4].some(([form, strong, code]) => form === word.surface && strong === word.strongs && code === word.morph), word.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(TWO_PETER_WARNING_GUIDED.length, 10);
  for (const q of TWO_PETER_WARNING_GUIDED) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/advertencia')?.label, '2 Pedro 2:1–10');
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/advertencia?x=1'), null);
});


test('2 Pedro 2:11–22: texto e formas no corpus, questões e retorno', () => {
  const p = TWO_PETER_IMAGES;
  assert.equal(p.verses.length, 12);
  for (const verse of p.verses) assert.equal(corpus.find(r => r[0] === 61 && r[1] === 2 && r[2] === verse.verse)?.[3], verse.text);
  for (const word of p.words) assert.ok(corpus.find(r => r[0] === 61 && r[1] === 2 && r[2] === word.verse)?.[4].some(([form, strong, code]) => form === word.surface && strong === word.strongs && code === word.morph), word.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(TWO_PETER_IMAGES_GUIDED.length, 12);
  for (const q of TWO_PETER_IMAGES_GUIDED) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/imagens')?.label, '2 Pedro 2:11–22');
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/imagens?x=1'), null);
});


test('2 Pedro 3:1–10: texto, análises e perguntas correspondem ao capítulo e ao corpus', () => {
  const p = TWO_PETER_PROMISE;
  assert.equal(p.verses.length, 10);
  for (const verse of p.verses) assert.equal(corpus.find(r => r[0] === 61 && r[1] === 3 && r[2] === verse.verse)?.[3], verse.text);
  for (const word of p.words) assert.ok(corpus.find(r => r[0] === 61 && r[1] === 3 && r[2] === word.verse)?.[4].some(([form, strong, code]) => form === word.surface && strong === word.strongs && code === word.morph), word.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(TWO_PETER_PROMISE_GUIDED.length, 10);
  for (const q of TWO_PETER_PROMISE_GUIDED) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/promessa')?.label, '2 Pedro 3:1–10');
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/promessa?x=1'), null);
});


test('2 Pedro 3:11–18: corpus, formas, questões, lições e retorno', () => {
  const p = TWO_PETER_CLOSING;
  assert.deepEqual(p.verses.map(v => v.verse), [11,12,13,14,15,16,17,18]);
  for (const verse of p.verses) assert.equal(corpus.find(r => r[0] === 61 && r[1] === 3 && r[2] === verse.verse)?.[3], verse.text);
  for (const word of p.words) assert.ok(corpus.find(r => r[0] === 61 && r[1] === 3 && r[2] === word.verse)?.[4].some(([form, strong, code]) => form === word.surface && strong === word.strongs && code === word.morph), word.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(TWO_PETER_CLOSING_GUIDED.length, 8);
  for (const q of TWO_PETER_CLOSING_GUIDED) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/final')?.label, '2 Pedro 3:11–18');
  assert.equal(resolveLetterReturn('/academia/cartas/2pedro/final?x=1'), null);
});
