import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DECLENSION_MODELS, CASE_ORDER, normalizeLookup, type CompactVerse } from './declension';
import { DECLENSION_DIAGNOSTICS, NOUN_FAMILIES, identifyNounClue } from './nounDeclensionGuide';

const corpus = JSON.parse(readFileSync('src/data/generated/ntCompactCorpus.json', 'utf8')) as CompactVerse[];

test('pistas distinguem famílias ensinadas e recusam dados insuficientes', () => {
  const examples = [
    ['λόγος', 'λόγου', '2.ª'], ['ὄρος', 'ὄρους', '3.ª'], ['προφήτης', 'προφήτου', '1.ª'],
    ['δόξα', 'δόξης', '1.ª'], ['ἀλήθεια', 'ἀληθείας', '1.ª'], ['σῶμα', 'σώματος', '3.ª'],
    ['πόλις', 'πόλεως', '3.ª'], ['βασιλεύς', 'βασιλέως', '3.ª'], ['γυνή', 'γυναικός', '3.ª'], ['πατήρ', 'πατρός', '3.ª'],
  ] as const;
  for (const [n, g, answer] of examples) {
    assert.deepEqual(identifyNounClue(n, g).candidates, [answer], `${n} ${g}`);
    assert.deepEqual(identifyNounClue(n.toUpperCase(), g.toUpperCase()).candidates, [answer]);
  }
  for (const [n, g] of [['', 'λόγου'], ['Ἀβραάμ', 'Ἀβραάμ'], ['word', 'word'], ['ὁ λόγος', 'τοῦ λόγου']]) assert.deepEqual(identifyNounClue(n!, g!).candidates, []);
});

test('modelos das famílias são ligados ao mapa e têm pelo menos quatro células confirmadas em ocorrências nominais', () => {
  for (const family of NOUN_FAMILIES) assert.ok(DECLENSION_MODELS.some((m) => m.id === family.modelId), family.title);
  for (const model of DECLENSION_MODELS) {
    const id = Number(model.strongs.slice(1));
    let supported = 0;
    for (const c of CASE_ORDER) for (const [name, code] of [['singular', 'S'], ['plural', 'P']] as const) {
      const answers = model.cells[c][name].map(normalizeLookup);
      if (corpus.some((v) => v[4].some(([surface, strong, morph]) => strong === id && morph.startsWith(`N-${c}${code}`) && answers.includes(normalizeLookup(surface))))) supported++;
    }
    assert.ok(supported >= 4, `${model.id}: ${supported} células com ocorrências. As restantes são paradigmas, não atestados.`);
  }
});

test('exemplos de identificação são apoiados por nominativos e genitivos exatos do corpus', () => {
  for (const q of DECLENSION_DIAGNOSTICS) {
    assert.equal(q.evidence.length, 2);
    assert.ok(q.evidence[0]!.morph.startsWith('N-NS'));
    assert.ok(q.evidence[1]!.morph.startsWith('N-GS'));
    assert.equal(q.evidence[0]!.strong, q.evidence[1]!.strong);
    for (const evidence of q.evidence) {
      const row = corpus.find((v) => v[0] === evidence.book && v[1] === evidence.chapter && v[2] === evidence.verse);
      assert.ok(row?.[4].some(([surface, strong, morph]) => surface === evidence.surface && strong === evidence.strong && morph === evidence.morph), `${q.id} ${evidence.book}:${evidence.chapter}:${evidence.verse}`);
    }
    assert.deepEqual(identifyNounClue(q.evidence[0]!.surface, q.evidence[1]!.surface).candidates, [q.correct]);
  }
});
