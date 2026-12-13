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

test('últimos trechos de 1 João 2 e backups das cartas anteriores são independentes', async () => {
  const name = `one-john-2-end-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  try {
    await draft.save('2 João', '10-13');
    await draft.save('1 João início', '1jo-1-1-4');
    await draft.save('1 João mandamento', '1jo-2-7-11');
    const legacy = await progress.exportBackup();
    await draft.save('Mundo e palavra', '1jo-2-12-17');
    await draft.save('Verdade e confissão', '1jo-2-18-23');
    await draft.save('Permanecer', '1jo-2-24-29');
    const backup = await progress.exportBackup();
    assert.equal(backup.data.academyDrafts.length, legacy.data.academyDrafts.length + 3);
    assert.deepEqual(backup.data.xpLedger, legacy.data.xpLedger);
    assert.deepEqual(backup.data.academyProgress, legacy.data.academyProgress);
    assert.deepEqual(backup.data.srsCards, legacy.data.srsCards);
    await draft.save('alterado', '1jo-2-18-23');
    await progress.importBackup(parseAndValidateBackup(serializeBackup(backup)), 'replace');
    assert.equal(await draft.load('10-13'), '2 João');
    assert.equal(await draft.load('1jo-1-1-4'), '1 João início');
    assert.equal(await draft.load('1jo-2-7-11'), '1 João mandamento');
    assert.equal(await draft.load('1jo-2-12-17'), 'Mundo e palavra');
    assert.equal(await draft.load('1jo-2-18-23'), 'Verdade e confissão');
    assert.equal(await draft.load('1jo-2-24-29'), 'Permanecer');
    await progress.importBackup(legacy, 'replace');
    for (const id of ['1jo-2-12-17', '1jo-2-18-23', '1jo-2-24-29'] as const) assert.equal(await draft.load(id), '');
    assert.equal(await draft.load('1jo-2-7-11'), '1 João mandamento');
    assert.equal(await draft.load('10-13'), '2 João');
  } finally { db.close(); await Dexie.delete(name); }
});

test('quatro rascunhos de 1 João 3 são independentes e preservam backups anteriores', async () => {
  const name = `one-john-3-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  const ids = ['1jo-3-1-3', '1jo-3-4-10', '1jo-3-11-18', '1jo-3-19-24'] as const;
  try {
    await draft.save('anterior', '1jo-2-24-29');
    const legacy = await progress.exportBackup();
    for (const [i, id] of ids.entries()) await draft.save(`capítulo 3 ${i}`, id);
    const current = await progress.exportBackup();
    assert.equal(current.data.academyDrafts.length, legacy.data.academyDrafts.length + 4);
    assert.deepEqual(current.data.xpLedger, legacy.data.xpLedger);
    assert.deepEqual(current.data.academyProgress, legacy.data.academyProgress);
    assert.deepEqual(current.data.srsCards, legacy.data.srsCards);
    await draft.save('alterado', ids[0]);
    await progress.importBackup(parseAndValidateBackup(serializeBackup(current)), 'replace');
    for (const [i, id] of ids.entries()) assert.equal(await draft.load(id), `capítulo 3 ${i}`);
    assert.equal(await draft.load('1jo-2-24-29'), 'anterior');
    await progress.importBackup(legacy, 'replace');
    for (const id of ids) assert.equal(await draft.load(id), '');
    assert.equal(await draft.load('1jo-2-24-29'), 'anterior');
  } finally { db.close(); await Dexie.delete(name); }
});

