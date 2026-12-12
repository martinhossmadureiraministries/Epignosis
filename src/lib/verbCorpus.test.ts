import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import lexiconJson from '../data/generated/strongsIndex.json';
import type { CompactVerse } from './declension';
import { collectCorpusVerbForms, corpusVerbGroups, corpusVerbDirectory, filterCorpusVerbDirectory, findCorpusVerbs, isFiniteVerbGroup, parseCorpusVerbCode, presentPersons, verbGroupLabel, type VerbLexiconIndex } from './verbCorpus';
const corpus = corpusJson as unknown as CompactVerse[];
const lexicon = lexiconJson as VerbLexiconIndex;

test('pesquisa exata aceita Strong, lema, transliteração e formas sem juntar substantivos', () => {
  assert.deepEqual(findCorpusVerbs('G1510', corpus, lexicon), ['G1510']);
  assert.deepEqual(findCorpusVerbs('1510', corpus, lexicon), ['G1510']);
  assert.ok(findCorpusVerbs('αγαπαω', corpus, lexicon).includes('G25'));
  assert.ok(findCorpusVerbs('lambano', corpus, lexicon).includes('G2983'));
  assert.ok(findCorpusVerbs('ἔλαβον', corpus, lexicon).includes('G2983'));
  assert.deepEqual(findCorpusVerbs('G3056', corpus, lexicon), []);
  assert.deepEqual(findCorpusVerbs('', corpus, lexicon), []);
  assert.deepEqual(findCorpusVerbs('G999999', corpus, lexicon), []);
});

test('todas as etiquetas verbais do corpus são classificadas sem adivinhar funções', () => {
  const verbs = new Set<number>(); let count = 0;
  for (const row of corpus) for (const [, strong, code] of row[4]) {
    if (!code.startsWith('V-')) continue;
    count++; verbs.add(strong);
    assert.ok(parseCorpusVerbCode(code), code);
    assert.ok(lexicon[`G${strong}`], `G${strong}`);
  }
  assert.equal(count, 28056);
  assert.equal(verbs.size, 1815);
  assert.deepEqual(parseCorpusVerbCode('V-AAI-3P'), { group: 'AAI', person: '3P' });
  assert.deepEqual(parseCorpusVerbCode('V-AAP-NSM'), { group: 'AAP', person: null });
  assert.deepEqual(parseCorpusVerbCode('V-AAN'), { group: 'AAN', person: null });
  assert.equal(parseCorpusVerbCode('V-AAP-1S'), null);
  assert.equal(parseCorpusVerbCode('V-AAI'), null);
});

test('contagens, referência e ambiguidade preservam o par forma e análise do texto', () => {
  const forms = collectCorpusVerbForms('G2983', corpus);
  const same = forms.filter((item) => item.surface === 'ἔλαβον');
  assert.deepEqual(same.map((item) => item.morphCode), ['V-AAI-1S', 'V-AAI-3P']);
  assert.deepEqual(same.map((item) => item.count), [6, 20]);
  assert.equal(forms.reduce((sum, item) => sum + item.count, 0), 258);
  for (const item of forms) {
    const row = corpus.find((r) => r[0] === item.source.bookOrder && r[1] === item.source.chapter && r[2] === item.source.verse)!;
    assert.ok(row[4].some(([surface, strong, code]) => surface === item.surface && strong === 2983 && code === item.morphCode));
    assert.ok(item.source.verseId);
  }
  assert.deepEqual(collectCorpusVerbForms('G0', corpus), []);
  assert.deepEqual(collectCorpusVerbForms('G3056', corpus), []);
});

test('agrupamentos e pessoas incluem apenas etiquetas observadas e separam formas não finitas', () => {
  const forms = collectCorpusVerbForms('G1510', corpus);
  const groups = corpusVerbGroups(forms);
  assert.ok(groups.includes('PAI'));
  assert.ok(groups.some((g) => g.endsWith('P')));
  assert.ok(groups.some((g) => g.endsWith('N')));
  assert.equal(verbGroupLabel('PAI'), 'Presente, Ativa, Indicativo');
  assert.equal(isFiniteVerbGroup('PAI'), true);
  assert.equal(isFiniteVerbGroup('PAP'), false);
  assert.equal(isFiniteVerbGroup('PAN'), false);
  assert.ok(presentPersons(forms.filter((form) => form.group === 'PAI')).includes('1S'));
  assert.equal(presentPersons(forms.filter((form) => form.group === 'PAN')).length, 0);
});


test('índice inclui todas as associações, soma ocorrências e filtra sem acentos', () => {
  const index = corpusVerbDirectory(corpus, lexicon);
  assert.equal(index.length, 1815);
  assert.equal(index.reduce((sum, item) => sum + item.count, 0), 28056);
  assert.equal(new Set(index.map(item => item.strongs)).size, index.length);
  assert.ok(filterCorpusVerbDirectory(index, 'αγαπα').some(item => item.strongs === 'G25'));
  assert.ok(filterCorpusVerbDirectory(index, 'G1510').some(item => item.strongs === 'G1510'));
  assert.equal(index.find(item => item.strongs === 'G2983')?.count, 258);
});
