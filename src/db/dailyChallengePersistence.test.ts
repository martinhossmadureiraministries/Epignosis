import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import Dexie from 'dexie';
import { EpignosisDB } from './koineDb';
import { DexieProgressRepository } from '../repositories/progressRepository';
import { parseAndValidateBackup, serializeBackup } from '../lib/backup';

test('desafio diário não altera primeira conclusão nem XP ao repetir; restaura backup', async () => {
  const name = `daily-preserve-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name); const repo = new DexieProgressRepository(db);
  try {
    const date = '2026-12-06'; const answers = [true, false, false, false, false, false, false];
    const first = await repo.completeDailyChallenge(date, 99, answers, 7);
    assert.equal(first.xpAwarded, 30); assert.equal(first.alreadyCompleted, false);
    const record = await db.dailyChallenges.get(date); assert.ok(record);
    const backup = await repo.exportBackup();
    const [second, third] = await Promise.all([
      repo.completeDailyChallenge(date, 100, Array(7).fill(true), 7),
      repo.completeDailyChallenge(date, 101, Array(7).fill(false), 7),
    ]);
    assert.deepEqual([second.xpAwarded, third.xpAwarded], [0, 0]);
    assert.equal(second.alreadyCompleted, true); assert.equal(third.alreadyCompleted, true);
    assert.deepEqual(await db.dailyChallenges.get(date), record);
    const after = await repo.exportBackup();
    assert.deepEqual(after.data.xpLedger, backup.data.xpLedger);
    assert.deepEqual(after.data.dailyActivity, backup.data.dailyActivity);
    assert.deepEqual(after.data.srsCards, backup.data.srsCards);
    const simultaneous = await Promise.all([
      repo.completeDailyChallenge('2026-12-07', 11, Array(7).fill(true), 7),
      repo.completeDailyChallenge('2026-12-07', 12, Array(7).fill(false), 7),
    ]);
    assert.equal(simultaneous.filter(result => !result.alreadyCompleted).length, 1);
    assert.equal(simultaneous.filter(result => result.alreadyCompleted).length, 1);
    assert.equal(simultaneous.filter(result => result.xpAwarded > 0).length, 1);
    await db.dailyChallenges.delete(date);
    await repo.importBackup(parseAndValidateBackup(serializeBackup(backup)), 'replace');
    assert.deepEqual(await db.dailyChallenges.get(date), record);
  } finally { db.close(); await Dexie.delete(name); }
});
