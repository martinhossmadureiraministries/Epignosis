import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CASE_LABEL, type CompactVerse } from './declension';
import { AGREEMENT_CASES, AGREEMENT_CONTEXT_QUESTIONS, AGREEMENT_TABLES, GENDER_LABEL, GENDERS, NUMBER_LABEL, NUMBERS, SYNCRETISM_QUESTIONS, analyzeModelForm, sameAnalyses, type AgreementAnalysis, type Gender } from './nominalAgreement';

const corpus = JSON.parse(readFileSync('src/data/generated/ntCompactCorpus.json', 'utf8')) as CompactVerse[];

test('paradigmas preservam a matriz do artigo e do adjetivo de GR102', () => {
  const article = [
    ['ὁ', 'ἡ', 'τό', 'οἱ', 'αἱ', 'τά'],
    ['τοῦ', 'τῆς', 'τοῦ', 'τῶν', 'τῶν', 'τῶν'],
    ['τῷ', 'τῇ', 'τῷ', 'τοῖς', 'ταῖς', 'τοῖς'],
    ['τόν', 'τήν', 'τό', 'τούς', 'τάς', 'τά'],
  ];
  const adjective = [
    ['ἀγαθός', 'ἀγαθή', 'ἀγαθόν', 'ἀγαθοί', 'ἀγαθαί', 'ἀγαθά'],
    ['ἀγαθοῦ', 'ἀγαθῆς', 'ἀγαθοῦ', 'ἀγαθῶν', 'ἀγαθῶν', 'ἀγαθῶν'],
    ['ἀγαθῷ', 'ἀγαθῇ', 'ἀγαθῷ', 'ἀγαθοῖς', 'ἀγαθαῖς', 'ἀγαθοῖς'],
    ['ἀγαθόν', 'ἀγαθήν', 'ἀγαθόν', 'ἀγαθούς', 'ἀγαθάς', 'ἀγαθά'],
    ['ἀγαθέ', 'ἀγαθή', 'ἀγαθόν', 'ἀγαθοί', 'ἀγαθαί', 'ἀγαθά'],
  ];
  for (const [idx, c] of AGREEMENT_CASES.entries()) {
    for (const [model, expected] of [['article', article], ['agathos', adjective]] as const) {
      const row = AGREEMENT_TABLES[model][c];
      if (model === 'article' && c === 'V') { assert.equal(row, undefined); continue; }
      assert.deepEqual(NUMBERS.flatMap((n) => GENDERS.map((g) => row![n][g])), expected[idx]);
    }
  }
});

test('sincretismos mantêm todas as possibilidades no paradigma e nunca fingem que o artigo tem vocativo', () => {
  assert.deepEqual(analyzeModelForm('article', 'τῶν'), ['GPM', 'GPF', 'GPN']);
  assert.deepEqual(analyzeModelForm('article', 'τῷ'), ['DSM', 'DSN']);
  assert.deepEqual(analyzeModelForm('article', 'τό'), ['NSN', 'ASN']);
  assert.deepEqual(analyzeModelForm('article', 'ὦ'), []);
  assert.deepEqual(analyzeModelForm('agathos', 'ἀγαθόν'), ['NSN', 'ASM', 'ASN', 'VSN']);
  assert.deepEqual(analyzeModelForm('agathos', 'ἀγαθαί'), ['NPF', 'VPF']);
  assert.equal(sameAnalyses(['DSM'], ['DSM', 'DSN']), false);
  assert.equal(sameAnalyses(['DSN', 'DSM'], ['DSM', 'DSN']), true);
  for (const q of SYNCRETISM_QUESTIONS) {
    const correct = analyzeModelForm(q.model, q.form);
    assert.ok(correct.length >= 2, q.id);
    assert.equal(new Set(q.choices).size, q.choices.length, q.id);
    assert.ok(correct.every((c) => q.choices.includes(c)), `${q.id}: todas as respostas têm de estar disponíveis`);
    assert.ok(q.choices.some((c) => !correct.includes(c)), `${q.id}: precisa de distrator`);
  }
});

test('cada pergunta de concordância corresponde a tokens contíguos reais e à respetiva análise no corpus', () => {
  for (const q of AGREEMENT_CONTEXT_QUESTIONS) {
    const verse = corpus.find((v) => v[0] === q.bookOrder && v[1] === q.chapter && v[2] === q.verse);
    assert.ok(verse, q.ref);
    const hasSpan = verse[4].some((_, i) => q.tokens.every((t, offset) => {
      const item = verse[4][i + offset];
      return item && item[0] === t.surface && item[1] === t.strong && item[2] === t.morph;
    }));
    assert.ok(hasSpan, `${q.ref}: trecho/códigos devem corresponder exatamente ao SBLGNT/MorphGNT`);
    assert.equal(q.phrase, q.tokens.map((t) => t.surface).join(' '));
    const codes = q.tokens.map((t) => t.morph.split('-').at(-1) as AgreementAnalysis);
    assert.ok(codes.every((c) => c === codes[0]), `${q.ref}: concordância G/N/C`);
    const code = codes[0]!;
    const caseLabel = CASE_LABEL[code[0] as keyof typeof CASE_LABEL];
    const numberLabel = NUMBER_LABEL[code[1] as 'S' | 'P'];
    const genderLabel = GENDER_LABEL[code[2] as Gender];
    assert.equal(q.choices[q.correct], `${caseLabel} ${numberLabel} ${genderLabel}`);
    assert.equal(new Set(q.choices).size, q.choices.length);
  }
});