test('rascunhos de 1 João 4 e restauro do backup mantêm dados anteriores', async () => {
  const name = `one-john-4-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  const ids = ['1jo-4-1-6', '1jo-4-7-12', '1jo-4-13-21'] as const;
  try {
    await draft.save('anterior', '1jo-3-19-24');
    await draft.save('outra carta', '1');
    const legacy = await progress.exportBackup();
    for (const [i, id] of ids.entries()) await draft.save(`capítulo 4 ${i}`, id);
    const current = await progress.exportBackup();
    assert.equal(current.data.academyDrafts.length, legacy.data.academyDrafts.length + 3);
    assert.deepEqual(current.data.xpLedger, legacy.data.xpLedger);
    assert.deepEqual(current.data.academyProgress, legacy.data.academyProgress);
    assert.deepEqual(current.data.srsCards, legacy.data.srsCards);
    await draft.save('alterado', ids[0]);
    await progress.importBackup(parseAndValidateBackup(serializeBackup(current)), 'replace');
    for (const [i, id] of ids.entries()) assert.equal(await draft.load(id), `capítulo 4 ${i}`);
    assert.equal(await draft.load('1jo-3-19-24'), 'anterior');
    assert.equal(await draft.load('1'), 'outra carta');
    await progress.importBackup(legacy, 'replace');
    for (const id of ids) assert.equal(await draft.load(id), '');
    assert.equal(await draft.load('1jo-3-19-24'), 'anterior');
  } finally { db.close(); await Dexie.delete(name); }
});

test('rascunhos de 1 João 5 mantêm independência e restauram backups antigos e novos', async () => {
  const name = `one-john-5-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  const ids = ['1jo-5-1-5', '1jo-5-6-12', '1jo-5-13-21'] as const;
  try {
    await draft.save('capítulo anterior', '1jo-4-13-21'); await draft.save('outra carta', '1');
    const legacy = await progress.exportBackup();
    for (const [i, id] of ids.entries()) await draft.save(`capítulo 5 ${i}`, id);
    const current = await progress.exportBackup();
    assert.equal(current.data.academyDrafts.length, legacy.data.academyDrafts.length + 3);
    assert.deepEqual(current.data.xpLedger, legacy.data.xpLedger);
    assert.deepEqual(current.data.academyProgress, legacy.data.academyProgress);
    assert.deepEqual(current.data.srsCards, legacy.data.srsCards);
    await draft.save('alterado', ids[0]);
    await progress.importBackup(parseAndValidateBackup(serializeBackup(current)), 'replace');
    for (const [i, id] of ids.entries()) assert.equal(await draft.load(id), `capítulo 5 ${i}`);
    assert.equal(await draft.load('1jo-4-13-21'), 'capítulo anterior'); assert.equal(await draft.load('1'), 'outra carta');
    await progress.importBackup(legacy, 'replace');
    for (const id of ids) assert.equal(await draft.load(id), '');
    assert.equal(await draft.load('1jo-4-13-21'), 'capítulo anterior');
  } finally { db.close(); await Dexie.delete(name); }
});

test('rascunhos de 3 João são independentes e restauro preserva backups antigos', async () => {
  const name = `three-john-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  const ids = ['3jo-1-1-4', '3jo-1-5-8', '3jo-1-9-15'] as const;
  try {
    await draft.save('1 João', '1jo-5-13-21'); await draft.save('2 João', '1');
    const legacy = await progress.exportBackup();
    for (const [i, id] of ids.entries()) await draft.save(`3 João ${i}`, id);
    const current = await progress.exportBackup();
    assert.equal(current.data.academyDrafts.length, legacy.data.academyDrafts.length + 3);
    assert.deepEqual(current.data.xpLedger, legacy.data.xpLedger);
    assert.deepEqual(current.data.academyProgress, legacy.data.academyProgress);
    assert.deepEqual(current.data.srsCards, legacy.data.srsCards);
    await draft.save('alterado', ids[0]);
    await progress.importBackup(parseAndValidateBackup(serializeBackup(current)), 'replace');
    for (const [i, id] of ids.entries()) assert.equal(await draft.load(id), `3 João ${i}`);
    assert.equal(await draft.load('1jo-5-13-21'), '1 João'); assert.equal(await draft.load('1'), '2 João');
    await progress.importBackup(legacy, 'replace');
    for (const id of ids) assert.equal(await draft.load(id), '');
    assert.equal(await draft.load('1jo-5-13-21'), '1 João'); assert.equal(await draft.load('1'), '2 João');
  } finally { db.close(); await Dexie.delete(name); }
});

test('Filemom tem rascunhos próprios e restaura backups das outras cartas', async () => {
  const name = `philemon-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  const ids = ['fm-1-1-7', 'fm-1-8-16', 'fm-1-17-25'] as const;
  try {
    await draft.save('1 João', '1jo-5-13-21'); await draft.save('2 João', '1'); await draft.save('3 João', '3jo-1-9-15');
    const legacy = await progress.exportBackup();
    for (const [i, id] of ids.entries()) await draft.save(`Filemom ${i}`, id);
    const current = await progress.exportBackup();
    assert.equal(current.data.academyDrafts.length, legacy.data.academyDrafts.length + 3);
    assert.deepEqual(current.data.xpLedger, legacy.data.xpLedger);
    assert.deepEqual(current.data.academyProgress, legacy.data.academyProgress);
    assert.deepEqual(current.data.srsCards, legacy.data.srsCards);
    await draft.save('alterado', ids[0]);
    await progress.importBackup(parseAndValidateBackup(serializeBackup(current)), 'replace');
    for (const [i, id] of ids.entries()) assert.equal(await draft.load(id), `Filemom ${i}`);
    assert.equal(await draft.load('1jo-5-13-21'), '1 João'); assert.equal(await draft.load('1'), '2 João'); assert.equal(await draft.load('3jo-1-9-15'), '3 João');
    await progress.importBackup(legacy, 'replace');
    for (const id of ids) assert.equal(await draft.load(id), '');
    assert.equal(await draft.load('3jo-1-9-15'), '3 João');
  } finally { db.close(); await Dexie.delete(name); }
});

