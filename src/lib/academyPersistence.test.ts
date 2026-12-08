import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import Dexie from 'dexie';
import { GR101_U1_L1 } from '../data/academy';
import { ensureDatabaseSeeded, EpignosisDB } from '../db/koineDb';
import { DexieProgressRepository } from '../repositories/progressRepository';
import { AcademyRepository } from '../repositories/academyRepository';
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  BACKUP_VERSION_V1,
  parseAndValidateBackup,
  serializeBackup,
  summarizeBackup,
  type BackupPayloadV1,
} from './backup';
import { scoreAssessment } from './academy/engine';
import { collectChapterRareWords, isSrsLemmaMastered, shouldAutoGloss } from './academy/reader';
import type { NtVerse } from './morphGntParser';

const names: string[] = [];
function makeName(): string {
  const n = `academy-test-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  names.push(n);
  return n;
}

afterEach(async () => {
  while (names.length) await Dexie.delete(names.pop()!);
});

function allRightAnswers(): Record<string, number> {
  return Object.fromEntries(GR101_U1_L1.blocks.avaliacao.items.map((i) => [i.id, i.correctIndex]));
}

test('Dexie v8 é aditiva: dados v1–v7 permanecem intactos e surgem as 5 tabelas da Academia/Bancada', async () => {
  const name = makeName();
  const a = new EpignosisDB(name);
  await ensureDatabaseSeeded(a);
  await a.lessonProgress.put({ lessonId: 'm1-l1', moduleId: 'mod1', completed: true, quizScore: 100, completedAt: 10 });
  await a.blindTranslations.put({ verseId: 'JHN.1.1', userText: 'No princípio era o Verbo', updatedAt: 20, selfScore: 5 });
  const beforeSrs = await a.srsCards.count();
  const beforeLex = await a.lexicon.count();
  await a.close();

  const b = new EpignosisDB(name);
  await ensureDatabaseSeeded(b);
  const tableNames = b.tables.map((t) => t.name);
  for (const t of ['academyProgress', 'competencyMastery', 'academyDrafts', 'notebookEntries', 'readerProfile']) {
    assert.ok(tableNames.includes(t), `tabela ${t} criada`);
  }
  assert.equal((await b.lessonProgress.get('m1-l1'))?.quizScore, 100);
  assert.equal((await b.blindTranslations.get('JHN.1.1'))?.userText, 'No princípio era o Verbo');
  assert.equal(await b.srsCards.count(), beforeSrs);
  assert.equal(await b.lexicon.count(), beforeLex);
  assert.equal(await b.academyProgress.count(), 0);
  await b.close();
});

test('AcademyRepository: SM-2 idempotente, rascunhos, gate de remediação e XP único na economia existente', async () => {
  const target = new EpignosisDB(makeName());
  const progress = new DexieProgressRepository(target);
  const repo = new AcademyRepository(target, progress);

  const first = await repo.addLemmasToSrs(GR101_U1_L1);
  assert.equal(first.added + first.alreadyPresent, 12);
  const card = await target.srsCards.get('G32');
  await target.srsCards.put({ ...card!, repetitions: 5, interval: 21 });
  const second = await repo.addLemmasToSrs(GR101_U1_L1);
  assert.equal(second.added, 0);
  assert.equal(second.alreadyPresent, 12);
  assert.equal((await target.srsCards.get('G32'))?.repetitions, 5, 'não reinicia SM-2 existente');

  await repo.saveDraft(GR101_U1_L1, 'grToPt', 'w-gp1', 'No princípio existia o Verbo.');
  await repo.markBlockDone(GR101_U1_L1, 'objetivos');
  await repo.setReadAloudCheck(GR101_U1_L1, 'ra5', 3);
  await repo.saveWorkbookSelfScore(GR101_U1_L1, 'w-gp1', 100);
  const st = await repo.loadLessonState(GR101_U1_L1);
  assert.equal(st.drafts['grToPt:w-gp1']?.text, 'No princípio existia o Verbo.');
  assert.deepEqual(st.record.completedBlocks, ['objetivos']);
  assert.equal(st.record.readAloudChecks.ra5, 3);

  // 13/14 com falha em a3 (γ nasal): sem check não conclui; com check correto conclui e dá XP uma única vez
  const a3 = GR101_U1_L1.blocks.avaliacao.items.find((i) => i.id === 'a3')!;
  const answers = { ...allRightAnswers(), a3: (a3.correctIndex + 1) % a3.options.length };
  const result = scoreAssessment(GR101_U1_L1, answers);
  const blocked = await repo.submitAssessment(GR101_U1_L1, result, new Set());
  assert.equal(blocked.record.completed, false);
  assert.equal(blocked.xpAwarded, 0);

  const check = result.needsRemediation[0]!.check!;
  const passed = await repo.submitAssessment(GR101_U1_L1, result, new Set(['gr101.phon.gamma_nasal']), {
    [check.id]: check.correctIndex,
  });
  assert.equal(passed.record.completed, true);
  assert.equal(passed.record.mastered, true);
  assert.ok(passed.xpAwarded >= 40, `XP de conclusão atribuído (${passed.xpAwarded})`);
  const xpAfter = (await target.userStats.get('singleton'))?.xpTotal ?? 0;

  const perfect = await repo.submitAssessment(GR101_U1_L1, scoreAssessment(GR101_U1_L1, allRightAnswers()), new Set());
  assert.equal(perfect.xpAwarded, 20, 'bónus único de 100% (+20 XP) quando a 1.ª conclusão foi 93%');
  const xpAfterPerfect = (await target.userStats.get('singleton'))?.xpTotal ?? 0;
  assert.equal(xpAfterPerfect, xpAfter + 20);
  const repeat = await repo.submitAssessment(GR101_U1_L1, scoreAssessment(GR101_U1_L1, allRightAnswers()), new Set());
  assert.equal(repeat.xpAwarded, 0, 'refazer não duplica XP de conclusão nem bónus');
  assert.equal((await target.userStats.get('singleton'))?.xpTotal, xpAfterPerfect);
  assert.equal((await target.lessonProgress.get(GR101_U1_L1.id))?.completed, true);
  assert.equal((await target.competencyMastery.get('gr101.phon.gamma_nasal'))?.masteryPct, 97, 'EWMA: 50 → 80 (check) → 92 → 97');
  await target.close();
});

test('Backup v2: roundtrip completo, migração v1→v2 e Merge/Replace com snapshot de segurança', async () => {
  const target = new EpignosisDB(makeName());
  const progress = new DexieProgressRepository(target);
  const repo = new AcademyRepository(target, progress);

  await repo.saveDraft(GR101_U1_L1, 'ptToGr', 'w-pg2', 'ὁ θεὸς φῶς ἐστιν');
  await repo.saveNotebookEntry({ entryId: 'n1', title: 'ἦν vs. ἐστιν', bodyPt: 'ἦν imperfeito; ἐστιν presente.', refId: 'JHN.1.1', tags: ['εἰμί'] });
  await repo.saveReaderProfile({ stage: 'year1', thresholdFreq: 30, trackBookOrder: 62, trackChapter: 1 });
  await repo.submitAssessment(GR101_U1_L1, scoreAssessment(GR101_U1_L1, allRightAnswers()), new Set());

  const exported = await progress.exportBackup({ pronunciation: 'erasmian' });
  assert.equal(exported.version, BACKUP_VERSION);
  assert.equal(exported.data.academyProgress.length, 1);
  assert.equal(exported.data.academyDrafts.length, 1);
  assert.equal(exported.data.notebookEntries.length, 1);

  const parsed = parseAndValidateBackup(serializeBackup(exported));
  assert.equal(parsed.version, 2);
  const sum = summarizeBackup(parsed);
  assert.equal(sum.academyLessons, 1);
  assert.equal(sum.notes, 1);
  assert.ok(sum.competenciesMastered >= 7);

  // v1 antigo continua válido e é normalizado para v2 com coleções vazias
  const v1: BackupPayloadV1 = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION_V1,
    appId: 'ao.martinhossmadureira.epignosiskoine',
    exportedAt: '2026-12-01T00:00:00.000Z',
    data: {
      lexicon: [], verses: [], srsCards: [],
      lessonProgress: [{ lessonId: 'm1-l1', moduleId: 'mod1', completed: true, quizScore: 80, completedAt: 5 }],
      blindTranslations: [], gameStats: [], gameRuns: [], xpLedger: [], dailyChallenges: [], dailyActivity: [], userStats: [],
    },
  };
  const migrated = parseAndValidateBackup(serializeBackup(v1));
  assert.equal(migrated.version, 2);
  assert.equal(migrated.migratedFrom, 1);
  assert.deepEqual(migrated.data.academyProgress, []);
  assert.equal(summarizeBackup(migrated).sourceVersion, 1);
  assert.throws(
    () => parseAndValidateBackup(JSON.stringify({ ...exported, data: { ...exported.data, competencyMastery: [{ competencyId: 'x', masteryPct: 140 }] } })),
    /competencyMastery corrompido/,
  );

  // Merge não reduz domínio nem apaga nota local
  await repo.saveNotebookEntry({ entryId: 'n2', title: 'Gama nasal', bodyPt: 'γγ → [ŋɡ]', tags: ['fonética'] });
  const lower = structuredClone(exported);
  lower.data.academyProgress[0]!.bestOverallPct = 80;
  lower.data.academyProgress[0]!.completed = false;
  lower.data.competencyMastery = lower.data.competencyMastery.map((c) => ({ ...c, masteryPct: 20 }));
  const { safetySnapshot } = await progress.importBackup(lower, 'merge');
  assert.equal(safetySnapshot.data.notebookEntries.length, 2);
  assert.equal((await target.academyProgress.get(GR101_U1_L1.id))?.completed, true);
  assert.equal((await target.academyProgress.get(GR101_U1_L1.id))?.bestOverallPct, 100);
  const vowelMastery = await target.competencyMastery.get('gr101.phon.vowels');
  assert.ok(vowelMastery);
  assert.equal(vowelMastery.masteryPct, 100, 'merge preserva o maior domínio');

  // Replace restaura exatamente o snapshot exportado
  await progress.importBackup(exported, 'replace');
  assert.equal(await target.notebookEntries.count(), 1);
  assert.equal((await target.academyProgress.get(GR101_U1_L1.id))?.bestOverallPct, 100);
  assert.equal((await target.readerProfile.get('singleton'))?.trackBookOrder, 62);
  await target.close();
});

test('Reader\'s Edition: glosa <limiar OU não dominado no SM-2; pré-estudo agrega palavras raras do capítulo', () => {
  const common = { strongs: 'G3056', freqNT: 330 };
  assert.equal(shouldAutoGloss(common, { thresholdFreq: 30, srsCards: {} }), true, 'não dominado no SM-2 → glosa');
  const mastered = { strongs: 'G3056', lemma: 'λόγος', repetitions: 3, interval: 7, easeFactor: 2.5, nextReview: 0, lapses: 0 };
  assert.equal(isSrsLemmaMastered(mastered), true);
  assert.equal(shouldAutoGloss(common, { thresholdFreq: 30, srsCards: { G3056: mastered } }), false);
  const rare = { strongs: 'G4698', freqNT: 11 };
  assert.equal(shouldAutoGloss(rare, { thresholdFreq: 30, srsCards: { G4698: { ...mastered, strongs: 'G4698' } } }), true, 'abaixo do limiar → sempre glosa');
  assert.equal(shouldAutoGloss({ strongs: 'G1651', freqNT: 17 }, { thresholdFreq: 12, srsCards: { G1651: { ...mastered, strongs: 'G1651' } } }), false);

  const verse: NtVerse = {
    id: 'LUK.1.78', book: 'Lucas', bookOrder: 42, chapter: 1, verse: 78, refLabel: 'Lucas 1:78',
    greekText: 'διὰ σπλάγχνα ἐλέους θεοῦ ἡμῶν', literalPt: '', almeidaPt: '',
    tokens: [
      { surface: 'σπλάγχνα', lemma: 'σπλάγχνον', morphCode: 'N-APN', pos: 'Substantivo', parsingLabel: '', strongs: 'G4698', freqNT: 11, glossPt: 'entranhas, compaixão', lexiconDef: '' },
      { surface: 'θεοῦ', lemma: 'θεός', morphCode: 'N-GSM', pos: 'Substantivo', parsingLabel: '', strongs: 'G2316', freqNT: 1307, glossPt: 'Deus', lexiconDef: '' },
      { surface: 'σπλάγχνα', lemma: 'σπλάγχνον', morphCode: 'N-APN', pos: 'Substantivo', parsingLabel: '', strongs: 'G4698', freqNT: 11, glossPt: 'entranhas, compaixão', lexiconDef: '' },
    ],
  };
  const rareWords = collectChapterRareWords([verse], 30);
  assert.equal(rareWords.length, 1);
  assert.equal(rareWords[0]!.strongs, 'G4698');
  assert.equal(rareWords[0]!.chapterCount, 2);
  assert.deepEqual(rareWords[0]!.verseIds, ['LUK.1.78']);
});
