import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import { FIRST_PETER_OPENING, FIRST_PETER_FAITH, FIRST_PETER_HOLINESS, FIRST_PETER_LOVE, FIRST_PETER_STONES, FIRST_PETER_FREEDOM, FIRST_PETER_SUFFERING, FIRST_PETER_HOUSEHOLD, FIRST_PETER_PEACE, FIRST_PETER_BAPTISM, FIRST_PETER_GIFTS, FIRST_PETER_TRIAL, FIRST_PETER_SHEPHERDS, FIRST_PETER_ENDING } from '../data/letters/firstPeter';
import { FIRST_PETER_GUIDED, FIRST_PETER_FAITH_GUIDED, FIRST_PETER_HOLINESS_GUIDED, FIRST_PETER_LOVE_GUIDED, FIRST_PETER_STONES_GUIDED, FIRST_PETER_FREEDOM_GUIDED, FIRST_PETER_SUFFERING_GUIDED, FIRST_PETER_HOUSEHOLD_GUIDED, FIRST_PETER_PEACE_GUIDED, FIRST_PETER_BAPTISM_GUIDED, FIRST_PETER_GIFTS_GUIDED, FIRST_PETER_TRIAL_GUIDED, FIRST_PETER_SHEPHERDS_GUIDED, FIRST_PETER_ENDING_GUIDED } from '../data/letters/firstPeterGuided';
import { getAcademyLessonById } from '../data/academy';
import type { CompactVerse } from './declension';
import { resolveLetterReturn } from './letterRoutes';