test('Judas preserva rascunhos das cartas e backups anteriores sem alterar progresso', async () => {
  const name = `jude-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  const ids = ['jd-1-1-4', 'jd-1-5-7'] as const;
  try {
    await draft.save('Filemom', 'fm-1-17-25'); await draft.save('3 João', '3jo-1-9-15');
    const legacy = await progress.exportBackup();
    for (const [i, id] of ids.entries()) await draft.save(`Judas ${i}`, id);
    const current = await progress.exportBackup();
    assert.equal(current.data.academyDrafts.length, legacy.data.academyDrafts.length + 2);
    assert.deepEqual(current.data.xpLedger, legacy.data.xpLedger);
    assert.deepEqual(current.data.academyProgress, legacy.data.academyProgress);
    assert.deepEqual(current.data.srsCards, legacy.data.srsCards);
    await draft.save('alterado', ids[0]);
    await progress.importBackup(parseAndValidateBackup(serializeBackup(current)), 'replace');
    for (const [i, id] of ids.entries()) assert.equal(await draft.load(id), `Judas ${i}`);
    assert.equal(await draft.load('fm-1-17-25'), 'Filemom');
    await progress.importBackup(legacy, 'replace');
    for (const id of ids) assert.equal(await draft.load(id), '');
    assert.equal(await draft.load('fm-1-17-25'), 'Filemom'); assert.equal(await draft.load('3jo-1-9-15'), '3 João');
  } finally { db.close(); await Dexie.delete(name); }
});

test('novos trechos de Judas preservam rascunhos anteriores e backup v2', async () => {
  const name = `jude-more-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  const ids = ['jd-1-8-10', 'jd-1-11-13'] as const;
  try {
    await draft.save('Judas anterior', 'jd-1-5-7'); await draft.save('Filemom', 'fm-1-8-16');
    const legacy = await progress.exportBackup();
    for (const [i, id] of ids.entries()) await draft.save(`Judas novo ${i}`, id);
    const current = await progress.exportBackup();
    assert.equal(current.data.academyDrafts.length, legacy.data.academyDrafts.length + 2);
    assert.deepEqual(current.data.xpLedger, legacy.data.xpLedger);
    assert.deepEqual(current.data.academyProgress, legacy.data.academyProgress);
    assert.deepEqual(current.data.srsCards, legacy.data.srsCards);
    await draft.save('alterado', ids[0]);
    await progress.importBackup(parseAndValidateBackup(serializeBackup(current)), 'replace');
    for (const [i, id] of ids.entries()) assert.equal(await draft.load(id), `Judas novo ${i}`);
    assert.equal(await draft.load('jd-1-5-7'), 'Judas anterior');
    await progress.importBackup(legacy, 'replace');
    for (const id of ids) assert.equal(await draft.load(id), '');
    assert.equal(await draft.load('jd-1-5-7'), 'Judas anterior'); assert.equal(await draft.load('fm-1-8-16'), 'Filemom');
  } finally { db.close(); await Dexie.delete(name); }
});

