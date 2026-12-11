import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpus from '../data/generated/ntCompactCorpus.json';
import { ACADEMY_LESSONS } from '../data/academy';
import { gradeDeclension } from './declension';
import { getVerbPractice, verbPracticeUrl } from './academy/practiceIntegration';
import { VERB_CONTEXT_QUESTIONS, VERB_MODELS, VERB_PERSONS, personsForModelForm, sameVerbPersons } from './verbWorkshop';

test('modelos verbais correspondem às nove lições reais e preservam as seis pessoas', () => {
  assert.equal(VERB_MODELS.length, 9);
  assert.equal(new Set(VERB_MODELS.map((model) => model.id)).size, 9);
  for (const model of VERB_MODELS) {
    const lesson = ACADEMY_LESSONS.find((l) => l.id === model.lessonId);
    assert.ok(lesson);
    assert.equal(lesson.courseId, 'GR201');
    assert.equal(lesson.status, 'model_for_review');
    assert.equal(getVerbPractice(lesson, 'exposicao')?.id, model.id);
    assert.equal(getVerbPractice(lesson, 'analise')?.id, model.id);
    assert.equal(getVerbPractice(lesson, 'avaliacao'), undefined);
    assert.ok(verbPracticeUrl(lesson, 'analise')?.includes(`modelo=${model.id}`));
    for (const person of VERB_PERSONS) {
      assert.ok(model.cells[person].length);
      for (const form of model.cells[person]) {
        assert.equal(form, form.normalize('NFC'));
        assert.equal(gradeDeclension(form, model.cells[person]), 'exact');
        assert.ok(personsForModelForm(model, form).includes(person));
      }
    }
  }
  assert.equal(getVerbPractice(ACADEMY_LESSONS[0]!, 'analise'), undefined);
});

test('reconhecimento inclui ambiguidade dentro do modelo sem inventar análise única', () => {
  const second = VERB_MODELS.find((m) => m.id === 'segundo-aoristo')!;
  const imperfect = VERB_MODELS.find((m) => m.id === 'imperfeito-ativo')!;
  const presentMiddle = VERB_MODELS.find((m) => m.id === 'presente-medio')!;
  assert.deepEqual(personsForModelForm(second, 'ἔλαβον'), ['1S', '3P']);
  assert.deepEqual(personsForModelForm(imperfect, 'ἔλυον'), ['1S', '3P']);
  assert.deepEqual(personsForModelForm(presentMiddle, 'λύει'), ['2S']);
  assert.equal(sameVerbPersons(['1S'], ['1S', '3P']), false);
  assert.equal(sameVerbPersons(['3P', '1S'], ['1S', '3P']), true);
  assert.equal(gradeDeclension('ελαβον', second.cells['1S']), 'diacritics');
  assert.equal(gradeDeclension('ἔλαβες', second.cells['1S']), 'wrong');
  assert.equal(gradeDeclension('ἔλαβεν', second.cells['3S']), 'exact');
});

test('cada exemplo verbal cita uma forma e trecho reais do corpus na lição correspondente', () => {
  assert.equal(VERB_CONTEXT_QUESTIONS.length, VERB_MODELS.length);
  for (const model of VERB_MODELS) {
    const items = VERB_CONTEXT_QUESTIONS.filter((question) => question.lessonId === model.lessonId);
    assert.equal(items.length, 1);
    const question = items[0]!;
    assert.ok(question.correct >= 0 && question.correct < question.choices.length);
    assert.equal(new Set(question.choices).size, question.choices.length);
    const row = corpus.find((item) => item[0] === question.bookOrder && item[1] === question.chapter && item[2] === question.verse)!;
    assert.ok(row, question.ref);
    assert.ok((row[3] as string).includes(question.excerpt), question.ref);
    const tokens = row[4] as (string | number)[][];
    assert.ok(tokens.some((token) => token[0] === question.surface && token[1] === question.strongs && token[2] === question.morphCode), question.ref);
    const lesson = ACADEMY_LESSONS.find((item) => item.id === model.lessonId)!;
    assert.ok(lesson.blocks.leitura.verseIds.includes(question.verseId), question.ref);
  }
});
