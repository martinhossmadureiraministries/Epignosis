import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import Dexie from 'dexie';
import { INITIAL_LEXICON } from '../data/lexiconData';
import { SBLGNT_CORPUS } from '../data/sblgntCorpus';
import { ensureDatabaseSeeded, EpignosisDB } from './koineDb';

const createdNames: string[] = [];

function uniqueName(): string {
  const name = `koine-test-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  createdNames.push(name);
  return name;
}

afterEach(async () => {
  while (createdNames.length) {
    const name = createdNames.pop()!;
    await Dexie.delete(name);
  }
});

test('Dexie v2 -> v6 preserva progresso, traduções, jogos e unifica cartões por Strong', async () => {
  const name = uniqueName();

  // Simula instalação antiga exatamente com o schema v2 de produção
  const oldDb = new Dexie(name);
  oldDb.version(1).stores({
    verses: 'id, bookOrder, chapter, verse',
    lexicon: 'lemma, strongs, freqNT',
    srsCards: 'lemma, nextReview, repetitions',
    lessonProgress: 'lessonId, moduleId, completed',
    blindTranslations: 'verseId, updatedAt',
    gameStats: 'gameId, bestScore',
  });
  oldDb.version(2).stores({
    dailyActivity: 'dateKey, updatedAt',
  });
  await oldDb.open();

  await oldDb.table('lexicon').bulkPut([
    {
      lemma: 'λόγος',
      strongs: 'G3056',
      transliteration: 'logos',
      glossPt: 'palavra',
      definitionPt: 'definição antiga',
      pos: 'Substantivo',
      freqNT: 330,
      exampleRef: 'Jo 1:1',
      exampleGreek: 'ὁ λόγος',
    },
  ]);
  await oldDb.table('srsCards').bulkPut([
    { lemma: 'ὁ, ἡ, τό', strongs: 'G3588', repetitions: 3, interval: 6, easeFactor: 2.6, nextReview: 1000, lastReviewed: 500, lapses: 1 },
    { lemma: 'ὁ', strongs: 'G3588', repetitions: 1, interval: 1, easeFactor: 2.5, nextReview: 900, lapses: 0 },
    { lemma: 'λόγος', repetitions: 4, interval: 15, easeFactor: 2.7, nextReview: 2000, lastReviewed: 800, lapses: 2 },
  ]);
  await oldDb.table('lessonProgress').put({
    lessonId: 'm1-l1',
    moduleId: 'mod1',
    completed: true,
    quizScore: 100,
    completedAt: 12345,
  });
  await oldDb.table('blindTranslations').put({
    verseId: 'JHN.1.1',
    userText: 'No princípio era o Verbo',
    updatedAt: 999,
  });
  await oldDb.table('gameStats').put({
    gameId: 'word_search',
    bestScore: 140,
    plays: 5,
    lastPlayedAt: 777,
  });
  await oldDb.table('dailyActivity').put({
    dateKey: '2026-12-05',
    reviewsCount: 7,
    lessonsCompleted: 1,
    translationsSaved: 1,
    gamesPlayed: 2,
    updatedAt: 888,
  });
  oldDb.close();

  // Abre com o schema atual v6
  const db = new EpignosisDB(name);
  await ensureDatabaseSeeded(db);

  const articleCard = await db.srsCards.get('G3588');
  assert.ok(articleCard, 'Cartão G3588 deve existir');
  assert.equal(articleCard.repetitions, 3);
  assert.equal(articleCard.lastReviewed, 500);
  assert.equal(await db.srsCards.where('lemma').equals('ὁ').count(), 0, 'Duplicado "ὁ" deve ser fundido');

  const logosCard = await db.srsCards.get('G3056');
  assert.ok(logosCard, 'Cartão G3056 sem strongs antigo deve ser resolvido pelo léxico');
  assert.equal(logosCard.repetitions, 4);
  assert.equal(logosCard.interval, 15);
  assert.equal(logosCard.lapses, 2);

  const logosLex = await db.lexicon.get('G3056');
  assert.equal(logosLex?.definitionPt, INITIAL_LEXICON.find((e) => e.strongs === 'G3056')?.definitionPt);

  const lesson = await db.lessonProgress.get('m1-l1');
  assert.equal(lesson?.completed, true);
  assert.equal(lesson?.quizScore, 100);

  assert.equal((await db.blindTranslations.get('JHN.1.1'))?.userText, 'No princípio era o Verbo');
  assert.equal((await db.gameStats.get('word_search'))?.bestScore, 140);
  assert.equal((await db.dailyActivity.get('2026-12-05'))?.reviewsCount, 7);

  // Tabelas temporárias não podem permanecer no schema final
  assert.equal(db.tables.some((t) => t.name.startsWith('_legacy')), false);

  // Seed deve cobrir todo o léxico unificado e todo o corpus
  assert.equal(await db.lexicon.count(), INITIAL_LEXICON.length);
  assert.equal(await db.verses.count(), SBLGNT_CORPUS.length);
  assert.equal(await db.srsCards.count(), INITIAL_LEXICON.length);

  db.close();
});

test('Dexie v6 em instalação nova é idempotente e não duplica seeds', async () => {
  const name = uniqueName();
  const db = new EpignosisDB(name);
  await ensureDatabaseSeeded(db);
  await ensureDatabaseSeeded(db);

  assert.equal(await db.lexicon.count(), INITIAL_LEXICON.length);
  assert.equal(await db.verses.count(), SBLGNT_CORPUS.length);
  assert.equal(await db.srsCards.count(), INITIAL_LEXICON.length);

  const sampleVerse = await db.verses.get('JHN.1.1');
  assert.ok(sampleVerse);
  for (const token of sampleVerse.tokens) {
    assert.match(token.strongs, /^G[0-9]{1,5}$/);
    assert.ok(await db.lexicon.get(token.strongs), `Token ${token.lemma} (${token.strongs}) deve ter entrada léxica`);
  }

  db.close();
});
