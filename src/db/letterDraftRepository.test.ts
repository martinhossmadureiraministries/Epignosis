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
    const exported = await progress.exportBackup();
    assert.equal(exported.data.academyDrafts.length, before.data.academyDrafts.length + 1);
    assert.deepEqual(exported.data.xpLedger, before.data.xpLedger);
    assert.deepEqual(exported.data.academyProgress, before.data.academyProgress);
    assert.deepEqual(exported.data.srsCards, before.data.srsCards);
    const parsed = parseAndValidateBackup(serializeBackup(exported));
    await draft.save('Texto alterado');
    await progress.importBackup(parsed, 'replace');
    assert.equal(await draft.load(), 'O presbítero à senhora eleita');
    assert.deepEqual((await progress.exportBackup()).data.xpLedger, before.data.xpLedger);
  } finally { db.close(); await Dexie.delete(name); }
});
