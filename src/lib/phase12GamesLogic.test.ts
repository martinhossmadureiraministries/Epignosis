import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DICTATION_ROUNDS, PARADIGM_ROUNDS, VERBAL_SURGERY_ROUNDS } from '../data/phase12GamesData';
import { getParadigmAnswer, nextStreak, roundPoints, sameGreekForm, uniqueOptions } from './phase12GamesLogic';

test('a2 Ouvido do Escriba: 12 rondas únicas com 4 opções distintas e contexto real', () => {
  assert.equal(DICTATION_ROUNDS.length, 12);
  for (const r of DICTATION_ROUNDS) {
    assert.match(r.strongs, /^G\d+$/);
    assert.ok(r.before.includes('____'), `${r.id} sem lacuna`);
    const opts = uniqueOptions(r.correct, r.distractors);
    assert.equal(opts.length, 4, `${r.id} deve ter 4 opções distintas`);
    for (const w of [r.correct, ...r.distractors]) {
      assert.equal(w.normalize('NFC'), w, `${r.id} fora de NFC: ${w}`);
    }
  }
});

test('b1 Cirurgia Verbal: 12 operações com 4 formas distintas em NFC', () => {
  assert.equal(VERBAL_SURGERY_ROUNDS.length, 12);
  for (const r of VERBAL_SURGERY_ROUNDS) {
    const opts = uniqueOptions(r.correct, r.distractors);
    assert.equal(opts.length, 4, `${r.id} deve ter 4 opções distintas`);
    assert.ok(r.scalpelNote.length > 30);
  }
});

test('b3 Arquiteto de Paradigmas: alvo coincide com a célula da tabela e cobre as 3 declinações', () => {
  const decls = new Set(PARADIGM_ROUNDS.map((r) => r.declension));
  assert.deepEqual([...decls].sort(), ['1ª Declinação', '2ª Declinação', '3ª Declinação']);
  for (const r of PARADIGM_ROUNDS) {
    const ans = getParadigmAnswer(r);
    assert.ok(ans.length > 0);
    const opts = uniqueOptions(ans, r.distractors);
    assert.ok(opts.length >= 3, `${r.id} opções insuficientes`);
    assert.ok(opts.every((o) => o === o.normalize('NFC')), `${r.id} fora de NFC`);
  }
});

test('pontuação de sequência e normalização de sigma final', () => {
  assert.equal(roundPoints(false, 5), 0);
  assert.equal(roundPoints(true, 0), 30);
  assert.equal(roundPoints(true, 2), 40);
  assert.equal(roundPoints(true, 10), 50); // cap +20
  assert.equal(nextStreak(true, 3), 4);
  assert.equal(nextStreak(false, 3), 0);
  assert.equal(sameGreekForm('λόγος', 'λογοσ'), false);
  assert.equal(sameGreekForm('λόγους', 'λόγουσ'), true);
});
