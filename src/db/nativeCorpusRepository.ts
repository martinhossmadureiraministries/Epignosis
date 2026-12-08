import { CapacitorSQLite, SQLiteConnection, type SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Preferences } from '@capacitor/preferences';
import { CURATED_BY_STRONGS } from '../data/curatedLexicon';
import { getReaderGlossPt } from '../data/readerGlossPt';
import type { LexiconEntry } from '../data/lexiconData';
import { getBookByOrder, makeVerseId } from '../data/ntBooks';
import { SBLGNT_CORPUS } from '../data/sblgntCorpus';
import type { CorpusId, MorphToken, NtVerse } from '../lib/morphGntParser';
import { decodeMorphCode } from '../lib/morphGntParser';
import { stripGreekDiacritics } from '../lib/greekPhonetics';
import { isNativeApp } from '../native/platform';

/**
 * Corpus SQLite imutável (NT Grego COMPLETO — SBLGNT + MorphGNT, 27 livros, 7.927 versículos):
 * - Empacotado em `assets/databases/epignosis_corpus.db` dentro do APK.
 * - Aberto SEMPRE em `readonly: true` — nenhum progresso do utilizador é escrito aqui.
 * - Todos os dados mutáveis (SM-2, lições, XP, traduções) vivem exclusivamente no Dexie (IndexedDB).
 */
export const CORPUS_DB_NAME = 'epignosis_corpus.db';
export const CORPUS_DB_VERSION = 2;
const VERSION_PREF_KEY = 'ek.corpusDbVersion';

export interface NativeCorpusMeta {
  available: boolean;
  version?: string;
  lexiconCount?: number;
  curatedCount?: number;
  verseCount?: number;
  tokenCount?: number;
}

export interface NativeVerseSearchHit {
  id: string;
  refLabel: string;
  greekText: string;
  literalPt: string;
  snippet?: string;
}

export interface NativeLexiconSearchHit {
  strongs: string;
  lemma: string;
  glossPt: string;
  freqNT: number;
  pos: string;
  curated: boolean;
}

let sqlite: SQLiteConnection | null = null;
let connPromise: Promise<SQLiteDBConnection | null> | null = null;

async function getReadonlyConnection(): Promise<SQLiteDBConnection | null> {
  if (!isNativeApp()) return null;
  if (connPromise) return connPromise;

  connPromise = (async () => {
    try {
      if (!sqlite) sqlite = new SQLiteConnection(CapacitorSQLite);
      const stored = await Preferences.get({ key: VERSION_PREF_KEY });
      const storedVersion = Number.parseInt(stored.value ?? '0', 10) || 0;
      if (storedVersion < CORPUS_DB_VERSION) {
        try {
          await sqlite.closeConnection(CORPUS_DB_NAME, true);
        } catch {
          // ligação ainda não aberta
        }
        await CapacitorSQLite.copyFromAssets({ overwrite: storedVersion > 0 });
        await Preferences.set({ key: VERSION_PREF_KEY, value: String(CORPUS_DB_VERSION) });
      }

      const consistency = await sqlite.checkConnectionsConsistency();
      const existing = await sqlite.isConnection(CORPUS_DB_NAME, true);
      if (consistency.result && existing.result) {
        return await sqlite.retrieveConnection(CORPUS_DB_NAME, true);
      }

      const db = await sqlite.createConnection(
        CORPUS_DB_NAME,
        false,
        'no-encryption',
        CORPUS_DB_VERSION,
        true,
      );
      await db.open();
      return db;
    } catch (err) {
      console.warn('[nativeCorpus] SQLite read-only indisponível; a usar fallback.', err);
      connPromise = null;
      return null;
    }
  })();

  return connPromise;
}

