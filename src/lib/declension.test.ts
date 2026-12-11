import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CASE_ORDER, DECLENSION_MODELS, collectAttestedForms, findLemmaMatches, gradeDeclension, normalizeLookup, parseNominalMorph, type CompactVerse, type LexiconIndex } from './declension';

const corpus = JSON.parse(readFileSync('src/data/generated/ntCompactCorpus.json', 'utf8')) as CompactVerse[];
const lexicon = JSON.parse(readFileSync('src/data/generated/strongsIndex.json', 'utf8')) as LexiconIndex;

test('modelos de declinação têm dez células, formas em NFC e alternância móvel explícita', () => {
  assert.equal(DECLENSION_MODELS.length, 13);
  for (const model of DECLENSION_MODELS) for (const c of CASE_ORDER) for (const n of ['singular', 'plural'] as const) {
    assert.ok(model.cells[c][n].length >= 1, `${model.id} ${c} ${n}`);
    for (const form of model.cells[c][n]) assert.equal(form.normalize('NFC'), form);
  }
  assert.deepEqual(DECLENSION_MODELS.find((m) => m.id === 'soma')!.cells.D.plural, ['σώμασι', 'σώμασιν']);
  assert.deepEqual(DECLENSION_MODELS.find((m) => m.id === 'pater')!.cells.V.singular, ['πάτερ']);
});

test('avaliação preserva acentos, espíritos e iota subscrito e aceita variantes explicitadas', () => {
  assert.equal(gradeDeclension('', ['λόγῳ']), 'empty');
  assert.equal(gradeDeclension('ΛΌΓῼ', ['λόγῳ']), 'exact');
  assert.equal(gradeDeclension('λογω', ['λόγῳ']), 'diacritics');
  assert.equal(gradeDeclension('λόγοι', ['λόγῳ']), 'wrong');
  assert.equal(gradeDeclension('σώμασιν', ['σώμασι', 'σώμασιν']), 'exact');
  assert.equal(gradeDeclension('σωμασιν', ['σώμασι', 'σώμασιν']), 'diacritics');
  assert.equal(normalizeLookup('ΛΌΓΟΣ'), normalizeLookup('λόγος'));
});

test('análise identifica nomes, pronomes sem género, comparativos e particípios, não verbos finitos', () => {
  assert.deepEqual(parseNominalMorph('N-GSM'), { grammaticalCase: 'G', number: 'S', gender: 'M' });
  assert.deepEqual(parseNominalMorph('RP-GS'), { grammaticalCase: 'G', number: 'S', gender: null });
  assert.deepEqual(parseNominalMorph('A-ASNC'), { grammaticalCase: 'A', number: 'S', gender: 'N' });
  assert.deepEqual(parseNominalMorph('V-PAP-NSM'), { grammaticalCase: 'N', number: 'S', gender: 'M' });
  assert.equal(parseNominalMorph('V-AAI-3S'), null);
});

test('pesquisa por Strong, lema e forma atestada mantém análises e referência, sem inventar células', () => {
  assert.deepEqual(findLemmaMatches('g3056', corpus, lexicon), ['G3056']);
  assert.ok(findLemmaMatches('λογου', corpus, lexicon).includes('G3056'));
  assert.ok(findLemmaMatches('ἀνθρώπων', corpus, lexicon).includes('G444'));
  assert.deepEqual(findLemmaMatches('G99999999', corpus, lexicon), []);
  assert.deepEqual(findLemmaMatches('palavra que não existe', corpus, lexicon), []);
  const forms = collectAttestedForms('G3056', corpus);
  const gen = forms.find((f) => f.surface === 'λόγου' && f.morphCode === 'N-GSM');
  assert.ok(gen && gen.count > 0 && gen.source.bookOrder >= 40 && gen.source.chapter > 0);
  assert.ok(corpus.some((v) => v[0] === gen!.source.bookOrder && v[1] === gen!.source.chapter && v[2] === gen!.source.verse && v[4].some(([surface, s, code]) => surface === gen!.surface && s === 3056 && code === gen!.morphCode)));
  assert.ok(collectAttestedForms('G1473', corpus).some((f) => f.gender === null && f.morphCode === 'RP-GS'));
  assert.ok(collectAttestedForms('G25', corpus).some((f) => f.morphCode.startsWith('V-') && f.morphCode.includes('P-')));
  assert.deepEqual(collectAttestedForms('G99999999', corpus), []);
});

test('agregação não funde género, grau ou tempo e voz; ausência é apenas ausência na amostra', () => {
  const sample: CompactVerse[] = [
    [40, 1, 1, '', [['καλόν', 123, 'A-ASN'], ['καλόν', 123, 'A-NSN'], ['καλόν', 123, 'A-ASNC'], ['καλόν', 123, 'A-ASNC'], ['γράφων', 123, 'V-PAP-NSM'], ['γράφων', 123, 'V-AAP-NSM'], ['γράφειν', 123, 'V-PAN']], 0],
  ];
  const forms = collectAttestedForms('G123', sample);
  assert.equal(forms.length, 5);
  assert.equal(forms.find((form) => form.morphCode === 'A-ASNC')?.count, 2);
  assert.ok(forms.some((form) => form.morphCode === 'V-PAP-NSM'));
  assert.ok(forms.some((form) => form.morphCode === 'V-AAP-NSM'));
  assert.ok(!forms.some((form) => form.grammaticalCase === 'G'));
});
