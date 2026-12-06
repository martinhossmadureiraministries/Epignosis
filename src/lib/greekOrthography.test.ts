import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applyPolytonicMarks,
  compareGreekAnswer,
  normalizeFinalSigma,
  readPolytonicMarks,
} from './greekOrthography';
import { matchTransliteration } from './greekGamesLogic';
import { getSrsKey, normalizeStrongsCode } from './sm2';

test('modo politónico estrito exige espíritos, acentos e iota subscrito, mas aceita NFC vs NFD', () => {
  assert.equal(compareGreekAnswer('λόγος', 'λογος', 'polytonic'), false);
  assert.equal(compareGreekAnswer('λόγος', 'λογος', 'base'), true);
  assert.equal(compareGreekAnswer('ἀρχῇ', 'αρχη', 'polytonic'), false);
  assert.equal(compareGreekAnswer('ἀρχῇ', 'ἀρχῇ'.normalize('NFD'), 'polytonic'), true);
  assert.equal(compareGreekAnswer('θεός', '', 'polytonic'), false);
  // σ digitado no fim da palavra é corrigido para ς
  assert.equal(compareGreekAnswer('λόγος', 'λόγοσ', 'polytonic'), true);
  // ς no meio da palavra é corrigido para σ
  assert.equal(compareGreekAnswer('κόσμος', 'κόςμος', 'polytonic'), true);
});

test('normalizeFinalSigma respeita fronteiras de palavra e pontuação', () => {
  assert.equal(normalizeFinalSigma('κόσμοσ, καὶ θεόσ.'), 'κόσμος, καὶ θεός.');
  assert.equal(normalizeFinalSigma('πίςτις'), 'πίστις');
});

test('composição politónica produz ᾧ (rough + circunflexo + iota subscrito) em NFC', () => {
  const composed = applyPolytonicMarks('ω', { breathing: 'rough', accent: 'circumflex', iotaSubscript: true });
  assert.equal(composed, 'ᾧ');
  assert.equal(composed, composed.normalize('NFC'));
  assert.deepEqual(readPolytonicMarks(composed), {
    breathing: 'rough',
    accent: 'circumflex',
    iotaSubscript: true,
    diaeresis: false,
  });
  const smoothAcute = applyPolytonicMarks('α', { breathing: 'smooth', accent: 'acute' });
  assert.equal(smoothAcute, 'ἄ');
});

test('transliteração aceita input acentuado do teclado latino (lógos -> logos)', () => {
  assert.equal(matchTransliteration('λόγος', 'lógos'), true);
  assert.equal(matchTransliteration('λόγος', 'LOGOS'), true);
  assert.equal(matchTransliteration('ἄγγελος', 'ángelos'), true);
  assert.equal(matchTransliteration('λόγος', '   '), false);
});

test('chave canónica Strong unifica homógrafos e fallback de lema desconhecido é determinístico', () => {
  assert.equal(getSrsKey('G3588', 'ὁ'), getSrsKey('G3588', 'ὁ, ἡ, τό'));
  assert.equal(getSrsKey(undefined, 'λόγος'), 'G3056');
  assert.equal(getSrsKey('G0000', 'foo'), getSrsKey('', 'foo'));
  assert.notEqual(getSrsKey('G0000', 'foo'), getSrsKey('G0000', 'bar'));
  assert.equal(normalizeStrongsCode('H123'), 'G123');
  assert.equal(normalizeStrongsCode('g0042'), 'G42');
});