/** Escapa termo para FTS5 seguro (prefixo por palavra, sem injetar operadores MATCH). */
export function toFtsPrefixQuery(raw: string): string {
  const tokens = raw
    .replace(/["*^():]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)
    .slice(0, 6);
  return tokens.map((t) => `"${t}"*`).join(' AND ');
}

export async function getNativeCorpusMeta(): Promise<NativeCorpusMeta> {
  const db = await getReadonlyConnection();
  if (!db) return { available: false };
  try {
    const [meta, lex, cur, ver, tok] = await Promise.all([
      db.query("SELECT value FROM meta WHERE key = 'schema_version'"),
      db.query('SELECT COUNT(*) AS n FROM lexicon'),
      db.query('SELECT COUNT(*) AS n FROM lexicon WHERE curated = 1'),
      db.query('SELECT COUNT(*) AS n FROM verses'),
      db.query('SELECT COUNT(*) AS n FROM tokens'),
    ]);
    return {
      available: true,
      ...(meta.values?.[0]?.value ? { version: String(meta.values[0].value) } : {}),
      lexiconCount: Number(lex.values?.[0]?.n ?? 0),
      curatedCount: Number(cur.values?.[0]?.n ?? 0),
      verseCount: Number(ver.values?.[0]?.n ?? 0),
      tokenCount: Number(tok.values?.[0]?.n ?? 0),
    };
  } catch {
    return { available: true };
  }
}

// ---------------------------------------------------------------------------
// Fallback para desenvolvimento no browser (nunca incluído no chunk inicial do APK)
// ---------------------------------------------------------------------------
type CompactToken = [surface: string, strongsNum: number, morphCode: string];
type CompactVerse = [number, number, number, string, CompactToken[], 0 | 1];

interface WebFallback {
  verses: CompactVerse[];
  byId: Map<string, CompactVerse>;
  strongs: Record<string, { s: string; l: string; p: string; f: number; g: string; t: string; er: string; eg: string }>;
  annotated: Map<string, NtVerse>;
}

let webFallbackPromise: Promise<WebFallback> | null = null;
async function getWebFallback(): Promise<WebFallback> {
  if (!webFallbackPromise) {
    webFallbackPromise = Promise.all([
      import('../data/generated/ntCompactCorpus.json'),
      import('../data/generated/strongsIndex.json'),
    ]).then(([corpusMod, strongsMod]) => {
      const verses = corpusMod.default as CompactVerse[];
      const byId = new Map<string, CompactVerse>();
      const annotated = new Map(SBLGNT_CORPUS.map((v) => [v.id, v]));
      for (const v of verses) {
        const b = getBookByOrder(v[0]);
        if (b) byId.set(makeVerseId(b.code, v[1], v[2]), v);
      }
      return { verses, byId, strongs: strongsMod.default as WebFallback['strongs'], annotated };
    });
  }
  return webFallbackPromise;
}

function expandWebVerse(fb: WebFallback, row: CompactVerse): NtVerse {
  const bookOrder = row[0];
  const chapter = row[1];
  const verseNum = row[2];
  const greek = row[3];
  const toks = row[4];
  // Encontra a anotação correspondente comparando ordem/capítulo/versículo
  const annotated = SBLGNT_CORPUS.find(
    (v) => v.bookOrder === bookOrder && v.chapter === chapter && v.verse === verseNum,
  );
  const bookInfo = getBookByOrder(bookOrder);
  const bookName = annotated?.book ?? bookInfo?.name ?? 'NT';
  return {
    id: annotated?.id ?? (bookInfo ? makeVerseId(bookInfo.code, chapter, verseNum) : `NT.${bookOrder}.${chapter}.${verseNum}`),
    corpusId: 'nt',
    book: bookName,
    bookOrder,
    chapter,
    verse: verseNum,
    refLabel: annotated?.refLabel ?? `${bookName} ${chapter}:${verseNum}`,
    greekText: annotated?.greekText ?? greek,
    literalPt: annotated?.literalPt ?? '',
    almeidaPt: annotated?.almeidaPt ?? '',
    ...(annotated?.notesPt
      ? { notesPt: annotated.notesPt }
      : row[5]
        ? { notesPt: 'O SBLGNT assinala neste versículo sinais de aparato crítico (variante textual de leitura incerta).' }
        : {}),
    tokens: toks.map(([surface, sNum, morphCode]) => {
      const strongs = `G${sNum}`;
      const meta = fb.strongs[strongs];
      const curated = CURATED_BY_STRONGS.get(strongs);
      const readerPt = curated ? undefined : getReaderGlossPt(strongs);
      const lemma = curated?.lemma ?? meta?.l ?? surface;
      const posCode = meta?.p ?? 'X';
      return {
        surface,
        lemma,
        morphCode,
        pos: decodeMorphCode(posCode, posCode),
        parsingLabel: decodeMorphCode(posCode, morphCode),
        strongs,
        freqNT: meta?.f ?? 1,
        glossPt: curated?.glossPt ?? readerPt ?? meta?.g ?? '—',
        lexiconDef:
          curated?.definitionPt ??
          (readerPt ? `[Reader PT] ${readerPt}. [Base EN] ${meta?.g ?? ''}` : `[Base EN] ${meta?.g ?? ''}`),
      };
    }),
  };
}

// ---------------------------------------------------------------------------
// Pesquisa FTS5 (Grego acentuado ou sem acentos + referência bíblica "Jo 3:16")
// ---------------------------------------------------------------------------
export async function searchNativeVerses(rawQuery: string, limit = 40): Promise<NativeVerseSearchHit[]> {
  const db = await getReadonlyConnection();
  const trimmed = rawQuery.trim();
  if (!trimmed) return [];

  // Atalho de referência: "Jo 3:16", "1Co 13", "Romanos 8:1"
  const refHit = await resolveReferenceQuery(trimmed);
  if (refHit.length) return refHit.slice(0, limit);

  const greekQuery = /[\p{Script=Greek}]/u.test(trimmed)
    ? `${trimmed} ${stripGreekDiacritics(trimmed)}`
    : trimmed;
  const match = toFtsPrefixQuery(greekQuery);
  if (!match) return [];

  if (!db) {
    const fb = await getWebFallback();
    const needle = stripGreekDiacritics(trimmed).toLowerCase();
    const out: NativeVerseSearchHit[] = [];
    for (const v of fb.verses) {
      if (stripGreekDiacritics(v[3]).includes(needle)) {
        const expanded = expandWebVerse(fb, v);
        out.push({ id: expanded.id, refLabel: expanded.refLabel, greekText: expanded.greekText, literalPt: expanded.literalPt });
        if (out.length >= limit) break;
      }
    }
    return out;
  }

  const res = await db.query(
    `SELECT v.id, v.ref_label AS refLabel, v.greek_text AS greekText, v.literal_pt AS literalPt,
            snippet(verses_fts, 1, '<mark>', '</mark>', '…', 14) AS snippet
       FROM verses_fts
       JOIN verses v ON v.id = verses_fts.id
      WHERE verses_fts MATCH ?
      ORDER BY v.book_order, v.chapter, v.verse
      LIMIT ?`,
    [match, limit],
  );
  return (res.values ?? []) as NativeVerseSearchHit[];
}

/** Interpreta referências em português ou abreviaturas: "Jo 3:16", "João 1:1-5", "Rm 8". */
export async function resolveReferenceQuery(raw: string): Promise<NativeVerseSearchHit[]> {
  const { NT_BOOK_CATALOG } = await import('../data/ntBooks');
  const norm = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  const m = raw.match(/^([1-3]?\s*[A-Za-zÀ-ÿ.]+?)\s+(\d+)(?:\s*[:.]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?$/);
  if (!m) return [];
  const bookPart = norm(m[1]).replace(/\s+/g, '');
  const book = NT_BOOK_CATALOG.find(
    (b) => norm(b.name).replace(/\s+/g, '') === bookPart || norm(b.abbr).replace(/\s+/g, '') === bookPart || b.code.toLowerCase() === bookPart,
  );
  if (!book) return [];
  const chapter = Number.parseInt(m[2], 10);
  if (chapter < 1 || chapter > book.chapters) return [];
  if (!m[3]) {
    const verses = await getNativeChapter(book.order, chapter);
    return verses.map((v) => ({ id: v.id, refLabel: v.refLabel, greekText: v.greekText, literalPt: v.literalPt }));
  }
  const from = Number.parseInt(m[3], 10);
  const to = m[4] ? Number.parseInt(m[4], 10) : from;
  const verses = await getNativeChapter(book.order, chapter);
  return verses
    .filter((v) => v.verse >= from && v.verse <= to)
    .map((v) => ({ id: v.id, refLabel: v.refLabel, greekText: v.greekText, literalPt: v.literalPt }));
}

export async function searchNativeLexicon(
  rawQuery: string,
  limit = 40,
  curatedOnly = false,
): Promise<NativeLexiconSearchHit[]> {
  const trimmed = rawQuery.trim();
  const db = await getReadonlyConnection();
  if (!db) {
    const fb = await getWebFallback();
    const needle = stripGreekDiacritics(trimmed).toLowerCase();
    return Object.values(fb.strongs)
      .filter((m) => {
        if (curatedOnly && !CURATED_BY_STRONGS.has(m.s)) return false;
        if (!needle) return true;
        return (
          stripGreekDiacritics(m.l).includes(needle) ||
          m.s.toLowerCase().includes(needle) ||
          m.t.toLowerCase().includes(needle) ||
          (CURATED_BY_STRONGS.get(m.s)?.glossPt.toLowerCase().includes(needle) ?? false) ||
          m.g.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => b.f - a.f)
      .slice(0, limit)
      .map((m) => {
        const cur = CURATED_BY_STRONGS.get(m.s);
        return {
          strongs: m.s,
          lemma: cur?.lemma ?? m.l,
          glossPt: cur?.glossPt ?? m.g,
          freqNT: m.f,
          pos: decodeMorphCode(m.p, m.p),
          curated: Boolean(cur),
        };
      });
  }

  if (!trimmed) {
    const res = await db.query(
      `SELECT strongs, lemma, gloss_pt AS glossPt, freq_nt AS freqNT, pos, curated
         FROM lexicon ${curatedOnly ? 'WHERE curated = 1' : ''}
        ORDER BY freq_nt DESC LIMIT ?`,
      [limit],
    );
    return ((res.values ?? []) as Array<Omit<NativeLexiconSearchHit, 'curated'> & { curated: number }>).map(
      (r) => ({ ...r, curated: Boolean(r.curated) }),
    );
  }

  if (/^G?\d{1,5}$/i.test(trimmed)) {
    const key = `G${Number.parseInt(trimmed.replace(/^G/i, ''), 10)}`;
    const res = await db.query(
      `SELECT strongs, lemma, gloss_pt AS glossPt, freq_nt AS freqNT, pos, curated FROM lexicon WHERE strongs = ?`,
      [key],
    );
    return ((res.values ?? []) as Array<Omit<NativeLexiconSearchHit, 'curated'> & { curated: number }>).map(
      (r) => ({ ...r, curated: Boolean(r.curated) }),
    );
  }

  const greekQuery = /[\p{Script=Greek}]/u.test(trimmed)
    ? `${trimmed} ${stripGreekDiacritics(trimmed)}`
    : trimmed;
  const match = toFtsPrefixQuery(greekQuery);
  if (!match) return [];

  const res = await db.query(
    `SELECT l.strongs, l.lemma, l.gloss_pt AS glossPt, l.freq_nt AS freqNT, l.pos, l.curated
       FROM lexicon_fts
       JOIN lexicon l ON l.strongs = lexicon_fts.strongs
      WHERE lexicon_fts MATCH ? ${curatedOnly ? 'AND l.curated = 1' : ''}
      ORDER BY l.curated DESC, l.freq_nt DESC
      LIMIT ?`,
    [match, limit],
  );
  return ((res.values ?? []) as Array<Omit<NativeLexiconSearchHit, 'curated'> & { curated: number }>).map(
    (r) => ({ ...r, curated: Boolean(r.curated) }),
  );
}

// ---------------------------------------------------------------------------
// Leitura de versículos e capítulos completos (JOIN lexicon + decodeMorphCode)
// ---------------------------------------------------------------------------
interface VerseRow {
  id: string;
  corpus_id: CorpusId;
  versification: 'mt' | 'lxx';
  book: string;
  book_order: number;
  chapter: number;
  verse: number;
  ref_label: string;
  greek_text: string;
  literal_pt: string;
  almeida_pt: string;
  notes_pt: string | null;
}

interface TokenJoinRow {
  verse_id: string;
  surface: string;
  morph_code: string;
  pos_code: string;
  strongs: string;
  lemma: string;
  freq_nt: number;
  gloss_pt: string;
  definition_pt: string;
}

function mapVerseRow(row: VerseRow, tokens: MorphToken[]): NtVerse {
  return {
    id: row.id,
    corpusId: row.corpus_id,
    versification: row.versification,
    book: row.book,
    bookOrder: row.book_order,
    chapter: row.chapter,
    verse: row.verse,
    refLabel: row.ref_label,
    greekText: row.greek_text,
    literalPt: row.literal_pt,
    almeidaPt: row.almeida_pt,
    ...(row.notes_pt ? { notesPt: row.notes_pt } : {}),
    tokens,
  };
}

function mapTokenJoinRow(t: TokenJoinRow): MorphToken {
  const readerPt = CURATED_BY_STRONGS.has(t.strongs) ? undefined : getReaderGlossPt(t.strongs);
  return {
    surface: t.surface,
    lemma: t.lemma,
    morphCode: t.morph_code,
    pos: decodeMorphCode(t.pos_code, t.pos_code),
    parsingLabel: decodeMorphCode(t.pos_code, t.morph_code),
    strongs: t.strongs,
    freqNT: t.freq_nt,
    glossPt: readerPt ?? t.gloss_pt,
    lexiconDef: readerPt && (!t.definition_pt || t.definition_pt.startsWith('[Base EN]')) ? `[Reader PT] ${readerPt}` : t.definition_pt,
  };
}

const TOKEN_JOIN_SQL = `
  SELECT t.verse_id, t.surface, t.morph_code, t.pos_code, t.strongs,
         l.lemma, l.freq_nt, l.gloss_pt, l.definition_pt
    FROM tokens t
    JOIN lexicon l ON l.strongs = t.strongs
   WHERE t.verse_id IN (SELECT id FROM verses WHERE PLACEHOLDER)
   ORDER BY t.verse_id, t.token_index ASC`;

async function attachTokens(db: SQLiteDBConnection, rows: VerseRow[], whereSql: string, params: unknown[]): Promise<NtVerse[]> {
  if (!rows.length) return [];
  const tRes = await db.query(TOKEN_JOIN_SQL.replace('PLACEHOLDER', whereSql), params);
  const byVerse = new Map<string, MorphToken[]>();
  for (const raw of (tRes.values ?? []) as TokenJoinRow[]) {
    if (!byVerse.has(raw.verse_id)) byVerse.set(raw.verse_id, []);
    byVerse.get(raw.verse_id)!.push(mapTokenJoinRow(raw));
  }
  return rows.map((r) => mapVerseRow(r, byVerse.get(r.id) ?? []));
}

export async function getNativeVerseById(verseId: string): Promise<NtVerse | null> {
  const db = await getReadonlyConnection();
  if (!db) {
    const fb = await getWebFallback();
    const row = fb.byId.get(verseId);
    if (row) return expandWebVerse(fb, row);
    return fb.annotated.get(verseId) ?? null;
  }
  const vRes = await db.query('SELECT * FROM verses WHERE id = ? LIMIT 1', [verseId]);
  const row = vRes.values?.[0] as VerseRow | undefined;
  if (!row) return null;
  const [verse] = await attachTokens(db, [row], 'id = ?', [verseId]);
  return verse ?? null;
}

/** Devolve um capítulo inteiro do NT (ex.: João 3) com todos os tokens analisados. */
export async function getNativeChapter(bookOrder: number, chapter: number): Promise<NtVerse[]> {
  const db = await getReadonlyConnection();
  if (!db) {
    const fb = await getWebFallback();
    return fb.verses
      .filter((v) => v[0] === bookOrder && v[1] === chapter)
      .map((v) => expandWebVerse(fb, v));
  }
  const whereSql = 'book_order = ? AND chapter = ?';
  const vRes = await db.query(
    `SELECT * FROM verses WHERE ${whereSql} ORDER BY verse ASC`,
    [bookOrder, chapter],
  );
  return attachTokens(db, (vRes.values ?? []) as VerseRow[], whereSql, [bookOrder, chapter]);
}

export async function getNativeLexiconEntry(strongs: string): Promise<LexiconEntry | null> {
  const curated = CURATED_BY_STRONGS.get(strongs);
  if (curated) return curated;
  const readerPt = getReaderGlossPt(strongs);
  const db = await getReadonlyConnection();
  if (!db) {
    const fb = await getWebFallback();
    const m = fb.strongs[strongs];
    if (!m) return null;
    const { uncuratedToLexiconEntry } = await import('../data/curatedLexicon');
    const entry = uncuratedToLexiconEntry(m);
    return readerPt
      ? { ...entry, glossPt: readerPt, definitionPt: entry.definitionPt.startsWith('[Base EN]') ? `[Reader PT] ${readerPt}. ${entry.definitionPt}` : entry.definitionPt }
      : entry;
  }
  const res = await db.query(
    `SELECT strongs, lemma, transliteration, gloss_pt AS glossPt, definition_pt AS definitionPt,
            pos, freq_nt AS freqNT, curated, root, example_ref AS exampleRef, example_greek AS exampleGreek
       FROM lexicon WHERE strongs = ? LIMIT 1`,
    [strongs],
  );
  const row = res.values?.[0] as (Omit<LexiconEntry, 'curated'> & { curated: number }) | undefined;
  if (!row) return null;
  const entry: LexiconEntry = { ...row, curated: Boolean(row.curated) };
  return readerPt && !entry.curated
    ? { ...entry, glossPt: readerPt, definitionPt: entry.definitionPt.startsWith('[Base EN]') ? `[Reader PT] ${readerPt}. ${entry.definitionPt}` : entry.definitionPt }
    : entry;
}

/** Ocorrências reais de um lema Strong no NT (para Detetive de Raízes / Léxis / radar de uso). */
export async function getNativeStrongsOccurrences(strongs: string, limit = 30): Promise<NativeVerseSearchHit[]> {
  const db = await getReadonlyConnection();
  if (!db) {
    const fb = await getWebFallback();
    const sNum = Number.parseInt(strongs.replace(/^G/i, ''), 10);
    return fb.verses
      .filter((v) => v[4].some((t) => t[1] === sNum))
      .slice(0, limit)
      .map((v) => {
        const e = expandWebVerse(fb, v);
        return { id: e.id, refLabel: e.refLabel, greekText: e.greekText, literalPt: e.literalPt };
      });
  }
  const res = await db.query(
    `SELECT DISTINCT v.id, v.ref_label AS refLabel, v.greek_text AS greekText, v.literal_pt AS literalPt
       FROM tokens t JOIN verses v ON v.id = t.verse_id
      WHERE t.strongs = ?
      ORDER BY v.book_order, v.chapter, v.verse
      LIMIT ?`,
    [strongs, limit],
  );
  return (res.values ?? []) as NativeVerseSearchHit[];
}
