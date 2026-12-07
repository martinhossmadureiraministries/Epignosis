import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { CURATED_LEXICON, CURATED_BY_STRONGS } from './curatedLexicon';
import { INITIAL_LEXICON } from './lexiconData';
import { NT_BOOK_CATALOG, TOTAL_NT_VERSES, getBookByOrder, makeVerseId } from './ntBooks';
import corpusJson from './generated/ntCompactCorpus.json';
import strongsJson from './generated/strongsIndex.json';
import { decodeMorphCode } from '../lib/morphGntParser';
import { SBLGNT_CORPUS } from './sblgntCorpus';

type CompactToken = [surface: string, strongsNum: number, morphCode: string];
type CompactVerse = [number, number, number, string, CompactToken[], 0 | 1];

const CORPUS = corpusJson as unknown as CompactVerse[];
const STRONGS = strongsJson as unknown as Record<
  string,
  { s: string; l: string; p: string; f: number; g: string; t: string; er: string; eg: string }
>;
const EXTENDED_STRONGS = new Set(['G6007', 'G6031', 'G6032', 'G6075', 'G6091', 'G6095']);
const SIGLA_RE = /[\u2E00-\u2E7F¶⟦⟧·]/;

test('Catálogo do NT: 27 livros canónicos (40–66), capítulos e versículos contíguos', () => {
  assert.equal(NT_BOOK_CATALOG.length, 27);
  assert.equal(TOTAL_NT_VERSES, 7927);
  NT_BOOK_CATALOG.forEach((b, i) => {
    assert.equal(b.order, 40 + i);
    assert.equal(b.versesPerChapter.length, b.chapters);
    const maxSum = b.versesPerChapter.reduce((a, n) => a + n, 0);
    const omittedCount = b.omittedVerses.reduce((a, o) => a + o.verses.length, 0);
    assert.equal(maxSum - omittedCount, b.verses, `${b.name}: versículos presentes + omissões SBLGNT`);
  });
  const totalOmitted = NT_BOOK_CATALOG.reduce(
    (a, b) => a + b.omittedVerses.reduce((x, o) => x + o.verses.length, 0),
    0,
  );
  assert.equal(totalOmitted, 26, '26 versículos TR/KJV ausentes do texto principal SBLGNT');
});

test('Corpus SBLGNT completo: 7.927 versículos, 137.554 tokens, sem siglas de aparato no texto de leitura', () => {
  assert.equal(CORPUS.length, 7927);
  const seenIds = new Set<string>();
  let tokenTotal = 0;
  let siglaVerses = 0;

  for (const [order, ch, vs, greek, tokens, sigla] of CORPUS) {
    const book = getBookByOrder(order);
    assert.ok(book, `bookOrder ${order} válido`);
    const id = makeVerseId(book.code, ch, vs);
    assert.ok(!seenIds.has(id), `ID duplicado: ${id}`);
    seenIds.add(id);
    assert.ok(ch >= 1 && ch <= book.chapters);
    assert.ok(vs >= 1 && vs <= (book.versesPerChapter[ch - 1] ?? 0), `${id} dentro dos limites de ${book.name}`);
    const omitted = book.omittedVerses.find((o) => o.chapter === ch);
    assert.equal(Boolean(omitted?.verses.includes(vs)), false, `${id} não é versículo omitido`);
    assert.ok(tokens.length >= 1, `${id} tem tokens`);
    assert.equal(SIGLA_RE.test(greek), false, `${id} texto sem siglas ⸀⸂⟦⟧¶`);
    assert.equal(greek.includes('·'), false, `${id} sem ano teleia U+0387`);
    for (const [surface, sNum] of tokens) {
      assert.equal(SIGLA_RE.test(surface), false, `${id} superfície limpa: ${surface}`);
      assert.ok(STRONGS[`G${sNum}`], `Strong G${sNum} existe`);
    }
    if (sigla === 1) siglaVerses++;
    tokenTotal += tokens.length;
  }

  assert.equal(tokenTotal, 137554);
  assert.ok(siglaVerses > 1000 && siglaVerses < 7927, `sinalização textual preservada em ${siglaVerses} versículos`);

  // Contiguidade absoluta: nenhum capítulo nem versículo em falta
  for (const b of NT_BOOK_CATALOG) {
    for (let c = 1; c <= b.chapters; c++) {
      const omittedSet = new Set(b.omittedVerses.find((o) => o.chapter === c)?.verses ?? []);
      for (let v = 1; v <= (b.versesPerChapter[c - 1] ?? 0); v++) {
        assert.equal(seenIds.has(makeVerseId(b.code, c, v)), !omittedSet.has(v), `${b.code}.${c}.${v}`);
      }
    }
  }
});

test('Índice Strong: 5.332 lemas, soma de frequências = 137.554 tokens, todos os códigos morfológicos decodificam', () => {
  const entries = Object.values(STRONGS);
  assert.equal(entries.length, 5332);
  const sumFreq = entries.reduce((a, e) => a + e.f, 0);
  assert.equal(sumFreq, 137554);

  const posCodes = new Set<string>();
  const morphCodes = new Set<string>();
  for (const e of entries) {
    assert.match(e.s, /^G\d{1,5}$/);
    const num = Number.parseInt(e.s.slice(1), 10);
    assert.equal(num >= 1 && num <= 5624 || EXTENDED_STRONGS.has(e.s), true, `Strong válido: ${e.s}`);
    assert.ok(e.l.length > 0 && e.g.length > 0);
    posCodes.add(e.p);
  }
  for (const row of CORPUS) {
    for (const [, sNum, mc] of row[4]) {
      morphCodes.add(`${STRONGS[`G${sNum}`]!.p}|${mc}`);
    }
  }
  for (const pair of morphCodes) {
    const [pos, mc] = pair.split('|') as [string, string];
    const decoded = decodeMorphCode(pos, mc);
    assert.ok(decoded && !decoded.includes('undefined'), `${pos} ${mc} → ${decoded}`);
  }
});

