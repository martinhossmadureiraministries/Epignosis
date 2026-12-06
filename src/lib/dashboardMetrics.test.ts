import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_MODULES } from '../data/courseData';
import { INITIAL_LEXICON } from '../data/lexiconData';
import {
  buildDailySeries,
  calculateModuleProficiencies,
  calculateStreak,
  evaluateBadges,
} from './dashboardMetrics';
import { calculateSM2, createInitialSrsState, DAY_MS } from './sm2';

test('buildDailySeries fills missing days with zero and orders chronologically', () => {
  const ref = new Date('2026-12-05T12:00:00Z');
  const series = buildDailySeries(
    {
      '2026-12-05': {
        dateKey: '2026-12-05',
        reviewsCount: 4,
        lessonsCompleted: 1,
        translationsSaved: 0,
        gamesPlayed: 2,
        updatedAt: 1000,
      },
    },
    7,
    ref
  );

  assert.equal(series.length, 7);
  assert.equal(series[0].totalActions, 0);
  assert.equal(series[6].dateKey, '2026-12-05');
  assert.equal(series[6].reviewsCount, 4);
  assert.equal(series[6].lessonsCompleted, 1);
});

test('calculateStreak counts consecutive active days up to today or yesterday', () => {
  const ref = new Date('2026-12-05T12:00:00Z');
  const streak = calculateStreak(
    {
      '2026-12-05': {
        dateKey: '2026-12-05',
        reviewsCount: 1,
        lessonsCompleted: 0,
        translationsSaved: 0,
        gamesPlayed: 0,
        updatedAt: 1,
      },
      '2026-12-04': {
        dateKey: '2026-12-04',
        reviewsCount: 0,
        lessonsCompleted: 1,
        translationsSaved: 0,
        gamesPlayed: 0,
        updatedAt: 1,
      },
      '2026-12-02': {
        dateKey: '2026-12-02',
        reviewsCount: 5,
        lessonsCompleted: 0,
        translationsSaved: 0,
        gamesPlayed: 0,
        updatedAt: 1,
      },
    },
    ref
  );
  assert.equal(streak, 2);
});

test('calculateModuleProficiencies computes percentage and level per module', () => {
  const mod1Lessons = COURSE_MODULES[0].lessons;
  const completedLessons = Object.fromEntries(
    mod1Lessons.map((l) => [
      l.id,
      {
        lessonId: l.id,
        moduleId: COURSE_MODULES[0].id,
        completed: true,
        quizScore: 100,
        completedAt: 1000,
      },
    ])
  );

  const profs = calculateModuleProficiencies(COURSE_MODULES, completedLessons, INITIAL_LEXICON, {});
  assert.equal(profs.length, COURSE_MODULES.length);
  assert.equal(profs[0].lessonsDone, mod1Lessons.length);
  assert.ok(profs[0].proficiencyPct >= 85);
  assert.equal(profs[1].lessonsDone, 0);
  assert.equal(profs[1].proficiencyPct, 0);
  assert.equal(profs[1].levelLabel, 'Iniciante');
});

test('evaluateBadges unlocks course, Strong hapax, and game badges when thresholds are met', () => {
  const hapax = INITIAL_LEXICON.find((l) => l.freqNT === 1)!;
  const hapaxCard = calculateSM2(createInitialSrsState(hapax.lemma, 1000, hapax.strongs), 4, 1000);
  const word2 = INITIAL_LEXICON[0];
  const card2 = calculateSM2(
    calculateSM2(createInitialSrsState(word2.lemma, 0, word2.strongs), 5, 0),
    5,
    DAY_MS
  );

  const badges = evaluateBadges({
    modules: COURSE_MODULES,
    completedLessons: {
      [COURSE_MODULES[0].lessons[0].id]: {
        lessonId: COURSE_MODULES[0].lessons[0].id,
        moduleId: COURSE_MODULES[0].id,
        completed: true,
        quizScore: 100,
        completedAt: 1000,
      },
    },
    lexicon: INITIAL_LEXICON,
    srsCards: {
      [hapax.lemma]: hapaxCard,
      [word2.lemma]: card2,
    },
    blindTranslations: {},
    gameStats: {
      word_search: { gameId: 'word_search', bestScore: 100, plays: 1, lastPlayedAt: 1000 },
    },
    dailyActivity: {},
  });

  const byId = Object.fromEntries(badges.map((b) => [b.id, b]));
  assert.equal(byId.first_lesson.unlocked, true);
  assert.equal(byId.hapax_hunter.unlocked, true);
  assert.equal(byId.games_champion.unlocked, true);
  assert.equal(byId.blind_translator.unlocked, false);
});