test('últimos rascunhos de Judas restauram backups antigos sem alterar progresso', async () => {
  const name = `jude-final-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name);
  const progress = new DexieProgressRepository(db);
  const draft = new LetterDraftRepository(db);
  const ids = ['jd-1-14-16', 'jd-1-17-19', 'jd-1-20-23', 'jd-1-24-25'] as const;
  try {
    await draft.save('Judas anterior', 'jd-1-11-13'); await draft.save('Filemom', 'fm-1-17-25');
    const legacy = await progress.exportBackup();
    for (const [i, id] of ids.entries()) await draft.save(`Judas final ${i}`, id);
    const current = await progress.exportBackup();
    assert.equal(current.data.academyDrafts.length, legacy.data.academyDrafts.length + 4);
    assert.deepEqual(current.data.xpLedger, legacy.data.xpLedger);
    assert.deepEqual(current.data.academyProgress, legacy.data.academyProgress);
    assert.deepEqual(current.data.srsCards, legacy.data.srsCards);
    await draft.save('alterado', ids[0]);
    await progress.importBackup(parseAndValidateBackup(serializeBackup(current)), 'replace');
    for (const [i, id] of ids.entries()) assert.equal(await draft.load(id), `Judas final ${i}`);
    assert.equal(await draft.load('jd-1-11-13'), 'Judas anterior');
    await progress.importBackup(legacy, 'replace');
    for (const id of ids) assert.equal(await draft.load(id), '');
    assert.equal(await draft.load('jd-1-11-13'), 'Judas anterior'); assert.equal(await draft.load('fm-1-17-25'), 'Filemom');
  } finally { db.close(); await Dexie.delete(name); }
});

test('rascunho de 2 Pedro é independente e recuperável no backup sem afetar progresso', async () => {
  const name = `two-peter-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name); const progress = new DexieProgressRepository(db); const repo = new LetterDraftRepository(db);
  try {
    await repo.save('Rascunho de Judas', 'jd-1-1-4');
    const before = await progress.exportBackup();
    await repo.save('Rascunho de 2 Pedro', '2pe-1-1-4');
    await repo.save('Rascunho do crescimento', '2pe-1-5-11');
    await repo.save('Rascunho do testemunho', '2pe-1-12-21');
    await repo.save('Rascunho da advertência', '2pe-2-1-10');
    await repo.save('Rascunho das imagens', '2pe-2-11-22');
    await repo.save('Rascunho da promessa', '2pe-3-1-10');
    const beforeClosing = await progress.exportBackup();
    await repo.save('Rascunho do final', '2pe-3-11-18');
    const backup = await progress.exportBackup();
    assert.deepEqual(backup.data.xpLedger, before.data.xpLedger);
    assert.deepEqual(backup.data.srsCards, before.data.srsCards);
    assert.deepEqual(backup.data.academyProgress, before.data.academyProgress);
    await repo.save('Outra versão', '2pe-1-1-4');
    await repo.save('Outra versão do crescimento', '2pe-1-5-11');
    await repo.save('Outra versão do testemunho', '2pe-1-12-21');
    await repo.save('Outra versão da advertência', '2pe-2-1-10');
    await repo.save('Outra versão das imagens', '2pe-2-11-22');
    await repo.save('Outra versão da promessa', '2pe-3-1-10');
    await progress.importBackup(parseAndValidateBackup(serializeBackup(backup)), 'replace');
    assert.equal(await repo.load('2pe-1-1-4'), 'Rascunho de 2 Pedro');
    assert.equal(await repo.load('2pe-1-5-11'), 'Rascunho do crescimento');
    assert.equal(await repo.load('2pe-1-12-21'), 'Rascunho do testemunho');
    assert.equal(await repo.load('2pe-2-1-10'), 'Rascunho da advertência');
    assert.equal(await repo.load('2pe-2-11-22'), 'Rascunho das imagens');
    assert.equal(await repo.load('2pe-3-1-10'), 'Rascunho da promessa');
    assert.equal(await repo.load('jd-1-1-4'), 'Rascunho de Judas');
    assert.equal(await repo.load('2pe-3-11-18'), 'Rascunho do final');
    await progress.importBackup(beforeClosing, 'replace');
    assert.equal(await repo.load('2pe-3-11-18'), '');
    assert.equal(await repo.load('2pe-3-1-10'), 'Rascunho da promessa');
    await progress.importBackup(before, 'replace');
    assert.equal(await repo.load('2pe-1-1-4'), '');
    assert.equal(await repo.load('2pe-1-5-11'), '');
    assert.equal(await repo.load('2pe-1-12-21'), '');
    assert.equal(await repo.load('2pe-2-1-10'), '');
    assert.equal(await repo.load('2pe-2-11-22'), '');
    assert.equal(await repo.load('2pe-3-1-10'), '');
    assert.equal(await repo.load('jd-1-1-4'), 'Rascunho de Judas');
  } finally { db.close(); await Dexie.delete(name); }
});