test('Léxico curado PT: 546 entradas, frequência real igual ao corpus, zero base EN nos curados', () => {
  assert.equal(CURATED_LEXICON.length, 546);
  assert.ok(CURATED_LEXICON.length >= 500);
  for (const base of INITIAL_LEXICON) {
    assert.ok(CURATED_BY_STRONGS.has(base.strongs), `${base.strongs} preservado`);
  }
  for (const e of CURATED_LEXICON) {
    const meta = STRONGS[e.strongs];
    assert.ok(meta, `${e.strongs} no NT`);
    assert.equal(e.freqNT, meta.f, `${e.strongs} freqNT real`);
    assert.equal(e.curated, true);
    assert.ok(e.glossPt.length >= 2);
    assert.ok(e.definitionPt.length >= 12, `${e.strongs} definição exegética substantiva`);
    assert.equal(e.definitionPt.includes('[Base'), false);
  }
});

test('15 versículos anotados fundem tradução literal/Almeida/notas nos IDs canónicos do NT completo', () => {
  const fullIds = new Set(
    CORPUS.map(([b, c, v]) => makeVerseId(getBookByOrder(b)!.code, c, v)),
  );
  assert.equal(SBLGNT_CORPUS.length, 15);
  for (const v of SBLGNT_CORPUS) {
    assert.ok(fullIds.has(v.id), `${v.id} existe no corpus completo`);
    assert.ok(v.literalPt.length > 5 && v.almeidaPt.length > 5);
  }
});

test('SQLite nativo empacotado (dist-corpus/epignosis_corpus.db v2): integrity, FK, FTS5 e JOIN normalizado', () => {
  if (!existsSync('dist-corpus/epignosis_corpus.db')) {
    execFileSync('npm', ['run', 'corpus:build'], { stdio: 'pipe' });
  }
  const db = new DatabaseSync('dist-corpus/epignosis_corpus.db', { readOnly: true });
  try {
    assert.equal((db.prepare('PRAGMA integrity_check;').get() as { integrity_check: string }).integrity_check, 'ok');
    assert.equal(db.prepare('PRAGMA foreign_key_check;').all().length, 0);
    assert.equal((db.prepare('PRAGMA user_version;').get() as { user_version: number }).user_version, 2);
    assert.equal((db.prepare('SELECT COUNT(*) n FROM lexicon').get() as { n: number }).n, 5332);
    assert.equal((db.prepare('SELECT COUNT(*) n FROM lexicon WHERE curated = 1').get() as { n: number }).n, 546);
    assert.equal((db.prepare('SELECT COUNT(*) n FROM verses').get() as { n: number }).n, 7927);
    assert.equal((db.prepare('SELECT COUNT(*) n FROM tokens').get() as { n: number }).n, 137554);

    for (const id of ['JHN.1.1', 'ROM.8.1', 'EPH.2.8', 'REV.1.8']) {
      const rows = db
        .prepare(
          `SELECT t.token_index AS idx, t.surface, t.strongs, t.morph_code AS mc
             FROM tokens t WHERE t.verse_id = ? ORDER BY t.token_index`,
        )
        .all(id) as Array<{ idx: number; surface: string; strongs: string; mc: string }>;
      const compact = CORPUS.find(
        ([b, c, v]) => makeVerseId(getBookByOrder(b)!.code, c, v) === id,
      )!;
      assert.equal(rows.length, compact[4].length, `${id} n.º de tokens`);
      rows.forEach((r, i) => {
        const [surf, sNum, mc] = compact[4][i]!;
        assert.equal(r.surface, surf);
        assert.equal(r.strongs, `G${sNum}`);
        assert.equal(r.mc, mc);
      });
    }

    const annotated = db.prepare('SELECT literal_pt AS lit FROM verses WHERE id = ?').get('JHN.1.1') as {
      lit: string;
    };
    assert.ok(annotated.lit.includes('princípio'));

    const fts = db
      .prepare(
        `SELECT v.id FROM verses_fts JOIN verses v ON v.id = verses_fts.id
          WHERE verses_fts MATCH ? ORDER BY v.book_order, v.chapter, v.verse LIMIT 1`,
      )
      .get('"ηγαπησεν"*') as { id: string } | undefined;
    assert.equal(fts?.id, 'MRK.10.21', 'FTS5 sem acentos encontra ἠγάπησεν primeiro em Mc 10:21');
  } finally {
    db.close();
  }
});

test('Bundle enxuto: curatedMeta.json contém exatamente os 546 lemas curados (sem 2 MiB de strongsIndex no bundle inicial)', () => {
  const meta = JSON.parse(
    readFileSync('src/data/generated/curatedMeta.json', 'utf8'),
  ) as Record<string, unknown>;
  const keys = Object.keys(meta);
  assert.equal(keys.length, 546);
  for (const entry of CURATED_LEXICON) {
    assert.ok(meta[entry.strongs], `${entry.strongs} presente em curatedMeta.json`);
  }
});
