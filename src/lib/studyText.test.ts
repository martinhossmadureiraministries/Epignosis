import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getHighlightClass, morphChips, shortGloss, tokenizeGreekRuns } from './studyText';
import corpusJson from '../data/generated/ntCompactCorpus.json';

test('tokenizeGreekRuns isola palavras gregas sem engolir pontuação latina', () => {
  const runs = tokenizeGreekRuns('o sujeito (ὁ λόγος) e καί, em Jo 1:1.');
  assert.deepEqual(runs, [
    { text: 'o sujeito (', greek: false },
    { text: 'ὁ', greek: true },
    { text: ' ', greek: false },
    { text: 'λόγος', greek: true },
    { text: ') e ', greek: false },
    { text: 'καί', greek: true },
    { text: ', em Jo 1:1.', greek: false },
  ]);
  assert.equal(runs.map((r) => r.text).join(''), 'o sujeito (ὁ λόγος) e καί, em Jo 1:1.');
  assert.deepEqual(tokenizeGreekRuns('Sem grego aqui.'), [{ text: 'Sem grego aqui.', greek: false }]);
  assert.deepEqual(tokenizeGreekRuns(''), []);
});

test('shortGloss devolve o sentido principal conciso para alinhamento interlinear', () => {
  assert.equal(shortGloss('palavra, verbo, razão, mensagem'), 'palavra');
  assert.equal(shortGloss('em, dentro de, por meio de'), 'em');
  assert.equal(shortGloss('aquele que (relativo); qual'), 'aquele que');
  assert.equal(shortGloss(undefined), '—');
  assert.ok(shortGloss('expressão racional ou reveladora da mente').length <= 19);
});

test('getHighlightClass classifica corretamente verbos, particípios, casos e discurso', () => {
  assert.equal(getHighlightClass('V', 'V-IAI-3S', 'verbs'), 'hl-verb-ind');
  assert.equal(getHighlightClass('V', 'V-PAS-3S', 'verbs'), 'hl-verb-nonind');
  assert.equal(getHighlightClass('V', 'V-PAD-2P', 'verbs'), 'hl-verb-nonind');
  assert.equal(getHighlightClass('V', 'V-AAN', 'verbs'), 'hl-infinitive');
  assert.equal(getHighlightClass('V', 'V-AAP-NPM', 'participles'), 'hl-participle-aor');
  assert.equal(getHighlightClass('V', 'V-PAP-NSF', 'participles'), 'hl-participle-pres');
  assert.equal(getHighlightClass('V', 'V-RAP-GPN', 'participles'), 'hl-participle-perf');
  assert.equal(getHighlightClass('V', 'V-IAI-3S', 'participles'), null);

  assert.equal(getHighlightClass('N', 'N-GSM', 'cases'), 'hl-case-gen');
  assert.equal(getHighlightClass('RA', 'T-NSM', 'cases'), 'hl-case-nom');
  assert.equal(getHighlightClass('RA', 'RA-DSF', 'cases'), 'hl-case-dat');
  assert.equal(getHighlightClass('N', 'N-APN', 'cases'), 'hl-case-acc');
  assert.equal(getHighlightClass('P', 'PREP', 'cases'), null);

  assert.equal(getHighlightClass('C', 'CONJ', 'discourse'), 'hl-connector');
  assert.equal(getHighlightClass('P', 'PREP', 'discourse'), 'hl-preposition');
  assert.equal(getHighlightClass('N', 'N-NSM', 'none'), null);
});

test('morphChips decompõe códigos verbais e nominais em etiquetas legíveis', () => {
  assert.deepEqual(morphChips('V-IAI-3S'), ['Imperfeito', 'Ativa', 'Indicativo', '3ª sg.']);
  assert.deepEqual(morphChips('N-GSM'), ['Substantivo', 'Genitivo', 'Singular', 'Masculino']);
  assert.deepEqual(morphChips(''), []);
});

test('realce exegético cobre >99% das formas verbais e >97% das nominais do NT completo', () => {
  type V = [number, number, number, string, Array<[string, number, string]>, 0 | 1];
  const corpus = corpusJson as unknown as V[];
  let verbalTotal = 0;
  let verbalHit = 0;
  let nominalTotal = 0;
  let nominalHit = 0;
  for (const v of corpus) {
    for (const [, , mc] of v[4]) {
      const pos = mc.split('-')[0]!;
      if (pos === 'V') {
        verbalTotal++;
        if (getHighlightClass(pos, mc, 'verbs')) verbalHit++;
      } else if (['N', 'A', 'RA', 'RD', 'RI', 'RP', 'RR', 'RC'].includes(pos)) {
        nominalTotal++;
        if (getHighlightClass(pos, mc, 'cases')) nominalHit++;
      }
    }
  }
  assert.ok(verbalTotal > 28000, `verbais: ${verbalTotal}`);
  assert.ok(verbalHit / verbalTotal > 0.995, `cobertura verbal: ${verbalHit}/${verbalTotal}`);
  assert.ok(nominalTotal > 55000, `nominais: ${nominalTotal}`);
  assert.ok(nominalHit / nominalTotal > 0.97, `cobertura nominal: ${nominalHit}/${nominalTotal}`);
});

test('alignVerseFlow preserva pontuação crítica do SBLGNT em >98% dos 7.927 versículos', async () => {
  const { alignVerseFlow } = await import('./studyText');
  type V = [number, number, number, string, Array<[string, number, string]>, 0 | 1];
  const corpus = corpusJson as unknown as V[];
  let ok = 0;
  for (const v of corpus) {
    const segs = alignVerseFlow(v[3], v[4].length);
    if (segs && segs.map((s) => s.text).join('') === v[3]) ok++;
  }
  assert.ok(ok / corpus.length > 0.98, `alinhamento: ${ok}/${corpus.length}`);
  const j11 = alignVerseFlow('Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ θεός.', 7)!;
  assert.deepEqual(j11[9], { kind: 'text', text: ', ' });
  assert.equal(alignVerseFlow('Ἐν ἀρχῇ', 5), null);
});
