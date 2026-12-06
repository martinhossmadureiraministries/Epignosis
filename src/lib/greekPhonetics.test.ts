import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectAccentType,
  getAcceptedTransliterations,
  hasRoughBreathing,
  hasSmoothBreathing,
  stripGreekDiacritics,
  transliterateGreek,
} from './greekPhonetics';

test('stripGreekDiacritics strips breathings and accents cleanly', () => {
  assert.equal(stripGreekDiacritics('ἀρχῇ'), 'αρχη');
  assert.equal(stripGreekDiacritics('λόγος'), 'λογος');
  assert.equal(stripGreekDiacritics('Ἁγία'), 'αγια');
});

test('breathing and accent detectors classify polytonic marks', () => {
  assert.equal(hasRoughBreathing('ὑπέρ'), true);
  assert.equal(hasSmoothBreathing('ἀγάπη'), true);
  assert.equal(detectAccentType('λόγος'), 'agudo');
  assert.equal(detectAccentType('καὶ'), 'grave');
  assert.equal(detectAccentType('πνεῦμα'), 'circunflexo');
});

test('transliterateGreek handles Erasmian vs Koine and gamma nasals', () => {
  assert.equal(transliterateGreek('λόγος', 'erasmian'), 'logos');
  assert.equal(transliterateGreek('ἄγγελος', 'erasmian'), 'angelos');
  assert.equal(transliterateGreek('ὑπέρ', 'erasmian'), 'hyper');
  assert.equal(transliterateGreek('ἀγάπη', 'koine'), 'agapi');
  assert.equal(transliterateGreek('εὐαγγέλιον', 'koine'), 'evangelion');
});

test('getAcceptedTransliterations includes common academic variants', () => {
  const accepted = getAcceptedTransliterations('πνεῦμα');
  assert.ok(accepted.includes('pneuma'));
  assert.ok(accepted.includes('pnevma'));
});
