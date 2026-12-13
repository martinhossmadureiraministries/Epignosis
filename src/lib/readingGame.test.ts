import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import type { CompactVerse } from './declension';
import { makeReadingGame, readingHint, READING_QUESTIONS } from './readingGame';
import { resolveLetterReturn } from './letterRoutes';

test('desafio de leitura reutiliza citações reais e liga a trechos conhecidos', () => {
  const corpus = corpusJson as unknown as CompactVerse[];
  assert.equal(READING_QUESTIONS.length, 231);
  assert.equal(new Set(READING_QUESTIONS.map(q => q.id)).size, 231);
  assert.equal(READING_QUESTIONS.filter(q => q.source === '1joao').length, 36);
  assert.equal(READING_QUESTIONS.filter(q => q.source === '2pedro').length, 61);
  assert.equal(READING_QUESTIONS.filter(q => q.source === '1pedro').length, 85);
  for (const q of READING_QUESTIONS) {
    const [book, ch, v] = q.verseId.split('.');
    const row = corpus.find(r => r[0] === (book === 'JUD' ? 65 : book === 'PHM' ? 57 : book === '3JN' ? 64 : book === '2JN' ? 63 : book === '1JN' ? 62 : book === '1PE' ? 60 : 61) && r[1] === Number(ch) && r[2] === Number(v));
    assert.ok(row?.[3].includes(q.greek), q.id);
    assert.ok(resolveLetterReturn(q.passagePath), q.id);
    if (q.source === '2joao') assert.equal(q.passagePath, Number(v) === 1 ? '/academia/cartas/2joao' : `/academia/cartas/2joao/${Number(v) <= 3 ? 'saudacao' : Number(v) <= 6 ? 'verdade' : Number(v) <= 9 ? 'advertencia' : 'despedida'}`);
    if (q.source === '1pedro') assert.equal(q.passagePath, Number(ch) === 1 ? (Number(v) <= 5 ? '/academia/cartas/1pedro/inicio' : Number(v) <= 12 ? '/academia/cartas/1pedro/fe' : Number(v) <= 21 ? '/academia/cartas/1pedro/santidade' : '/academia/cartas/1pedro/amor') : Number(ch) === 2 ? (Number(v) <= 10 ? '/academia/cartas/1pedro/pedras' : Number(v) <= 17 ? '/academia/cartas/1pedro/liberdade' : '/academia/cartas/1pedro/sofrimento') : Number(ch) === 3 ? (Number(v) <= 7 ? '/academia/cartas/1pedro/familia' : Number(v) <= 17 ? '/academia/cartas/1pedro/paz' : '/academia/cartas/1pedro/batismo') : Number(ch) === 4 ? (Number(v) <= 11 ? '/academia/cartas/1pedro/servico' : '/academia/cartas/1pedro/provas') : (Number(v) <= 7 ? '/academia/cartas/1pedro/pastoreio' : '/academia/cartas/1pedro/final'));
    if (q.source === '2pedro') assert.equal(q.passagePath, Number(ch) === 3 ? (Number(v) <= 10 ? '/academia/cartas/2pedro/promessa' : '/academia/cartas/2pedro/final') : Number(ch) === 2 ? (Number(v) <= 10 ? '/academia/cartas/2pedro/advertencia' : '/academia/cartas/2pedro/imagens') : Number(v) <= 4 ? '/academia/cartas/2pedro/inicio' : Number(v) <= 11 ? '/academia/cartas/2pedro/crescimento' : '/academia/cartas/2pedro/testemunho', q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length, q.id);
    assert.equal(new Set(q.options).size, q.options.length);
  }
});

test('sessões de leitura variam sem repetir e respeitam a carta selecionada', () => {
  assert.deepEqual(makeReadingGame('todas', 9), makeReadingGame('todas', 9));
  assert.notDeepEqual(makeReadingGame('todas', 9), makeReadingGame('todas', 10));
  for (const source of ['judas', 'filemom', '3joao', '2pedro', '1pedro', '2joao', '1joao'] as const) {
    const round = makeReadingGame(source, 42);
    assert.equal(round.length, source === 'judas' || source === '2pedro' ? 8 : source === '1pedro' || source === '2joao' || source === '1joao' ? 8 : 6);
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
