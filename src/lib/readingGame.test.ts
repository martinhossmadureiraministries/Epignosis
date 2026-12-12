import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import type { CompactVerse } from './declension';
import { makeReadingGame, readingHint, READING_QUESTIONS } from './readingGame';
import { resolveLetterReturn } from './letterRoutes';

test('desafio de leitura reutiliza citações reais e liga a trechos conhecidos', () => {
  const corpus = corpusJson as unknown as CompactVerse[];
  assert.equal(READING_QUESTIONS.length, 57);
  assert.equal(new Set(READING_QUESTIONS.map(q => q.id)).size, 57);
  assert.equal(READING_QUESTIONS.filter(q => q.source === '2pedro').length, 21);
  for (const q of READING_QUESTIONS) {
    const [book, ch, v] = q.verseId.split('.');
    const row = corpus.find(r => r[0] === (book === 'JUD' ? 65 : book === 'PHM' ? 57 : book === '3JN' ? 64 : 61) && r[1] === Number(ch) && r[2] === Number(v));
    assert.ok(row?.[3].includes(q.greek), q.id);
    assert.ok(resolveLetterReturn(q.passagePath), q.id);
    if (q.source === '2pedro') assert.equal(q.passagePath, Number(v) <= 4 ? '/academia/cartas/2pedro/inicio' : Number(v) <= 11 ? '/academia/cartas/2pedro/crescimento' : '/academia/cartas/2pedro/testemunho', q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length, q.id);
    assert.equal(new Set(q.options).size, q.options.length);
  }
});

test('sessões de leitura variam sem repetir e respeitam a carta selecionada', () => {
  assert.deepEqual(makeReadingGame('todas', 9), makeReadingGame('todas', 9));
  assert.notDeepEqual(makeReadingGame('todas', 9), makeReadingGame('todas', 10));
  for (const source of ['judas', 'filemom', '3joao', '2pedro'] as const) {
    const round = makeReadingGame(source, 42);
    assert.equal(round.length, source === 'judas' || source === '2pedro' ? 8 : 6);
    assert.equal(new Set(round.map(q => q.id)).size, round.length);
    assert.ok(round.every(q => q.source === source));
  }
});


test('níveis mantêm seleção única e respeitam a dimensão do banco', () => {
  assert.equal(makeReadingGame('todas', 11, 4).length, 4);
  assert.equal(makeReadingGame('todas', 11, 12).length, 12);
  assert.equal(makeReadingGame('filemom', 11, 12).length, 6);
});


test('pistas focam estratégia sem revelar a solução', () => {
  assert.match(readingHint('Qual é o agente?'), /agente/);
  assert.match(readingHint('Que forma é o infinitivo?'), /não finitas/);
  assert.match(readingHint('Qual o modo?'), /modo/);
});
