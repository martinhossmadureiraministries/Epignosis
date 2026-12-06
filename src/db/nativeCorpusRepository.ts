import { CapacitorSQLite, SQLiteConnection, type SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Preferences } from '@capacitor/preferences';
import type { CorpusId, MorphToken, NtVerse } from '../lib/morphGntParser';
import { isNativeApp } from '../native/platform';

/**
 * Corpus SQLite imutável (F2):
 * - Empacotado em `public/assets/databases/epignosis_corpus.db` dentro do APK.
 * - Aberto SEMPRE em `readonly: true` — nenhum progresso do utilizador é escrito aqui.
 * - Todos os dados mutáveis (SM-2, lições, XP, traduções) vivem exclusivamente no Dexie (IndexedDB).
 */
export const CORPUS_DB_NAME = 'epignosis_corpus.db';
export const CORPUS_DB_VERSION = 1;
const VERSION_PREF_KEY = 'ek.corpusDbVersion';

export interface NativeCorpusMeta {
  available: boolean;
  version?: string;
  lexiconCount?: number;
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
      console.warn('[nativeCorpus] SQLite read-only indisponível; a usar Dexie em memória.', err);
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
    const [meta, lex, ver, tok] = await Promise.all([
      db.query("SELECT value FROM meta WHERE key = 'schema_version'"),
      db.query('SELECT COUNT(*) AS n FROM lexicon'),
      db.query('SELECT COUNT(*) AS n FROM verses'),
      db.query('SELECT COUNT(*) AS n FROM tokens'),
    ]);
    return {
      available: true,
      ...(meta.values?.[0]?.value ? { version: String(meta.values[0].value) } : {}),
      lexiconCount: Number(lex.values?.[0]?.n ?? 0),
      verseCount: Number(ver.values?.[0]?.n ?? 0),
      tokenCount: Number(tok.values?.[0]?.n ?? 0),
    };
  } catch {
    return { available: true };
  }
}

export async function searchNativeVerses(rawQuery: string, limit = 40): Promise<NativeVerseSearchHit[]> {
  const db = await getReadonlyConnection();
  const match = toFtsPrefixQuery(rawQuery);
  if (!db || !match) return [];
  const res = await db.query(
    `SELECT v.id, v.ref_label AS refLabel, v.greek_text AS greekText, v.literal_pt AS literalPt,
            snippet(verses_fts, 2, '<mark>', '</mark>', '…', 12) AS snippet
       FROM verses_fts
       JOIN verses v ON v.id = verses_fts.id
      WHERE verses_fts MATCH ?
      ORDER BY v.book_order, v.chapter, v.verse
      LIMIT ?`,
    [match, limit],
  );
  return (res.values ?? []) as NativeVerseSearchHit[];
}

export async function searchNativeLexicon(rawQuery: string, limit = 40): Promise<NativeLexiconSearchHit[]> {
  const db = await getReadonlyConnection();
  const match = toFtsPrefixQuery(rawQuery);
  if (!db || !match) return [];
  const res = await db.query(
    `SELECT l.strongs, l.lemma, l.gloss_pt AS glossPt, l.freq_nt AS freqNT
       FROM lexicon_fts
       JOIN lexicon l ON l.strongs = lexicon_fts.strongs
      WHERE lexicon_fts MATCH ?
      ORDER BY l.freq_nt DESC
      LIMIT ?`,
    [match, limit],
  );
  return (res.values ?? []) as NativeLexiconSearchHit[];
}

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

interface TokenRow {
  surface: string;
  lemma: string;
  morph_code: string;
  pos: string;
  parsing_label: string;
  strongs: string;
  freq_nt: number;
  gloss_pt: string;
  lexicon_def: string;
}

/** Lê um versículo completo + tokens do SQLite imutável sem o gravar no Dexie mutável. */
export async function getNativeVerseById(verseId: string): Promise<NtVerse | null> {
  const db = await getReadonlyConnection();
  if (!db || !verseId) return null;
  const vRes = await db.query('SELECT * FROM verses WHERE id = ? LIMIT 1', [verseId]);
  const row = vRes.values?.[0] as VerseRow | undefined;
  if (!row) return null;
  const tRes = await db.query(
    `SELECT surface, lemma, morph_code, pos, parsing_label, strongs, freq_nt, gloss_pt, lexicon_def
       FROM tokens WHERE verse_id = ? ORDER BY token_index ASC`,
    [verseId],
  );
  const tokens: MorphToken[] = ((tRes.values ?? []) as TokenRow[]).map((t) => ({
    surface: t.surface,
    lemma: t.lemma,
    morphCode: t.morph_code,
    pos: t.pos,
    parsingLabel: t.parsing_label,
    strongs: t.strongs,
    freqNT: t.freq_nt,
    glossPt: t.gloss_pt,
    lexiconDef: t.lexicon_def,
  }));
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
