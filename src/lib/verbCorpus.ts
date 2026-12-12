import { getBookByOrder } from '../data/ntBooks';
import { normalizeLookup, type CompactVerse } from './declension';
import { decodeMorphCode } from './morphGntParser';
import { VERB_PERSONS, type VerbPerson } from './verbWorkshop';

export interface VerbLexiconIndexEntry { l: string; f: number; p: string; t?: string }
export type VerbLexiconIndex = Record<string, VerbLexiconIndexEntry>;
export interface VerbCorpusForm {
  surface: string; morphCode: string; group: string; person: VerbPerson | null;
  count: number; source: { bookOrder: number; chapter: number; verse: number; label: string; verseId: string };
}

/** As etiquetas são as do corpus, não inferências aplicáveis fora do versículo. */
export function parseCorpusVerbCode(code: string): { group: string; person: VerbPerson | null } | null {
  const m = /^V-([PIFAXRY][AMPED][ISODMNP])(?:-([123][SP]|[NGDAV][SP][MFN]))?$/.exec(code);
  if (!m) return null;
  const group = m[1]!;
  const suffix = m[2];
  if (group[2] === 'N' && suffix !== undefined) return null;
  if (group[2] === 'P' && (!suffix || !/^[NGDAV][SP][MFN]$/.test(suffix))) return null;
  if (!['N', 'P'].includes(group[2]!) && (!suffix || !/^[123][SP]$/.test(suffix))) return null;
  return { group, person: suffix && /^[123][SP]$/.test(suffix) ? suffix as VerbPerson : null };
}
export function verbGroupLabel(group: string): string { return decodeMorphCode('V', `V-${group}`).replace(/^Verbo,?\s*/, ''); }

/** Pesquisa exata por Strong, lema, transliteração ou forma; distingue os Strong associados a verbos. */
export function findCorpusVerbs(query: string, verses: readonly CompactVerse[], lexicon: VerbLexiconIndex): string[] {
  const raw = query.trim();
  if (!raw) return [];
  const numeric = /^g?\d+$/i.test(raw) ? `G${Number(raw.replace(/^g/i, ''))}` : null;
  const term = normalizeLookup(raw);
  if (!term) return [];
  const candidates = new Set<number>();
  for (const [id, entry] of Object.entries(lexicon)) {
    if ((numeric && id === numeric) || (!numeric && (normalizeLookup(entry.l) === term || (entry.t && normalizeLookup(entry.t) === term)))) candidates.add(Number(id.slice(1)));
  }
  const found = new Set<string>();
  for (const row of verses) for (const [surface, strong, code] of row[4]) {
    if (!code.startsWith('V-')) continue;
    if (candidates.has(strong) || (!numeric && normalizeLookup(surface) === term)) found.add(`G${strong}`);
  }
  return [...found].filter((id) => Boolean(lexicon[id])).sort((a, b) => (lexicon[b]?.f ?? 0) - (lexicon[a]?.f ?? 0) || Number(a.slice(1)) - Number(b.slice(1)));
}

/** Agrupa forma + etiqueta sem colapsar homógrafos com análises diferentes. A referência é um exemplo real. */
export function collectCorpusVerbForms(strongs: string, verses: readonly CompactVerse[]): VerbCorpusForm[] {
  if (!/^G[1-9]\d*$/i.test(strongs)) return [];
  const id = Number(strongs.slice(1));
  const found = new Map<string, VerbCorpusForm>();
  for (const [bookOrder, chapter, verse, , tokens] of verses) for (const [surface, strong, morphCode] of tokens) {
    if (strong !== id || !morphCode.startsWith('V-')) continue;
    const parsed = parseCorpusVerbCode(morphCode);
    const key = `${surface.normalize('NFC')}\0${morphCode}`;
    const prior = found.get(key);
    if (prior) { prior.count++; continue; }
    const book = getBookByOrder(bookOrder);
    if (!book) continue;
    found.set(key, { surface, morphCode, group: parsed?.group ?? 'outros', person: parsed?.person ?? null, count: 1, source: { bookOrder, chapter, verse, label: `${book.abbr} ${chapter}:${verse}`, verseId: `${book.code}.${chapter}.${verse}` } });
  }
  return [...found.values()].sort((a, b) => a.morphCode.localeCompare(b.morphCode) || a.surface.localeCompare(b.surface, 'el'));
}
export function corpusVerbGroups(forms: readonly VerbCorpusForm[]): string[] {
  const moodOrder = ['I', 'S', 'D', 'O', 'N', 'P'];
  const tenseOrder = ['P', 'I', 'F', 'A', 'X', 'R', 'Y'];
  const voiceOrder = ['A', 'M', 'P', 'E', 'D'];
  const rank = (order: string[], value: string | undefined) => { const n = order.indexOf(value ?? ''); return n < 0 ? order.length : n; };
  return [...new Set(forms.map((form) => form.group))].sort((a, b) => rank(moodOrder, a[2]) - rank(moodOrder, b[2]) || rank(tenseOrder, a[0]) - rank(tenseOrder, b[0]) || rank(voiceOrder, a[1]) - rank(voiceOrder, b[1]) || a.localeCompare(b));
}
export function isFiniteVerbGroup(group: string): boolean { return ['I', 'S', 'D', 'O', 'M'].includes(group[2] ?? ''); }
export function presentPersons(forms: readonly VerbCorpusForm[]): VerbPerson[] {
  return VERB_PERSONS.filter((person) => forms.some((form) => form.person === person));
}

export interface CorpusVerbDirectoryEntry { strongs: string; lemma: string; transliteration: string; count: number }
/** Todas as associações Strong etiquetadas como verbo, inclusive as sem entrada lexical. */
export function corpusVerbDirectory(verses: readonly CompactVerse[], lexicon: VerbLexiconIndex): CorpusVerbDirectoryEntry[] {
  const counts = new Map<number, number>();
  for (const row of verses) for (const [, strong, code] of row[4]) {
    if (code.startsWith('V-')) counts.set(strong, (counts.get(strong) ?? 0) + 1);
  }
  return [...counts].map(([number, count]) => {
    const strongs = `G${number}`;
    return { strongs, lemma: lexicon[strongs]?.l ?? '', transliteration: lexicon[strongs]?.t ?? '', count };
  }).sort((a, b) => Number(a.strongs.slice(1)) - Number(b.strongs.slice(1)));
}
export function filterCorpusVerbDirectory(entries: readonly CorpusVerbDirectoryEntry[], query: string): CorpusVerbDirectoryEntry[] {
  const term = normalizeLookup(query.trim());
  if (!term) return [...entries];
  return entries.filter(entry => normalizeLookup(`${entry.strongs} ${entry.lemma} ${entry.transliteration}`).includes(term));
}
