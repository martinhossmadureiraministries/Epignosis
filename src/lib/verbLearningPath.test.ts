import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import type { CompactVerse } from './declension';
import { getBookByOrder } from '../data/ntBooks';
import { ACADEMY_LESSONS } from '../data/academy';
import { VERB_MODELS } from './verbWorkshop';
import { CONJUGATION_PILOT } from './conjugationPilot';
import { VERB_LEARNING_STEPS, VERB_PARTS_OVERVIEW, verbLearningUrl } from './verbLearningPath';
const corpus = corpusJson as unknown as CompactVerse[];

test('guia organiza etapas distintas e dados didáticos coerentes com as ligações reais', () => {
  assert.equal(VERB_LEARNING_STEPS.length, 8);
  assert.equal(new Set(VERB_LEARNING_STEPS.map((step) => step.id)).size, 8);
  assert.equal(VERB_PARTS_OVERVIEW.length, 6);
  for (const step of VERB_LEARNING_STEPS) {
    assert.ok(step.objective && step.explanation && step.caution && step.feedback);
    assert.equal(step.choices.length, 3);
    assert.equal(new Set(step.choices).size, step.choices.length);
    assert.ok(step.correct >= 0 && step.correct < step.choices.length);
    assert.ok(ACADEMY_LESSONS.some((lesson) => lesson.id === step.lessonId));
    assert.ok(VERB_MODELS.some((model) => model.id === step.workshopModel));
    if (step.workshopStrong) {
      const verb = CONJUGATION_PILOT.verbs.find((item) => item.strongs === step.workshopStrong);
      assert.ok(verb);
      assert.ok(verb.paradigms.some((item) => item.group === step.workshopGroup));
    }
  }
});

test('todas as passagens do guia e as etiquetas referem exemplos reais do corpus', () => {
  for (const step of VERB_LEARNING_STEPS) for (const example of step.examples) {
    const row = corpus.find((r) => r[0] === example.bookOrder && r[1] === example.chapter && r[2] === example.verse);
    assert.ok(row, `${step.id}: ${example.ref}`);
    assert.ok(row[3].includes(example.excerpt), `${step.id}: ${example.ref}`);
    assert.ok(row[4].some(([form, strongs, code]) => form === example.surface && strongs === example.strongs && code === example.morphCode), example.ref);
    assert.equal(example.verseId, `${getBookByOrder(example.bookOrder)?.code}.${example.chapter}.${example.verse}`);
  }
  const ambiguity = VERB_LEARNING_STEPS.find((step) => step.id === 'ambiguidade')!;
  assert.deepEqual(ambiguity.examples.map((item) => item.morphCode), ['V-AAI-3P', 'V-AAI-1S']);
});

test('guia é complementar apenas aos blocos de lições verbais existentes', () => {
  for (const lesson of ACADEMY_LESSONS) {
    const url = verbLearningUrl(lesson, 'analise');
    if (lesson.courseId === 'GR201') {
      assert.ok(url, lesson.id);
      const params = new URLSearchParams(url.split('?')[1]);
      assert.ok(VERB_LEARNING_STEPS.some((step) => step.id === params.get('passo')));
      assert.equal(params.get('retomar'), `/academia/${lesson.id}/analise`);
      assert.ok(verbLearningUrl(lesson, 'exposicao'));
    } else assert.equal(url, null);
    assert.equal(verbLearningUrl(lesson, 'avaliacao'), null);
    assert.equal(verbLearningUrl(lesson, 'leitura'), null);
  }
});


test('a nova etapa de μένω liga a lição ao futuro e preserva as duas análises no mesmo versículo', () => {
  const step = VERB_LEARNING_STEPS.find((item) => item.id === 'permanecer')!;
  assert.equal(step.lessonId, 'gr201-u1-l3');
  assert.equal(step.workshopStrong, 'G3306');
  assert.equal(step.workshopGroup, 'FAI');
  assert.deepEqual(step.examples.map((item) => [item.verseId, item.surface, item.morphCode]), [['JHN.15.10', 'μενεῖτε', 'V-FAI-2P'], ['JHN.15.10', 'μένω', 'V-PAI-1S']]);
  const lesson = ACADEMY_LESSONS.find((item) => item.id === step.lessonId)!;
  assert.equal(new URLSearchParams(verbLearningUrl(lesson, 'exposicao')!.split('?')[1]).get('passo'), step.id);
  assert.ok(lesson.blocks.exposicao.sections.some((section) => section.id === 's5' && section.examples?.some((example) => example.greek === step.examples[0]!.excerpt)));
});


test('a comparação de γίνομαι está ligada à lição e usa ocorrências distintas', () => {
  const step = VERB_LEARNING_STEPS.find((item) => item.id === 'acontecer')!;
  assert.equal(step.lessonId, 'gr201-u1-l9');
  assert.equal(step.workshopStrong, 'G1096');
  assert.equal(step.workshopGroup, 'AMI');
  assert.deepEqual(step.examples.map((item) => [item.verseId, item.surface, item.morphCode]), [['MRK.2.21', 'γίνεται', 'V-PMI-3S'], ['JHN.1.14', 'ἐγένετο', 'V-AMI-3S']]);
  const lesson = ACADEMY_LESSONS.find((item) => item.id === step.lessonId)!;
  assert.equal(new URLSearchParams(verbLearningUrl(lesson, 'exposicao')!.split('?')[1]).get('passo'), step.id);
  for (const id of ['gr201-u1-l6', 'gr201-u1-l9']) assert.ok(ACADEMY_LESSONS.find((item) => item.id === id)!.blocks.exposicao.sections.some((section) => section.id === 's5' && section.examples?.some((example) => example.greek === step.examples[1]!.excerpt)));
});
