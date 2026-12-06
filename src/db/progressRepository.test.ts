import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import Dexie from 'dexie';
import { DexieProgressRepository } from '../repositories/progressRepository';
import { parseAndValidateBackup, serializeBackup } from '../lib/backup';
import { createInitialSrsState } from '../lib/sm2';
import { EpignosisDB } from './koineDb';

const names: string[] = [];
function makeRepo(): { db: EpignosisDB; repo: DexieProgressRepository } {
  const name = `repo-test-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  names.push(name);
  const db = new EpignosisDB(name);
  return { db, repo: new DexieProgressRepository(db) };
}

afterEach(async () => {
  while (names.length) await Dexie.delete(names.pop()!);
});

test('lição: exige >=70% por defeito, nunca reduz melhor nota e não duplica XP em retakes', async () => {
  const { db, repo } = makeRepo();
  const r1 = await repo.completeLesson('m1-l1', 'mod1', 50);
  assert.equal(r1.completed, false);
  assert.equal(r1.xpAwarded, 0);

  const r2 = await repo.completeLesson('m1-l1', 'mod1', 100);
  assert.equal(r2.completed, true);
  assert.equal(r2.xpAwarded, 60); // 40 + 20 bónus perfeito

  const r3 = await repo.completeLesson('m1-l1', 'mod1', 33);
  assert.equal(r3.completed, true);
  assert.equal(r3.xpAwarded, 0);

  const snap = await repo.loadSnapshot();
  assert.equal(snap.completedLessons['m1-l1']?.quizScore, 100);
  assert.equal(snap.completedLessons['m1-l1']?.attempts, 3);
  assert.equal(snap.xpTotal, 60);
  db.close();
});

test('tradução às cegas: rascunho não revela gabarito, re-salvar não gera XP e reveal é explícito', async () => {
  const { db, repo } = makeRepo();
  const a = await repo.saveBlindTranslation('JHN.1.1', 'No princípio era o Verbo');
  const b = await repo.saveBlindTranslation('JHN.1.1', 'Em princípio era a Palavra');
  assert.equal(a.xpAwarded, 15);
  assert.equal(b.xpAwarded, 0);

  const draft = await repo.loadSnapshot();
  assert.equal(draft.blindTranslations['JHN.1.1']?.userText, 'Em princípio era a Palavra');
  assert.equal(draft.blindTranslations['JHN.1.1']?.revealedAt, undefined);

  await repo.revealBlindTranslation('JHN.1.1', 4);
  const revealed = await repo.loadSnapshot();
  assert.ok(revealed.blindTranslations['JHN.1.1']?.revealedAt);
  assert.equal(revealed.blindTranslations['JHN.1.1']?.selfScore, 4);
  assert.equal(revealed.xpTotal, 15);
  db.close();
});

test('backup Merge preserva o maior progresso local e Replace restaura com snapshot de segurança', async () => {
  const { db, repo } = makeRepo();
  await repo.completeLesson('m1-l1', 'mod1', 100);
  await repo.reviewSrsCard(createInitialSrsState('λόγος', 1000, 'G3056'), 5, 2000);

  const exported = await repo.exportBackup();

  // Modifica localmente para pior (simula outro estado)
  const other = makeRepo();
  const backupForMerge = parseAndValidateBackup(serializeBackup(exported));
  backupForMerge.data.lessonProgress[0]!.quizScore = 33;
  backupForMerge.data.lessonProgress[0]!.bestQuizScore = 33;
  backupForMerge.data.srsCards = backupForMerge.data.srsCards.map((c) =>
    c.strongs === 'G3056' ? { ...c, repetitions: 9, lastReviewed: 9999999999999 } : c,
  );

  const { safetySnapshot } = await repo.importBackup(backupForMerge, 'merge');
  assert.ok(safetySnapshot.data.lessonProgress.length >= 1);
  const merged = await repo.loadSnapshot();
  assert.equal(merged.completedLessons['m1-l1']?.quizScore, 100, 'Merge não pode rebaixar nota local');
  assert.equal(merged.srsCards['G3056']?.repetitions, 9, 'Merge adota o cartão SM-2 mais avançado');

  // Replace limpa e aplica exatamente o ficheiro
  await repo.importBackup(exported, 'replace');
  const replaced = await repo.loadSnapshot();
  assert.equal(replaced.srsCards['G3056']?.repetitions, 1);
  assert.equal(replaced.xpTotal, exported.data.userStats[0]?.xpTotal);

  db.close();
  other.db.close();
});