test('1 Pedro 1:1–5: texto, formas, questões e retorno seguem o corpus', () => {
  const corpus = corpusJson as unknown as CompactVerse[];
  const p = FIRST_PETER_OPENING;
  assert.deepEqual(p.verses.map(v => v.verse), [1, 2, 3, 4, 5]);
  for (const verse of p.verses) assert.equal(corpus.find(r => r[0] === 60 && r[1] === 1 && r[2] === verse.verse)?.[3], verse.text);
  for (const word of p.words) assert.ok(corpus.find(r => r[0] === 60 && r[1] === 1 && r[2] === word.verse)?.[4].some(([form, strong, code]) => form === word.surface && strong === word.strongs && code === word.morph), word.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(FIRST_PETER_GUIDED.length, 5);
  for (const q of FIRST_PETER_GUIDED) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/1pedro/inicio')?.label, '1 Pedro 1:1–5');
  assert.equal(resolveLetterReturn('/academia/cartas/1pedro/inicio?x=1'), null);
});


test('1 Pedro 1:6–12: texto, formas, questões, lições e retorno seguem o corpus', () => {
  const corpus = corpusJson as unknown as CompactVerse[];
  const p = FIRST_PETER_FAITH;
  assert.deepEqual(p.verses.map(v => v.verse), [6, 7, 8, 9, 10, 11, 12]);
  for (const verse of p.verses) assert.equal(corpus.find(r => r[0] === 60 && r[1] === 1 && r[2] === verse.verse)?.[3], verse.text);
  for (const word of p.words) assert.ok(corpus.find(r => r[0] === 60 && r[1] === 1 && r[2] === word.verse)?.[4].some(([form, strong, code]) => form === word.surface && strong === word.strongs && code === word.morph), word.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(FIRST_PETER_FAITH_GUIDED.length, 7);
  for (const q of FIRST_PETER_FAITH_GUIDED) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/1pedro/fe')?.label, '1 Pedro 1:6–12');
  assert.equal(resolveLetterReturn('/academia/cartas/1pedro/fe?x=1'), null);
});


test('1 Pedro 1:13–21: texto, formas, questões, lições e retorno seguem o corpus', () => {
  const corpus = corpusJson as unknown as CompactVerse[];
  const p = FIRST_PETER_HOLINESS;
  assert.deepEqual(p.verses.map(v => v.verse), [13, 14, 15, 16, 17, 18, 19, 20, 21]);
  for (const verse of p.verses) assert.equal(corpus.find(r => r[0] === 60 && r[1] === 1 && r[2] === verse.verse)?.[3], verse.text);
  for (const word of p.words) assert.ok(corpus.find(r => r[0] === 60 && r[1] === 1 && r[2] === word.verse)?.[4].some(([form, strong, code]) => form === word.surface && strong === word.strongs && code === word.morph), word.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(FIRST_PETER_HOLINESS_GUIDED.length, 9);
  for (const q of FIRST_PETER_HOLINESS_GUIDED) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/1pedro/santidade')?.label, '1 Pedro 1:13–21');
  assert.equal(resolveLetterReturn('/academia/cartas/1pedro/santidade?x=1'), null);
});


for (const [p, qs, chapter, start, end, path, label] of [
  [FIRST_PETER_LOVE, FIRST_PETER_LOVE_GUIDED, 1, 22, 25, '/academia/cartas/1pedro/amor', '1 Pedro 1:22–25'],
  [FIRST_PETER_STONES, FIRST_PETER_STONES_GUIDED, 2, 1, 10, '/academia/cartas/1pedro/pedras', '1 Pedro 2:1–10'],
  [FIRST_PETER_FREEDOM, FIRST_PETER_FREEDOM_GUIDED, 2, 11, 17, '/academia/cartas/1pedro/liberdade', '1 Pedro 2:11–17'],
  [FIRST_PETER_SUFFERING, FIRST_PETER_SUFFERING_GUIDED, 2, 18, 25, '/academia/cartas/1pedro/sofrimento', '1 Pedro 2:18–25'],
] as const) test(`${label}: corpus, formas, questões, lições e rota`, () => {
  const corpus = corpusJson as unknown as CompactVerse[];
  assert.deepEqual(p.verses.map(v => v.verse), Array.from({ length: end - start + 1 }, (_, i) => start + i));
  for (const v of p.verses) assert.equal(corpus.find(r => r[0] === 60 && r[1] === chapter && r[2] === v.verse)?.[3], v.text);
  for (const w of p.words) assert.ok(corpus.find(r => r[0] === 60 && r[1] === chapter && r[2] === w.verse)?.[4].some(([form, strong, code]) => form === w.surface && strong === w.strongs && code === w.morph), w.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(qs.length, end - start + 1);
  for (const q of qs) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn(path)?.label, label);
  assert.equal(resolveLetterReturn(`${path}?x=1`), null);
});


for (const [p, qs, chapter, start, end, path, label] of [
  [FIRST_PETER_HOUSEHOLD, FIRST_PETER_HOUSEHOLD_GUIDED, 3, 1, 7, '/academia/cartas/1pedro/familia', '1 Pedro 3:1–7'],
  [FIRST_PETER_PEACE, FIRST_PETER_PEACE_GUIDED, 3, 8, 17, '/academia/cartas/1pedro/paz', '1 Pedro 3:8–17'],
  [FIRST_PETER_BAPTISM, FIRST_PETER_BAPTISM_GUIDED, 3, 18, 22, '/academia/cartas/1pedro/batismo', '1 Pedro 3:18–22'],
  [FIRST_PETER_GIFTS, FIRST_PETER_GIFTS_GUIDED, 4, 1, 11, '/academia/cartas/1pedro/servico', '1 Pedro 4:1–11'],
  [FIRST_PETER_TRIAL, FIRST_PETER_TRIAL_GUIDED, 4, 12, 19, '/academia/cartas/1pedro/provas', '1 Pedro 4:12–19'],
] as const) test(`${label}: corpus, formas, questões, lições e rota`, () => {
  const corpus = corpusJson as unknown as CompactVerse[];
  assert.deepEqual(p.verses.map(v => v.verse), Array.from({ length: end - start + 1 }, (_, i) => start + i));
  for (const v of p.verses) assert.equal(corpus.find(r => r[0] === 60 && r[1] === chapter && r[2] === v.verse)?.[3], v.text);
  for (const w of p.words) assert.ok(corpus.find(r => r[0] === 60 && r[1] === chapter && r[2] === w.verse)?.[4].some(([form, strong, code]) => form === w.surface && strong === w.strongs && code === w.morph), w.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(qs.length, 5);
  for (const q of qs) {
    assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  assert.equal(resolveLetterReturn(path)?.label, label);
  assert.equal(resolveLetterReturn(`${path}?x=1`), null);
});

for (const [p, qs, start, path, label] of [
  [FIRST_PETER_SHEPHERDS, FIRST_PETER_SHEPHERDS_GUIDED, 1, '/academia/cartas/1pedro/pastoreio', '1 Pedro 5:1–7'],
  [FIRST_PETER_ENDING, FIRST_PETER_ENDING_GUIDED, 8, '/academia/cartas/1pedro/final', '1 Pedro 5:8–14'],
] as const) test(`${label}: texto e formas do corpus, questões, lições e retorno`, () => {
  const corpus = corpusJson as unknown as CompactVerse[];
  assert.deepEqual(p.verses.map(v => v.verse), Array.from({ length: 7 }, (_, i) => start + i));
  for (const v of p.verses) assert.equal(corpus.find(r => r[0] === 60 && r[1] === 5 && r[2] === v.verse)?.[3], v.text);
  for (const w of p.words) assert.ok(corpus.find(r => r[0] === 60 && r[1] === 5 && r[2] === w.verse)?.[4].some(([form, strong, code]) => form === w.surface && strong === w.strongs && code === w.morph), w.surface);
  for (const ref of p.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  assert.equal(qs.length, 5);
  for (const q of qs) { assert.ok(p.verses.find(v => v.verseId === q.verseId)?.text.includes(q.greek), q.id); assert.ok(q.correct >= 0 && q.correct < q.options.length); assert.equal(new Set(q.options).size, q.options.length); }
  assert.equal(resolveLetterReturn(path)?.label, label); assert.equal(resolveLetterReturn(`${path}?x=1`), null);
});
