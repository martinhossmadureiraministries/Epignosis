import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeMorphCode, parseImportedVersesJson } from './morphGntParser';

test('decodeMorphCode translates MorphGNT tags to Portuguese grammatical labels', () => {
  assert.equal(decodeMorphCode('N', 'DSM'), 'Substantivo, Dativo, Singular, Masculino');
  assert.equal(decodeMorphCode('V', 'AAI1S'), 'Verbo, Aoristo, Ativa, Indicativo, 1ª pessoa, Singular');
  assert.equal(decodeMorphCode('RA', 'NSF'), 'Artigo Definido, Nominativo, Singular, Feminino');
});

test('parseImportedVersesJson validates and normalizes custom SBLGNT JSON', () => {
  const sample = JSON.stringify([
    {
      id: '1JN.4.8',
      book: '1 João',
      chapter: 4,
      verse: 8,
      refLabel: '1 João 4:8',
      greekText: 'ὁ θεὸς ἀγάπη ἐστίν.',
      literalPt: 'O Deus amor é.',
      almeidaPt: 'Deus é amor.',
      tokens: [
        {
          surface: 'ὁ',
          lemma: 'ὁ',
          morphCode: 'NSM',
          pos: 'RA',
          strongs: 'G3588',
          freqNT: 19870,
          glossPt: 'o',
          lexiconDef: 'Artigo definido masculino nominativo singular',
        },
      ],
    },
  ]);

  const parsed = parseImportedVersesJson(sample);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].tokens[0].parsingLabel, 'Artigo Definido, Nominativo, Singular, Masculino');
});
