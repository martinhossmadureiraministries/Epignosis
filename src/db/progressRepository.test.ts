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

test('seleção contextual de 2 João reutiliza cartão e backup sem reiniciar nem atribuir XP', async () => {
  const { db, repo } = makeRepo();
  const token = { lemma: 'ἀλήθεια', strongs: 'G225', glossPt: 'verdade', lexiconDef: 'verdade', pos: 'substantivo', freqNT: 109, surface: 'ἀληθείᾳ', exampleRef: '2 Jo 1:1' };
  const initial = await repo.addWordToSrs(token);
  const learned = await repo.reviewSrsCard(initial, 5, 2000);
  const before = await repo.exportBackup();
  const same = await repo.addWordToSrs(token);
  assert.deepEqual(same, learned);
  assert.deepEqual(await db.srsCards.get('G225'), learned);
  assert.deepEqual((await repo.exportBackup()).data, before.data);
  const next = await repo.addWordToSrs({ ...token, lemma: 'ἀγαπάω', strongs: 'G25', surface: 'ἀγαπῶ', glossPt: 'amar' });
  const backup = await repo.exportBackup();
  assert.deepEqual(backup.data.xpLedger, before.data.xpLedger);
  assert.deepEqual(backup.data.academyProgress, before.data.academyProgress);
  assert.equal(backup.data.srsCards.filter(c => c.strongs === 'G25').length, 1);
  await repo.importBackup(parseAndValidateBackup(serializeBackup(backup)), 'replace');
  assert.deepEqual(await db.srsCards.get('G225'), learned); assert.deepEqual(await db.srsCards.get('G25'), next);
  db.close();
});

test('vocabulário de 1 João partilha cartões com 2 João e preserva backups', async () => {
  const { db, repo } = makeRepo();
  const token = { lemma: 'ἀγαπάω', strongs: 'G25', glossPt: 'amar', lexiconDef: 'amar', pos: 'verbo', freqNT: 143, surface: 'ἀγαπῶ', exampleRef: '2 Jo 1:1' };
  const previous = await repo.exportBackup();
  const card = await repo.addWordToSrs(token);
  const learned = await repo.reviewSrsCard(card, 5, 2000);
  const beforeAdd = await repo.exportBackup();
  const reused = await repo.addWordToSrs({ ...token, surface: 'ἀγαπῶμεν', exampleRef: '1 Jo 4:19' });
  assert.deepEqual(reused, learned);
  assert.deepEqual((await repo.exportBackup()).data, beforeAdd.data);
  const backup = await repo.exportBackup();
  assert.equal(backup.data.srsCards.filter(c => c.strongs === 'G25').length, 1);
  await repo.importBackup(parseAndValidateBackup(serializeBackup(backup)), 'replace');
  assert.deepEqual(await db.srsCards.get('G25'), learned);
  await repo.importBackup(previous, 'replace');
  assert.deepEqual(await db.srsCards.get('G25'), previous.data.srsCards.find(c => c.strongs === 'G25'));
  db.close();
});

test('Pedro e 1 João partilham o cartão da fé e preservam histórico e backups', async () => {
  const { db, repo } = makeRepo();
  const entry = { lemma: 'πίστις', strongs: 'G4102', glossPt: 'fé', lexiconDef: 'fé', pos: 'substantivo', freqNT: 243, surface: 'πίστις', exampleRef: '1 Jo 5:4' };
  const previous = await repo.exportBackup();
  const card = await repo.addWordToSrs(entry);
  const learned = await repo.reviewSrsCard(card, 4, 2000);
  const before = await repo.exportBackup();
  assert.deepEqual(await repo.addWordToSrs({ ...entry, surface: 'πίστεως', exampleRef: '1 Pe 1:7' }), learned);
  assert.deepEqual(await repo.addWordToSrs({ ...entry, surface: 'πίστει', exampleRef: '2 Pe 1:5' }), learned);
  const backup = await repo.exportBackup();
  assert.deepEqual(backup.data, before.data);
  assert.equal(backup.data.srsCards.filter(c => c.strongs === 'G4102').length, 1);
  await repo.importBackup(parseAndValidateBackup(serializeBackup(backup)), 'replace');
  assert.deepEqual(await db.srsCards.get('G4102'), learned);
  await repo.importBackup(previous, 'replace');
  assert.deepEqual(await db.srsCards.get('G4102'), previous.data.srsCards.find(c => c.strongs === 'G4102'));
  db.close();
});
