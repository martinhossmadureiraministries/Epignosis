import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import Dexie from 'dexie';
import { INITIAL_LEXICON } from '../data/lexiconData';
import { CURATED_LEXICON } from '../data/curatedLexicon';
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

  // Seed cobre os 546 lemas curados em PT; os 7.927 versículos NUNCA entram no Dexie
  assert.equal(await db.lexicon.count(), CURATED_LEXICON.length);
  assert.equal(await db.verses.count(), SBLGNT_CORPUS.length);
  assert.equal(await db.srsCards.count(), CURATED_LEXICON.length);

  db.close();
});

test('Dexie v7 em instalação nova é idempotente: 546 curados PT com frequência real e apenas 15 versículos no Dexie', async () => {
  const name = uniqueName();
  const db = new EpignosisDB(name);
  await ensureDatabaseSeeded(db);
  await ensureDatabaseSeeded(db);

  assert.equal(CURATED_LEXICON.length, 546);
  assert.equal(await db.lexicon.count(), CURATED_LEXICON.length);
  assert.equal(await db.verses.count(), SBLGNT_CORPUS.length);
  assert.equal(await db.srsCards.count(), CURATED_LEXICON.length);

  // Frequência real contada nos 137.554 tokens do SBLGNT/MorphGNT
  assert.equal((await db.lexicon.get('G3588'))?.freqNT, 19769);
  assert.equal((await db.lexicon.get('G2532'))?.freqNT, 8973);
  assert.equal((await db.lexicon.get('G3056'))?.freqNT, 330);

  const sampleVerse = await db.verses.get('JHN.1.1');
  assert.ok(sampleVerse);
  for (const token of sampleVerse.tokens) {
    assert.match(token.strongs, /^G[0-9]{1,5}$/);
    assert.ok(await db.lexicon.get(token.strongs), `Token ${token.lemma} (${token.strongs}) deve ter entrada léxica`);
  }

  db.close();
});

test('Upgrade v6 (v1.0.1) -> v7 (v1.1.0) preserva SM-2 existente e adiciona os 455 novos lemas curados', async () => {
  const name = uniqueName();
  const old = new Dexie(name);
  old.version(6).stores({
    lexicon: '&strongs, lemma, freqNT',
    srsCards: '&strongs, lemma, nextReview, repetitions',
    verses: 'id, corpusId, bookOrder, chapter, verse, [bookOrder+chapter+verse]',
  });
  await old.open();
  await old.table('lexicon').bulkPut(INITIAL_LEXICON);
  await old.table('srsCards').put({
    strongs: 'G3056',
    lemma: 'λόγος',
    nextReview: 123456,
    repetitions: 7,
    interval: 42,
    easeFactor: 2.1,
    lapses: 1,
    lastReviewed: 111111,
  });
  await old.table('srsCards').put({
    strongs: 'G6075', // hapax não curado adicionado manualmente pelo aluno na v1.0.1
    lemma: 'προσαίτης-teste',
    nextReview: 999,
    repetitions: 2,
    interval: 6,
    easeFactor: 2.5,
    lapses: 0,
    lastReviewed: 555,
  });
  old.close();

  const db = new EpignosisDB(name);
  await ensureDatabaseSeeded(db);

  assert.equal(await db.lexicon.count(), CURATED_LEXICON.length);
  // 546 curados + 1 cartão manual extra do aluno = 547 cartões
  assert.equal(await db.srsCards.count(), CURATED_LEXICON.length + 1);

  const logos = await db.srsCards.get('G3056');
  assert.equal(logos?.repetitions, 7, 'repetitions do aluno intactas');
  assert.equal(logos?.interval, 42, 'interval do aluno intacto');
  assert.equal(logos?.easeFactor, 2.1, 'easeFactor do aluno intacto');
  assert.equal(logos?.nextReview, 123456);

  const manual = await db.srsCards.get('G6075');
  assert.equal(manual?.repetitions, 2, 'cartão manual não curado preservado');

  const agape = await db.lexicon.get('G26');
  assert.equal(agape?.curated, true);
  assert.equal(agape?.freqNT, 116);

  db.close();
});
