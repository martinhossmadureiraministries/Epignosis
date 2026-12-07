import catalogJson from './generated/bookCatalog.json';

export interface NtBookInfo {
  /** Ordem canónica usada no MorphGNT: Mateus=40 … Apocalipse=66. */
  order: number;
  /** Código USFM do versículo: MAT, MRK, LUK, JHN, ACT, ROM, 1CO … REV. */
  code: string;
  name: string;
  abbr: string;
  chapters: number;
  verses: number;
  /** Índice 0 = capítulo 1 → n.º do último versículo desse capítulo no SBLGNT. */
  versesPerChapter: number[];
  /** Versículos da numeração TR/KJV ausentes do texto principal do SBLGNT (ex.: Mt 17:21; Jo 8:1–11; At 8:37). */
  omittedVerses: Array<{ chapter: number; verses: number[] }>;
}

export const NT_BOOK_CATALOG: readonly NtBookInfo[] = catalogJson as NtBookInfo[];

const BY_ORDER = new Map<number, NtBookInfo>(NT_BOOK_CATALOG.map((b) => [b.order, b]));
const BY_CODE = new Map<string, NtBookInfo>(NT_BOOK_CATALOG.map((b) => [b.code, b]));

export function getBookByOrder(order: number): NtBookInfo | undefined {
  return BY_ORDER.get(order);
}

export function getBookByCode(code: string): NtBookInfo | undefined {
  return BY_CODE.get(code.toUpperCase());
}

export function makeVerseId(bookCode: string, chapter: number, verse: number): string {
  return `${bookCode.toUpperCase()}.${chapter}.${verse}`;
}

export function formatRefLabel(bookOrder: number, chapter: number, verse: number): string {
  const book = getBookByOrder(bookOrder);
  return `${book?.name ?? 'NT'} ${chapter}:${verse}`;
}

/** Total de versículos do NT no corpus SBLGNT (7.927). */
export const TOTAL_NT_VERSES = NT_BOOK_CATALOG.reduce((sum, b) => sum + b.verses, 0);

/** Formata intervalos consecutivos: [1,2,3,5,7] → "1–3, 5, 7". */
export function formatVerseRanges(verses: number[]): string {
  if (!verses.length) return '';
  const parts: string[] = [];
  let start = verses[0]!;
  let end = start;
  for (let i = 1; i <= verses.length; i++) {
    const v = verses[i];
    if (v === end + 1) {
      end = v;
      continue;
    }
    parts.push(start === end ? `${start}` : `${start}–${end}`);
    if (v !== undefined) start = end = v;
  }
  return parts.join(', ');
}
