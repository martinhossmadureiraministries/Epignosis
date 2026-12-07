import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INITIAL_LEXICON } from './lexiconData';
import { SBLGNT_CORPUS } from './sblgntCorpus';
import { calculateModuleProficiencies } from '../lib/dashboardMetrics';
import {
  ALL_LESSONS,
  ALL_MODULES,
  CURRICULUM_LEVELS,
  evaluatePlacement,
  findLessonLocation,
  getContinueLocation,
  getLevelStats,
  PLACEMENT_QUESTIONS,
} from './curriculum';

const CYRILLIC_RE = /[\u0400-\u04FF]/u;

test('currículo v1.3 tem 5 níveis, 14 módulos e 41 lições com quizzes válidos', () => {
  assert.equal(CURRICULUM_LEVELS.length, 5);
  assert.equal(ALL_MODULES.length, 14);
  assert.equal(ALL_LESSONS.length, 41);

  const lessonIds = new Set<string>();
  const moduleIds = new Set<string>();
  const verseIds = new Set(SBLGNT_CORPUS.map((v) => v.id));
  const strongsSet = new Set(INITIAL_LEXICON.map((e) => e.strongs));

  for (const level of CURRICULUM_LEVELS) {
    assert.ok(level.modules.length > 0, `Nível ${level.id} sem módulos`);
    for (const mod of level.modules) {
      assert.equal(moduleIds.has(mod.id), false, `Módulo duplicado: ${mod.id}`);
      moduleIds.add(mod.id);
      assert.equal(mod.levelId, level.id);

      for (const lesson of mod.lessons) {
        assert.equal(lessonIds.has(lesson.id), false, `Lição duplicada: ${lesson.id}`);
        lessonIds.add(lesson.id);
        assert.equal(lesson.moduleId, mod.id);
        assert.ok(lesson.keyPoints.length >= 2, `${lesson.id} precisa de keyPoints`);
        assert.ok(lesson.quiz.length >= 3, `${lesson.id} precisa de >= 3 perguntas`);

        const qIds = new Set<string>();
        for (const q of lesson.quiz) {
          assert.equal(qIds.has(q.id), false, `Pergunta duplicada ${q.id}`);
          qIds.add(q.id);
          assert.equal(q.options.length, 4, `${q.id} deve ter 4 opções`);
          assert.equal(new Set(q.options).size, 4, `${q.id} tem opções repetidas`);
          assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
          assert.ok(q.explanation.length > 15);
        }

        const greekStrings = [
          ...lesson.keyPoints.map((k) => k.greekExample),
          ...(lesson.syntaxCases ?? []).map((s) => s.greek),
          ...lesson.quiz.flatMap((q) => q.options),
        ];
        for (const g of greekStrings) {
          assert.equal(CYRILLIC_RE.test(g), false, `Cirílico encontrado em ${lesson.id}: "${g}"`);
          assert.equal(g, g.normalize('NFC'), `String fora de NFC em ${lesson.id}: "${g}"`);
        }

        for (const vid of lesson.readingVerseIds ?? []) {
          assert.ok(verseIds.has(vid), `readingVerseId inexistente: ${vid} em ${lesson.id}`);
        }
        for (const st of lesson.vocabStrongs ?? []) {
          assert.ok(strongsSet.has(st), `vocabStrong inexistente: ${st} em ${lesson.id}`);
        }
      }
    }
  }
});

test('navegação Anterior/Próxima e Continuar Lição preservam os 16 IDs legados', () => {
  const first = findLessonLocation('n1', 'mod1', 'm1-l1');
  assert.ok(first);
  assert.equal(first.prev, null);
  assert.equal(first.next?.lessonId, 'm1-l2');

  const last = findLessonLocation('n5', 'n5-m4', 'n5-m4-l1');
  assert.ok(last);
  assert.equal(last.next, null);
  assert.equal(last.globalIndex, ALL_LESSONS.length - 1);

  const cont = getContinueLocation({
    'm1-l1': {
      lessonId: 'm1-l1',
      moduleId: 'mod1',
      completed: true,
      quizScore: 100,
      completedAt: 1000,
    },
  });
  assert.equal(cont.location.lesson.id, 'm1-l2');
  assert.equal(cont.step, 'exposicao');

  const resumed = getContinueLocation({
    'm2-l3': {
      lessonId: 'm2-l3',
      moduleId: 'mod2',
      completed: false,
      quizScore: 0,
      completedAt: 0,
      lastStep: 'laboratorio',
    },
  });
  assert.equal(resumed.location.lesson.id, 'm2-l3');
  assert.equal(resumed.step, 'laboratorio');

  // Salto de fase (v1.2): placementLevel respeitado sem marcar lições como concluídas
  const adv4 = getContinueLocation({}, 4);
  assert.equal(adv4.location.level.number, 4);
  const adv5 = getContinueLocation({}, 5);
  assert.equal(adv5.location.level.number, 5);
  assert.equal(adv5.location.lesson.id, 'n5-m1-l1');
  assert.equal(ALL_LESSONS.filter((l) => l.release === '1.2').length, 2);
  assert.equal(ALL_LESSONS.filter((l) => l.release === '1.3').length, 4);

  const stats = getLevelStats(CURRICULUM_LEVELS[0]!, {
    'm1-l1': { lessonId: 'm1-l1', moduleId: 'mod1', completed: true, quizScore: 100, completedAt: 1 },
  });
  assert.equal(stats.done, 1);
  assert.equal(stats.total, 7);
});

test('proficiência de módulos e teste de nivelamento funcionam sobre o currículo expandido', () => {
  const profs = calculateModuleProficiencies(ALL_MODULES, {}, INITIAL_LEXICON, {});
  assert.equal(profs.length, ALL_MODULES.length);

  const allCorrect = evaluatePlacement(PLACEMENT_QUESTIONS.map((q) => q.correctIndex));
  assert.equal(allCorrect.recommendedLevel, 5);
  assert.equal(allCorrect.correctCount, 10);

  const onlyN1 = evaluatePlacement(
    PLACEMENT_QUESTIONS.map((q) => (q.targetLevel === 1 ? q.correctIndex : (q.correctIndex + 1) % 4)),
  );
  assert.equal(onlyN1.recommendedLevel, 1);
  assert.equal(onlyN1.correctCount, 2);
});
