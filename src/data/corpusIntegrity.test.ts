import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INITIAL_LEXICON } from './lexiconData';
import { SBLGNT_CORPUS } from './sblgntCorpus';
import { decodeMorphCode } from '../lib/morphGntParser';
import { normalizeGreekNFC } from '../lib/greekOrthography';

test('todo token do corpus SBLGNT tem entrada léxica pelo mesmo código Strong', () => {
  const byStrong = new Map(INITIAL_LEXICON.map((e) => [e.strongs, e]));
  const byLemma = new Map(INITIAL_LEXICON.map((e) => [e.lemma, e]));

  for (const verse of SBLGNT_CORPUS) {
    assert.equal(verse.greekText, normalizeGreekNFC(verse.greekText), `${verse.id} deve estar em NFC`);
    for (const token of verse.tokens) {
      const entry = byStrong.get(token.strongs) ?? byLemma.get(token.lemma);
      assert.ok(
        entry,
        `Lema "${token.lemma}" (${token.strongs}) em ${verse.id} não tem entrada em INITIAL_LEXICON`,
      );
      if (byStrong.has(token.strongs)) {
        assert.equal(byStrong.get(token.strongs)?.strongs, token.strongs);
      }
    }
  }
});

test('INITIAL_LEXICON não contém códigos Strong duplicados nem texto NFD', () => {
  const seen = new Set<string>();
  for (const entry of INITIAL_LEXICON) {
    assert.equal(seen.has(entry.strongs), false, `Strong duplicado: ${entry.strongs}`);
    seen.add(entry.strongs);
    assert.equal(entry.lemma, entry.lemma.normalize('NFC'));
    assert.ok(entry.glossPt.length > 0);
    assert.ok(entry.definitionPt.length > 10);
    assert.ok(entry.freqNT >= 1);
  }
});

test('versículos do corpus possuem ordem canónica estrita e campos completos', () => {
  let lastKey = -1;
  for (const v of SBLGNT_CORPUS) {
    const key = v.bookOrder * 1_000_000 + v.chapter * 1_000 + v.verse;
    assert.ok(key > lastKey, `Corpus fora de ordem canónica em ${v.id}`);
    lastKey = key;
    assert.ok(v.tokens.length > 0);
    assert.ok(v.literalPt.length > 0);
    assert.ok(v.almeidaPt.length > 0);
  }
});

test('morphGntParser decodifica prefixos POS, particípios e interrogativos sem classificar como partícula', () => {
  assert.equal(decodeMorphCode('', 'N-NSN'), 'Substantivo, Nominativo, Singular, Neutro');
  assert.equal(decodeMorphCode('Verbo', 'V-IAI-3S'), 'Verbo, Imperfeito, Ativa, Indicativo, 3ª pessoa, Singular');
  assert.equal(
    decodeMorphCode('', 'V-AAPNSM'),
    'Verbo, Aoristo, Ativa, Particípio, Nominativo, Singular, Masculino',
  );
  assert.equal(
    decodeMorphCode('', 'V-PPP-GPF'),
    'Verbo, Presente, Passiva, Particípio, Genitivo, Plural, Feminino',
  );
  assert.equal(decodeMorphCode('', 'RI-ASN'), 'Pronome Interrogativo, Acusativo, Singular, Neutro');
  assert.equal(decodeMorphCode('', 'P'), 'Preposição');
  assert.equal(decodeMorphCode('', 'C'), 'Conjunção');
});
