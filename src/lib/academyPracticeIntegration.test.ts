import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ACADEMY_LESSONS } from '../data/academy';
import { DECLENSION_MODELS } from './declension';
import { getNominalPractice, nominalPracticeUrl, NOMINAL_PRACTICE_BY_LESSON, parseLessonReturn } from './academy/practiceIntegration';

test('oficinas complementares apontam a lições e modelos reais, nunca à unidade verbal', () => {
  for (const [id, practice] of Object.entries(NOMINAL_PRACTICE_BY_LESSON)) {
    const lesson = ACADEMY_LESSONS.find((item) => item.id === id);
    assert.ok(lesson);
    assert.equal(lesson.courseId, 'GR102');
    if (practice.model) assert.ok(DECLENSION_MODELS.some((model) => model.id === practice.model && model.lesson === id));
    assert.ok(nominalPracticeUrl(lesson, 'exposicao'));
    assert.ok(nominalPracticeUrl(lesson, 'analise'));
    assert.equal(nominalPracticeUrl(lesson, 'avaliacao'), null);
  }
  for (const lesson of ACADEMY_LESSONS.filter((item) => item.courseId === 'GR201')) {
    assert.equal(getNominalPractice(lesson, 'analise'), undefined);
  }
  assert.deepEqual(parseLessonReturn('/academia/gr102-u1-l1/analise'), { lessonId: 'gr102-u1-l1', block: 'analise' });
  assert.equal(parseLessonReturn('https://example.org/academia/gr102-u1-l1/analise'), null);
  assert.equal(parseLessonReturn('/academia/gr102-u1-l1/avaliacao'), null);
});
