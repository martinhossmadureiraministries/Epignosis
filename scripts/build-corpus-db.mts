import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { CURATED_LEXICON, CURATED_BY_STRONGS, uncuratedToLexiconEntry } from '../src/data/curatedLexicon';
import { getBookByOrder, makeVerseId } from '../src/data/ntBooks';
import { SBLGNT_CORPUS } from '../src/data/sblgntCorpus';
import { stripGreekDiacritics } from '../src/lib/greekPhonetics';
import { decodeMorphCode } from '../src/lib/morphGntParser';

const OUT_DIR = 'dist-corpus';
const OUT_DB = `${OUT_DIR}/epignosis_corpus.db`;
const SCHEMA_VERSION = 2;

interface StrongMetaJson {
  s: string;
  l: string;
  p: string;
  f: number;
  g: string;
  t: string;
  c?: string;
  m?: string;
  er: string;
  eg: string;
}

type CompactToken = [surface: string, strongsNum: number, morphCode: string];
type CompactVerse = [bookOrder: number, chapter: number, verse: number, greek: string, tokens: CompactToken[], sigla: 0 | 1];

async function main(): Promise<void> {
  await mkdir(OUT_DIR, { recursive: true });
  await rm(OUT_DB, { force: true });

  const strongsMeta = JSON.parse(
    await readFile('src/data/generated/strongsIndex.json', 'utf8'),
  ) as Record<string, StrongMetaJson>;
  const compactVerses = JSON.parse(
    await readFile('src/data/generated/ntCompactCorpus.json', 'utf8'),
  ) as CompactVerse[];

  const annotatedById = new Map(SBLGNT_CORPUS.map((v) => [v.id, v]));

  // Léxico completo: 546 curados em PT + 4.786 entradas base (Strong/Dodson EN) = 5.332 Strong
  const allLexicon = [
    ...CURATED_LEXICON,
    ...Object.values(strongsMeta)
      .filter((m) => !CURATED_BY_STRONGS.has(m.s))
      .map(uncuratedToLexiconEntry),
  ];
  const lexByStrongs = new Map(allLexicon.map((e) => [e.strongs, e]));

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
        curated INTEGER NOT NULL DEFAULT 0 CHECK (curated IN (0, 1)),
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
        notes_pt TEXT,
        has_textual_sigla INTEGER NOT NULL DEFAULT 0 CHECK (has_textual_sigla IN (0, 1))
      ) STRICT;

      -- Normalizado: lema/frequência/glossa vivem em lexicon (por Strong); parsing deriva de (pos_code, morph_code).
      CREATE TABLE tokens (
        id INTEGER PRIMARY KEY,
        verse_id TEXT NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
        token_index INTEGER NOT NULL,
        surface TEXT NOT NULL,
        morph_code TEXT NOT NULL,
        pos_code TEXT NOT NULL,
        strongs TEXT NOT NULL REFERENCES lexicon(strongs),
        UNIQUE (verse_id, token_index)
      ) STRICT;

      CREATE INDEX idx_verses_canonical ON verses (corpus_id, book_order, chapter, verse);
      CREATE INDEX idx_verses_book_chapter ON verses (corpus_id, book_order, chapter);
      CREATE INDEX idx_tokens_strongs ON tokens (strongs);
      CREATE INDEX idx_tokens_morph ON tokens (morph_code);
      CREATE INDEX idx_tokens_pos ON tokens (pos_code);
      CREATE INDEX idx_lexicon_freq ON lexicon (freq_nt DESC);
      CREATE INDEX idx_lexicon_curated_freq ON lexicon (curated, freq_nt DESC);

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
    insertMeta.run(
      'nt_source',
      'SBLGNT (SBL/Logos) + MorphGNT v6.12 (CC BY-SA 3.0) + Strong 1890 (PD) + TAGNT Tyndale/STEPBible (CC BY 4.0) — ver NOTICE.md',
    );
    insertMeta.run('translation_source', 'Traduções literais e notas exegéticas próprias (pt-PT); glossas curadas em português.');
    insertMeta.run('curated_lexicon_count', String(CURATED_LEXICON.length));

    const insertLex = db.prepare(`
      INSERT INTO lexicon (
        strongs, lemma, lemma_unaccented, transliteration, gloss_pt, definition_pt,
        pos, freq_nt, curated, root, example_ref, example_greek
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertFtsLex = db.prepare(
      'INSERT INTO lexicon_fts (strongs, lemma, lemma_unaccented, transliteration, gloss_pt, definition_pt) VALUES (?, ?, ?, ?, ?, ?)',
    );

    for (const e of allLexicon) {
      const unacc = stripGreekDiacritics(e.lemma);
      insertLex.run(
        e.strongs,
        e.lemma,
        unacc,
        e.transliteration,
        e.glossPt,
        e.definitionPt,
        e.pos,
        e.freqNT,
        e.curated === false ? 0 : 1,
        e.root ?? null,
        e.exampleRef,
        e.exampleGreek,
      );
      insertFtsLex.run(e.strongs, e.lemma, unacc, e.transliteration, e.glossPt, e.definitionPt);
    }

    const insertVerse = db.prepare(`
      INSERT INTO verses (
        id, corpus_id, versification, book, book_order, chapter, verse, ref_label,
        greek_text, literal_pt, almeida_pt, notes_pt, has_textual_sigla
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertFtsVerse = db.prepare(
      'INSERT INTO verses_fts (id, greek_text, greek_unaccented, almeida_pt) VALUES (?, ?, ?, ?)',
    );
    const insertToken = db.prepare(`
      INSERT INTO tokens (verse_id, token_index, surface, morph_code, pos_code, strongs)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const siglaNote = 'O SBLGNT assinala neste versículo sinais de aparato crítico (variante textual de leitura incerta).';
    let tokenCount = 0;

    for (const [bookOrder, chapter, verse, greekText, toks, sigla] of compactVerses) {
      const book = getBookByOrder(bookOrder);
      if (!book) throw new Error(`Livro ${bookOrder} não existe no catálogo.`);
      const id = makeVerseId(book.code, chapter, verse);
      const annotated = annotatedById.get(id);
      const refLabel = annotated?.refLabel ?? `${book.name} ${chapter}:${verse}`;
      const literalPt = annotated?.literalPt ?? '';
      const almeidaPt = annotated?.almeidaPt ?? '';
      const notesPt =
        annotated?.notesPt ?? (sigla ? siglaNote : null);

      insertVerse.run(
        id,
        'nt',
        'mt',
        book.name,
        bookOrder,
        chapter,
        verse,
        refLabel,
        greekText,
        literalPt,
        almeidaPt,
        notesPt,
        sigla,
      );
      insertFtsVerse.run(id, greekText, stripGreekDiacritics(greekText), almeidaPt);

      toks.forEach(([surface, sNum, morphCode], idx) => {
        const strongs = `G${sNum}`;
        const lex = lexByStrongs.get(strongs);
        if (!lex) throw new Error(`Strong ${strongs} em ${id}#${idx} não existe no léxico (FK falharia).`);
        const posCode = strongsMeta[strongs].p;
        // Valida no build que todos os códigos decodificam antes de empacotar
        if (!decodeMorphCode(posCode, morphCode)) {
          throw new Error(`MorphCode indecodificável em ${id}#${idx}: ${posCode} ${morphCode}`);
        }
        insertToken.run(id, idx, surface, morphCode, posCode, strongs);
        tokenCount++;
      });
    }

    db.exec('COMMIT;');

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
    const verseHit = db
      .prepare(
        `SELECT v.id FROM verses_fts f JOIN verses v ON v.id = f.id
         WHERE verses_fts MATCH '"αρχη"* AND "λογος"*'
         ORDER BY v.book_order, v.chapter, v.verse LIMIT 1`,
      )
      .get() as { id: string } | undefined;
    if (verseHit?.id !== 'JHN.1.1') {
      throw new Error('FTS5 de versículos sem acentos falhou para ἀρχῇ + λόγος.');
    }

    db.exec('PRAGMA optimize;');
    db.exec('VACUUM;');

    console.log(
      `Corpus DB v${SCHEMA_VERSION}: ${allLexicon.length} lemas (${CURATED_LEXICON.length} curados PT), ${compactVerses.length} versículos, ${tokenCount} tokens. ` +
        `integrity=ok, FK=ok, FTS5 léxico=${ftsHit.strongs}, FTS5 versos=${verseHit.id}`,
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
        lexiconEntries: lexByStrongs.size,
        curatedLexiconEntries: CURATED_LEXICON.length,
        verses: compactVerses.length,
        tokens: compactVerses.reduce((n, v) => n + v[4].length, 0),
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