test('rascunho de 1 Pedro é independente e compatível com backup anterior', async () => {
  const name = `first-peter-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name); const progress = new DexieProgressRepository(db); const repo = new LetterDraftRepository(db);
  try {
    await repo.save('Final de 2 Pedro', '2pe-3-11-18');
    const before = await progress.exportBackup();
    await repo.save('Esperança viva', '1pe-1-1-5');
    const beforeFaith = await progress.exportBackup();
    await repo.save('Fé e alegria', '1pe-1-6-12');
    const beforeHoliness = await progress.exportBackup();
    await repo.save('Esperança e conduta', '1pe-1-13-21');
    const backup = await progress.exportBackup();
    assert.equal(backup.data.academyDrafts.length, before.data.academyDrafts.length + 3);
    assert.deepEqual(backup.data.xpLedger, before.data.xpLedger);
    assert.deepEqual(backup.data.srsCards, before.data.srsCards);
    assert.deepEqual(backup.data.academyProgress, before.data.academyProgress);
    await repo.save('alterado', '1pe-1-1-5');
    await repo.save('outra versão', '1pe-1-6-12');
    await repo.save('mudança', '1pe-1-13-21');
    await progress.importBackup(parseAndValidateBackup(serializeBackup(backup)), 'replace');
    assert.equal(await repo.load('1pe-1-1-5'), 'Esperança viva');
    assert.equal(await repo.load('1pe-1-6-12'), 'Fé e alegria');
    assert.equal(await repo.load('1pe-1-13-21'), 'Esperança e conduta');
    assert.equal(await repo.load('2pe-3-11-18'), 'Final de 2 Pedro');
    await progress.importBackup(beforeHoliness, 'replace');
    assert.equal(await repo.load('1pe-1-13-21'), '');
    assert.equal(await repo.load('1pe-1-6-12'), 'Fé e alegria');
    await progress.importBackup(beforeFaith, 'replace');
    assert.equal(await repo.load('1pe-1-6-12'), '');
    assert.equal(await repo.load('1pe-1-1-5'), 'Esperança viva');
    await progress.importBackup(before, 'replace');
    assert.equal(await repo.load('1pe-1-1-5'), '');
    assert.equal(await repo.load('2pe-3-11-18'), 'Final de 2 Pedro');
  } finally { db.close(); await Dexie.delete(name); }
});


test('rascunhos novos de 1 Pedro 1–2 preservam os anteriores e o backup v2', async () => {
  const name = `first-peter-ch2-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name); const progress = new DexieProgressRepository(db); const repo = new LetterDraftRepository(db);
  const ids = ['1pe-1-22-25', '1pe-2-1-10', '1pe-2-11-17', '1pe-2-18-25'] as const;
  try {
    await repo.save('1 Pedro anterior', '1pe-1-13-21');
    await repo.save('2 Pedro anterior', '2pe-3-11-18');
    const previous = await progress.exportBackup();
    for (const [i, id] of ids.entries()) await repo.save(`Novo rascunho ${i}`, id);
    const backup = await progress.exportBackup();
    assert.equal(backup.data.academyDrafts.length, previous.data.academyDrafts.length + 4);
    assert.deepEqual(backup.data.xpLedger, previous.data.xpLedger);
    assert.deepEqual(backup.data.srsCards, previous.data.srsCards);
    assert.deepEqual(backup.data.academyProgress, previous.data.academyProgress);
    for (const id of ids) await repo.save('alterado', id);
    await progress.importBackup(parseAndValidateBackup(serializeBackup(backup)), 'replace');
    for (const [i, id] of ids.entries()) assert.equal(await repo.load(id), `Novo rascunho ${i}`);
    assert.equal(await repo.load('1pe-1-13-21'), '1 Pedro anterior');
    assert.equal(await repo.load('2pe-3-11-18'), '2 Pedro anterior');
    await progress.importBackup(previous, 'replace');
    for (const id of ids) assert.equal(await repo.load(id), '');
    assert.equal(await repo.load('1pe-1-13-21'), '1 Pedro anterior');
    assert.equal(await repo.load('2pe-3-11-18'), '2 Pedro anterior');
  } finally { db.close(); await Dexie.delete(name); }
});


