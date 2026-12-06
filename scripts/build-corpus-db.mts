import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { INITIAL_LEXICON } from '../src/data/lexiconData';
import { SBLGNT_CORPUS } from '../src/data/sblgntCorpus';
import { stripGreekDiacritics } from '../src/lib/greekPhonetics';

const OUT_DIR = 'dist-corpus';
const OUT_DB = `${OUT_DIR}/epignosis_corpus.db`;
const SCHEMA_VERSION = 1;

async function main(): Promise<void> {
  await mkdir(OUT_DIR, { recursive: true });
  await rm(OUT_DB, { force: true });

  const db = new DatabaseSync(OUT_DB);
  try {
    db.exec('PRAGMA page_size = 4096;');
    db.exec(`PRAGMA user_version = ${SCHEMA_VERSION};`);
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec('PRAGMA journal_mode = DELETE;');
    db.exec('PRAGMA synchronous = FULL;');

    db.exec(`
      CREATE TABLE meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      ) STRICT;

      CREATE TABLE lexicon (
        strongs TEXT PRIMARY KEY,
        lemma TEXT NOT NULL,
        lemma_unaccented TEXT NOT NULL,
        transliteration TEXT NOT NULL,
        gloss_pt TEXT NOT NULL,
        definition_pt TEXT NOT NULL,
        pos TEXT NOT NULL,
        freq_nt INTEGER NOT NULL CHECK (freq_nt >= 1),
        root TEXT,
        example_ref TEXT NOT NULL,
        example_greek TEXT NOT NULL
      ) STRICT;

      CREATE TABLE verses (
        id TEXT PRIMARY KEY,
        corpus_id TEXT NOT NULL DEFAULT 'nt' CHECK (corpus_id IN ('nt', 'lxx', 'fathers')),
        versification TEXT NOT NULL DEFAULT 'mt' CHECK (versification IN ('mt', 'lxx')),
        book TEXT NOT NULL,
        book_order INTEGER NOT NULL,
        chapter INTEGER NOT NULL,
        verse INTEGER NOT NULL,
        ref_label TEXT NOT NULL,
        greek_text TEXT NOT NULL,
        literal_pt TEXT NOT NULL,
        almeida_pt TEXT NOT NULL,
        notes_pt TEXT
      ) STRICT;

      CREATE TABLE tokens (
        id INTEGER PRIMARY KEY,
        verse_id TEXT NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
        token_index INTEGER NOT NULL,
        surface TEXT NOT NULL,
        lemma TEXT NOT NULL,
        lemma_unaccented TEXT NOT NULL,
        morph_code TEXT NOT NULL,
        pos TEXT NOT NULL,
        parsing_label TEXT NOT NULL,
        strongs TEXT NOT NULL REFERENCES lexicon(strongs),
        freq_nt INTEGER NOT NULL,
        gloss_pt TEXT NOT NULL,
        lexicon_def TEXT NOT NULL,
        UNIQUE (verse_id, token_index)
      ) STRICT;

      CREATE INDEX idx_verses_canonical ON verses (corpus_id, book_order, chapter, verse);
      CREATE INDEX idx_verses_book_chapter ON verses (corpus_id, book_order, chapter);
      CREATE INDEX idx_tokens_strongs ON tokens (strongs);
      CREATE INDEX idx_tokens_lemma ON tokens (lemma_unaccented);
      CREATE INDEX idx_tokens_morph ON tokens (morph_code);
      CREATE INDEX idx_lexicon_freq ON lexicon (freq_nt DESC);

      -- unicode61 não remove diacríticos politónicos gregos (U+0313/0314/0342/0345);
      -- indexamos lado a lado a forma NFC original e a forma sem diacríticos.
      CREATE VIRTUAL TABLE lexicon_fts USING fts5(
        strongs UNINDEXED,
        lemma,
        lemma_unaccented,
        transliteration,
        gloss_pt,
        definition_pt,
        tokenize = 'unicode61 remove_diacritics 2'
      );

      CREATE VIRTUAL TABLE verses_fts USING fts5(
        id UNINDEXED,
        greek_text,
        greek_unaccented,
        almeida_pt,
        tokenize = 'unicode61 remove_diacritics 2'
      );
    `);

    db.exec('BEGIN IMMEDIATE;');

    const insertMeta = db.prepare('INSERT INTO meta (key, value) VALUES (?, ?)');
    insertMeta.run('schema_version', String(SCHEMA_VERSION));
    insertMeta.run('app', 'Epignósis Koiné');
    insertMeta.run('built_at', new Date().toISOString());
    insertMeta.run('nt_source', 'SBLGNT (Society of Biblical Literature / Logos Bible Software) — ver NOTICE.md');
    insertMeta.run('translation_source', 'Almeida (Domínio Público) + traduções literais próprias');

    const insertLex = db.prepare(`
      INSERT INTO lexicon (
        strongs, lemma, lemma_unaccented, transliteration, gloss_pt, definition_pt,
        pos, freq_nt, root, example_ref, example_greek
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertFtsLex = db.prepare(
      'INSERT INTO lexicon_fts (strongs, lemma, lemma_unaccented, transliteration, gloss_pt, definition_pt) VALUES (?, ?, ?, ?, ?, ?)',
    );

    for (const e of INITIAL_LEXICON) {
      insertLex.run(
        e.strongs,
        e.lemma,
        stripGreekDiacritics(e.lemma),
        e.transliteration,
        e.glossPt,
        e.definitionPt,
        e.pos,
        e.freqNT,
        e.root ?? null,
        e.exampleRef,
        e.exampleGreek,
      );
      insertFtsLex.run(
        e.strongs,
        e.lemma,
        stripGreekDiacritics(e.lemma),
        e.transliteration,
        e.glossPt,
        e.definitionPt,
      );
    }

    const insertVerse = db.prepare(`
      INSERT INTO verses (
        id, corpus_id, versification, book, book_order, chapter, verse, ref_label,
        greek_text, literal_pt, almeida_pt, notes_pt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertFtsVerse = db.prepare(
      'INSERT INTO verses_fts (id, greek_text, greek_unaccented, almeida_pt) VALUES (?, ?, ?, ?)',
    );
    const insertToken = db.prepare(`
      INSERT INTO tokens (
        verse_id, token_index, surface, lemma, lemma_unaccented, morph_code,
        pos, parsing_label, strongs, freq_nt, gloss_pt, lexicon_def
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const knownStrongs = new Set(INITIAL_LEXICON.map((e) => e.strongs));
    // Tokens que usam forma alternativa ('ὁ' em vez de 'ὁ, ἡ, τό') partilham G3588
    knownStrongs.add('G3588');

    let tokenCount = 0;
    for (const v of SBLGNT_CORPUS) {
      const corpusId = v.corpusId ?? 'nt';
      const versification = v.versification ?? 'mt';
      insertVerse.run(
        v.id,
        corpusId,
        versification,
        v.book,
        v.bookOrder,
        v.chapter,
        v.verse,
        v.refLabel,
        v.greekText,
        v.literalPt,
        v.almeidaPt,
        v.notesPt ?? null,
      );
      insertFtsVerse.run(v.id, v.greekText, stripGreekDiacritics(v.greekText), v.almeidaPt);

      v.tokens.forEach((t, idx) => {
        if (!knownStrongs.has(t.strongs)) {
          throw new Error(`Token ${t.lemma} (${t.strongs}) em ${v.id} não existe no léxico (FK falharia).`);
        }
        insertToken.run(
          v.id,
          idx,
          t.surface,
          t.lemma,
          stripGreekDiacritics(t.lemma),
          t.morphCode,
          t.pos,
          t.parsingLabel,
          t.strongs,
          t.freqNT,
          t.glossPt,
          t.lexiconDef,
        );
        tokenCount++;
      });
    }

    db.exec('COMMIT;');

    // Validação de integridade e teste real de busca FTS5 sem acentos
    const integrity = db.prepare('PRAGMA integrity_check;').get() as { integrity_check: string };
    if (integrity.integrity_check !== 'ok') {
      throw new Error(`Falha no PRAGMA integrity_check: ${integrity.integrity_check}`);
    }
    const fkErrors = db.prepare('PRAGMA foreign_key_check;').all();
    if (fkErrors.length > 0) {
      throw new Error(`Violações de chave estrangeira: ${JSON.stringify(fkErrors.slice(0, 3))}`);
    }
    const ftsHit = db
      .prepare("SELECT strongs FROM lexicon_fts WHERE lexicon_fts MATCH 'λογος' LIMIT 1")
      .get() as { strongs: string } | undefined;
    if (ftsHit?.strongs !== 'G3056') {
      throw new Error(`FTS5 sem acentos falhou para 'λογος': ${JSON.stringify(ftsHit)}`);
    }

    db.exec('VACUUM;');
    db.exec('PRAGMA optimize;');

    console.log(
      `Corpus DB gerado: ${INITIAL_LEXICON.length} lemas, ${SBLGNT_CORPUS.length} versículos, ${tokenCount} tokens. integrity_check=ok, FK=ok, FTS5('λογος')=${ftsHit.strongs}`,
    );
  } finally {
    db.close();
  }

  const bytes = await readFile(OUT_DB);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  await writeFile(
    `${OUT_DIR}/manifest.json`,
    `${JSON.stringify(
      {
        file: 'epignosis_corpus.db',
        schemaVersion: SCHEMA_VERSION,
        bytes: bytes.byteLength,
        sha256,
        lexiconEntries: INITIAL_LEXICON.length,
        verses: SBLGNT_CORPUS.length,
      },
      null,
      2,
    )}\n`,
  );
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
