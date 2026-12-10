import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitVoiceText } from './voiceB1Text';

test('divisão de texto livre não perde palavras nem separa marcas gregas', () => {
  const words = ['Ἐν', 'ἀρχῇ', 'ἦν', 'ὁ', 'λόγος', 'καὶ', 'ὁ', 'λόγος', 'ἦν', 'πρὸς', 'τὸν', 'θεόν'];
  const text = Array(20).fill(words.join(' ')).join(' ');
  const chunks = splitVoiceText(text, 80);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((part) => part.length <= 80));
  assert.deepEqual(chunks.join(' ').split(/\s+/), text.split(/\s+/));
  const combining = ('α\u0314').repeat(100);
  const pieces = splitVoiceText(combining, 40);
  assert.equal(pieces.join(''), combining);
  assert.ok(pieces.every((part) => !/^\p{M}/u.test(part)));
  assert.deepEqual(splitVoiceText('  '), []);
});