test('cinco rascunhos de 1 Pedro 3–4 preservam os anteriores e restauram backups', async () => {
  const name = `first-peter-3-4-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name); const progress = new DexieProgressRepository(db); const repo = new LetterDraftRepository(db);
  const ids = ['1pe-3-1-7', '1pe-3-8-17', '1pe-3-18-22', '1pe-4-1-11', '1pe-4-12-19'] as const;
  try {
    await repo.save('Anterior 1 Pedro', '1pe-2-18-25'); await repo.save('Anterior 2 Pedro', '2pe-3-11-18');
    const previous = await progress.exportBackup();
    for (const [i, id] of ids.entries()) await repo.save(`Novo ${i}`, id);
    const backup = await progress.exportBackup();
    assert.equal(backup.data.academyDrafts.length, previous.data.academyDrafts.length + 5);
    assert.deepEqual(backup.data.xpLedger, previous.data.xpLedger);
    assert.deepEqual(backup.data.srsCards, previous.data.srsCards);
    assert.deepEqual(backup.data.academyProgress, previous.data.academyProgress);
    for (const id of ids) await repo.save('alterado', id);
    await progress.importBackup(parseAndValidateBackup(serializeBackup(backup)), 'replace');
    for (const [i, id] of ids.entries()) assert.equal(await repo.load(id), `Novo ${i}`);
    assert.equal(await repo.load('1pe-2-18-25'), 'Anterior 1 Pedro');
    await progress.importBackup(previous, 'replace');
    for (const id of ids) assert.equal(await repo.load(id), '');
    assert.equal(await repo.load('1pe-2-18-25'), 'Anterior 1 Pedro');
    assert.equal(await repo.load('2pe-3-11-18'), 'Anterior 2 Pedro');
  } finally { db.close(); await Dexie.delete(name); }
});

test('rascunhos de 1 Pedro 5 preservam anteriores, progresso e backup', async () => {
  const name = `first-peter-5-${Date.now()}-${Math.random()}`;
  const db = new EpignosisDB(name); const progress = new DexieProgressRepository(db); const repo = new LetterDraftRepository(db);
  const ids = ['1pe-5-1-7', '1pe-5-8-14'] as const;
  try {
    await repo.save('Anterior', '1pe-4-12-19'); const previous = await progress.exportBackup();
    for (const [i, id] of ids.entries()) await repo.save(`Novo ${i}`, id);
    const backup = await progress.exportBackup();
    assert.equal(backup.data.academyDrafts.length, previous.data.academyDrafts.length + 2);
    assert.deepEqual(backup.data.xpLedger, previous.data.xpLedger); assert.deepEqual(backup.data.srsCards, previous.data.srsCards); assert.deepEqual(backup.data.academyProgress, previous.data.academyProgress);
    for (const id of ids) await repo.save('alterado', id);
    await progress.importBackup(parseAndValidateBackup(serializeBackup(backup)), 'replace');
    for (const [i, id] of ids.entries()) assert.equal(await repo.load(id), `Novo ${i}`);
    assert.equal(await repo.load('1pe-4-12-19'), 'Anterior');
    await progress.importBackup(previous, 'replace');
    for (const id of ids) assert.equal(await repo.load(id), '');
    assert.equal(await repo.load('1pe-4-12-19'), 'Anterior');
  } finally { db.close(); await Dexie.delete(name); }
});
