/** Catálogo da página publicada por Eddy Lanz, consultada em 2026-12-06.
 * As séries compactam os nomes constantes da página; a exceção de Atos 21 é explícita.
 * Isto regista ligações, não indica que os ficheiros foram testados ou licenciados.
 */
export const EDDY_LANZ_SOURCE_URL = 'https://www.lanz.li/index.php/9-overview-article/13-sbl-greek-new-testament-audio-mp3-files';
const BASE = 'https://www.lanz.li/grnt/';

// Ordem de livro da app (40–66), caminho/prefixo e número de capítulos listados.
const SERIES: Readonly<Record<number, { prefix: string; chapters: number; width?: number; single?: string; overrides?: Readonly<Record<number, string>> }>> = {
  40: { prefix: 'ev/01-Mt-', chapters: 28 },
  41: { prefix: 'ev/02-Mark-', chapters: 16 },
  42: { prefix: 'ev/03-Luke-', chapters: 24 },
  43: { prefix: 'ev/04-John-', chapters: 21 },
  44: { prefix: 'acts/05-Acts-', chapters: 28, overrides: { 21: 'acts/05-Acts-21a.mp3' } },
  45: { prefix: 'cp/06-Rom-', chapters: 16 },
  46: { prefix: 'cp/07-1-Cor-', chapters: 16 },
  47: { prefix: 'cp/08-2-Cor-', chapters: 13 },
  48: { prefix: 'cp/09-Gal-', chapters: 6 },
  49: { prefix: 'cp/10-Eph-', chapters: 6 },
  50: { prefix: 'cp/11-Phil-', chapters: 4 },
  51: { prefix: 'cp/12-Col-', chapters: 4 },
  52: { prefix: 'cp/13-1-Thess-', chapters: 5 },
  53: { prefix: 'cp/14-2-Thess-', chapters: 3 },
  54: { prefix: 'cp/15-1Tim-', chapters: 6 },
  55: { prefix: 'cp/16-2Tim-', chapters: 4 },
  56: { prefix: 'cp/17-Tit-', chapters: 3 },
  57: { prefix: 'cp/18-Philemon-', chapters: 1 },
  58: { prefix: 'cp/19-Heb-', chapters: 13 },
  59: { prefix: 'cath-eps/20-James-', chapters: 5, width: 1 },
  60: { prefix: 'cath-eps/21-1-Peter-', chapters: 5, width: 1 },
  61: { prefix: 'cath-eps/22-2-Peter-', chapters: 3, width: 1 },
  62: { prefix: 'cath-eps/23-1-John-', chapters: 5, width: 1 },
  63: { prefix: '', chapters: 1, single: 'cath-eps/24-2-John.mp3' },
  64: { prefix: '', chapters: 1, single: 'cath-eps/25-3-John.mp3' },
  65: { prefix: 'cath-eps/26-Jude-', chapters: 1, width: 1 },
  66: { prefix: 'rev/27-Revelation-', chapters: 22 },
};

export function getEddyLanzChapterUrl(bookOrder: number, chapter: number): string | null {
  const entry = SERIES[bookOrder];
  if (!entry || !Number.isInteger(chapter) || chapter < 1 || chapter > entry.chapters) return null;
  const path = entry.single ?? entry.overrides?.[chapter]
    ?? `${entry.prefix}${String(chapter).padStart(entry.width ?? 2, '0')}.mp3`;
  return BASE + path;
}
