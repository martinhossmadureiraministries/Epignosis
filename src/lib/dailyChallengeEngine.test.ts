import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAILY_CHALLENGE_LENGTH, generateDailyChallenge } from './dailyChallengeEngine';
import { getWordOfTheDay } from './wordOfTheDay';
import { computeDailyChallengeXp, computeGameXp, XP_RULES } from './xpEconomy';
import {
  parseAndValidateBackup,
  serializeBackup,
  BACKUP_FORMAT,
  BACKUP_VERSION_V1,
  type BackupPayloadV1,
} from './backup';

test('Desafio Diário é determinístico, muda por data e tem 7 questões válidas', () => {
  const a1 = generateDailyChallenge('2026-12-06');
  const a2 = generateDailyChallenge('2026-12-06');
  const b = generateDailyChallenge('2026-12-07');

  assert.deepEqual(a1, a2);
  assert.notEqual(a1.seed, b.seed);
  assert.equal(a1.questions.length, DAILY_CHALLENGE_LENGTH);

  // Valida 120 dias consecutivos sem colisões de opções ou índices inválidos
  for (let day = 1; day <= 120; day++) {
    const dk = `2026-01-${String(day <= 28 ? day : (day % 28) + 1).padStart(2, '0')}`;
    const { questions } = generateDailyChallenge(`${dk}-v${day}`);
    for (const q of questions) {
      assert.equal(q.options.length, 4, `${q.id}: ${q.prompt}`);
      assert.equal(new Set(q.options).size, 4, `Opções repetidas em ${q.id}: ${JSON.stringify(q.options)}`);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
      assert.ok(q.explanation.length > 5);
    }
  }
});

test('Palavra do Dia é estável na mesma data e tem lema válido', () => {
  const w1 = getWordOfTheDay('2026-12-06');
  const w2 = getWordOfTheDay('2026-12-06');
  assert.equal(w1.entry.strongs, w2.entry.strongs);
  assert.ok(w1.entry.lemma.length > 0);
  assert.ok(w1.verse, 'Palavra do dia deve ter versículo real no corpus');
});

test('economia anti-farm limita XP por jogo e total diário', () => {
  assert.equal(computeGameXp({ score: 100, durationSec: 1, xpEarnedThisGameToday: 0, xpEarnedAllGamesToday: 0 }).xp, 0);
  assert.equal(computeGameXp({ score: 100, durationSec: 20, xpEarnedThisGameToday: 0, xpEarnedAllGamesToday: 0 }).xp, 25);
  const nearCap = computeGameXp({
    score: 400,
    durationSec: 30,
    xpEarnedThisGameToday: 115,
    xpEarnedAllGamesToday: 295,
  });
  assert.equal(nearCap.xp, 5);
  assert.equal(nearCap.capped, true);
  assert.equal(XP_RULES.gamesTotalDailyCap, 300);

  assert.equal(computeDailyChallengeXp(7, 7), 25 + 35 + 15);
  assert.equal(computeDailyChallengeXp(0, 7), 25);
});

test('backup versionado valida formato e rejeita JSON corrompido', () => {
  const valid: BackupPayloadV1 = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION_V1,
    appId: 'ao.martinhossmadureira.epignosiskoine',
    exportedAt: '2026-12-06T00:00:00.000Z',
    data: {
      lexicon: [],
      verses: [],
      srsCards: [{ strongs: 'G3056', lemma: 'λόγος', repetitions: 1, interval: 1, easeFactor: 2.5, nextReview: 0, lapses: 0 }],
      lessonProgress: [{ lessonId: 'm1-l1', moduleId: 'mod1', completed: true, quizScore: 100, completedAt: 1 }],
      blindTranslations: [],
      gameStats: [],
      gameRuns: [],
      xpLedger: [],
      dailyChallenges: [],
      dailyActivity: [],
      userStats: [],
    },
  };
  const parsed = parseAndValidateBackup(serializeBackup(valid));
  assert.equal(parsed.data.srsCards.length, 1);

  assert.throws(() => parseAndValidateBackup('not-json'), /JSON válido/);
  assert.throws(() => parseAndValidateBackup('{"format":"other"}'), /não é um backup/);
  assert.throws(
    () => parseAndValidateBackup(JSON.stringify({ ...valid, version: 99 })),
    /Versão de backup não suportada/,
  );
});
