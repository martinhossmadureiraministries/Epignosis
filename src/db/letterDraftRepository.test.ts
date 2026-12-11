import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import Dexie from 'dexie';
import { EpignosisDB } from './koineDb';
import { DexieProgressRepository } from '../repositories/progressRepository';
import { LetterDraftRepository } from '../repositories/letterDraftRepository';
import { parseAndValidateBackup, serializeBackup } from '../lib/backup';

test('rascunho da carta sobrevive a backup e reposição sem alterar XP, lições ou cartões', async () => {
  const name = `letter-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  try {
    const before = await progress.exportBackup();
    assert.equal(await draft.load(), '');
    await draft.save('O ancião à senhora eleita');
    await draft.save('O presbítero à senhora eleita');
    const legacy = await progress.exportBackup();
    assert.equal(await draft.load('2-3'), '');
    await draft.save('Por causa da verdade', '2-3');
    assert.equal(await draft.load(), 'O presbítero à senhora eleita');
    assert.equal(await draft.load('2-3'), 'Por causa da verdade');
    const beforeThird = await progress.exportBackup();
    assert.equal(await draft.load('4-6'), '');
    await draft.save('Alegria e amor', '4-6');
    assert.equal(await draft.load('2-3'), 'Por causa da verdade');
    const beforeFourth = await progress.exportBackup();
    assert.equal(await draft.load('7-9'), '');
    await draft.save('Vede e permanecei', '7-9');
    assert.equal(await draft.load('4-6'), 'Alegria e amor');
    const beforeFifth = await progress.exportBackup();
    assert.equal(await draft.load('10-13'), '');
    await draft.save('Até nos vermos', '10-13');
    assert.equal(await draft.load('7-9'), 'Vede e permanecei');
    const exported = await progress.exportBackup();
    assert.equal(exported.data.academyDrafts.length, before.data.academyDrafts.length + 5);
    assert.deepEqual(exported.data.xpLedger, before.data.xpLedger);
    assert.deepEqual(exported.data.academyProgress, before.data.academyProgress);
    assert.deepEqual(exported.data.srsCards, before.data.srsCards);
    const parsed = parseAndValidateBackup(serializeBackup(exported));
    await draft.save('Texto alterado');
    await progress.importBackup(parsed, 'replace');
    assert.equal(await draft.load(), 'O presbítero à senhora eleita');
    assert.equal(await draft.load('2-3'), 'Por causa da verdade');
    assert.equal(await draft.load('4-6'), 'Alegria e amor');
    assert.equal(await draft.load('7-9'), 'Vede e permanecei');
    assert.equal(await draft.load('10-13'), 'Até nos vermos');
    await progress.importBackup(beforeFifth, 'replace');
    assert.equal(await draft.load('7-9'), 'Vede e permanecei');
    assert.equal(await draft.load('10-13'), '', 'backup anterior ao fecho continua válido');
    await progress.importBackup(beforeFourth, 'replace');
    assert.equal(await draft.load('4-6'), 'Alegria e amor');
    assert.equal(await draft.load('7-9'), '', 'backup anterior aos vv. 7–9 continua válido');
    await progress.importBackup(beforeThird, 'replace');
    assert.equal(await draft.load('2-3'), 'Por causa da verdade');
    assert.equal(await draft.load('4-6'), '', 'backup anterior aos vv. 4–6 continua válido');
    await progress.importBackup(legacy, 'replace');
    assert.equal(await draft.load(), 'O presbítero à senhora eleita');
    assert.equal(await draft.load('2-3'), '', 'backup anterior não fabrica rascunho da saudação');
    assert.deepEqual((await progress.exportBackup()).data.xpLedger, before.data.xpLedger);
  } finally { db.close(); await Dexie.delete(name); }
});

test('rascunhos das duas cartas são independentes e compatíveis com backups anteriores', async () => {
  const name = `letters-two-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  try {
    await draft.save('2 João: saudação', '1');
    await draft.save('2 João: despedida', '10-13');
    const legacy = await progress.exportBackup();
    await draft.save('1 João: palavra da vida', '1jo-1-1-4');
    await draft.save('1 João: luz', '1jo-1-5-7');
    await draft.save('1 João: verdade', '1jo-1-8-10');
    const backup = await progress.exportBackup();
    assert.equal(backup.data.academyDrafts.length, legacy.data.academyDrafts.length + 3);
    assert.deepEqual(backup.data.xpLedger, legacy.data.xpLedger);
    assert.deepEqual(backup.data.academyProgress, legacy.data.academyProgress);
    assert.deepEqual(backup.data.srsCards, legacy.data.srsCards);
    await draft.save('alterado', '1jo-1-5-7');
    await progress.importBackup(parseAndValidateBackup(serializeBackup(backup)), 'replace');
    assert.equal(await draft.load('1'), '2 João: saudação');
    assert.equal(await draft.load('10-13'), '2 João: despedida');
    assert.equal(await draft.load('1jo-1-1-4'), '1 João: palavra da vida');
    assert.equal(await draft.load('1jo-1-5-7'), '1 João: luz');
    assert.equal(await draft.load('1jo-1-8-10'), '1 João: verdade');
    await progress.importBackup(legacy, 'replace');
    assert.equal(await draft.load('1'), '2 João: saudação');
    assert.equal(await draft.load('10-13'), '2 João: despedida');
    for (const section of ['1jo-1-1-4', '1jo-1-5-7', '1jo-1-8-10'] as const) assert.equal(await draft.load(section), '');
  } finally { db.close(); await Dexie.delete(name); }
});

test('rascunhos de 1 João 2 preservam os rascunhos de capítulos e cartas anteriores', async () => {
  const name = `one-john-2-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  try {
    await draft.save('2 João', '1');
    await draft.save('1 João capítulo 1', '1jo-1-8-10');
    const legacy = await progress.exportBackup();
    await draft.save('Conhecer e permanecer', '1jo-2-1-6');
    await draft.save('Mandamento e luz', '1jo-2-7-11');
    const current = await progress.exportBackup();
    assert.equal(current.data.academyDrafts.length, legacy.data.academyDrafts.length + 2);
    assert.deepEqual(current.data.xpLedger, legacy.data.xpLedger);
    assert.deepEqual(current.data.academyProgress, legacy.data.academyProgress);
    assert.deepEqual(current.data.srsCards, legacy.data.srsCards);
    await draft.save('mudança', '1jo-2-1-6');
    await progress.importBackup(parseAndValidateBackup(serializeBackup(current)), 'replace');
    assert.equal(await draft.load('1jo-2-1-6'), 'Conhecer e permanecer');
    assert.equal(await draft.load('1jo-2-7-11'), 'Mandamento e luz');
    assert.equal(await draft.load('1jo-1-8-10'), '1 João capítulo 1');
    assert.equal(await draft.load('1'), '2 João');
    await progress.importBackup(legacy, 'replace');
    assert.equal(await draft.load('1jo-2-1-6'), '');
    assert.equal(await draft.load('1jo-2-7-11'), '');
    assert.equal(await draft.load('1jo-1-8-10'), '1 João capítulo 1');
  } finally { db.close(); await Dexie.delete(name); }
});
