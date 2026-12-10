import { stripGreekDiacritics } from './greekPhonetics';
import { getBookByOrder } from '../data/ntBooks';

export type DeclensionCase = 'N' | 'G' | 'D' | 'A' | 'V';
export type DeclensionNumber = 'S' | 'P';
export const CASE_LABEL: Record<DeclensionCase, string> = { N: 'Nominativo', G: 'Genitivo', D: 'Dativo', A: 'Acusativo', V: 'Vocativo' };
export const CASE_ORDER: DeclensionCase[] = ['N', 'G', 'D', 'A', 'V'];
export interface ModelCell { singular: string[]; plural: string[] }
export interface DeclensionModel { id: string; title: string; strongs: string; description: string; clue: string; lesson: string; cells: Record<DeclensionCase, ModelCell> }

/** Modelos didáticos selecionados: não são resultados inferidos do corpus. */
export const DECLENSION_MODELS: readonly DeclensionModel[] = [
  { id: 'graphe', title: 'ἡ γραφή', strongs: 'G1124', description: '1.ª declinação · feminino em -η', clue: 'Genitivo singular -ῆς; dativo singular com iota subscrito. Os plurais de 1.ª em genitivo aqui têm -ῶν.', lesson: 'gr102-u1-l1', cells: {
    N: { singular: ['γραφή'], plural: ['γραφαί'] }, G: { singular: ['γραφῆς'], plural: ['γραφῶν'] }, D: { singular: ['γραφῇ'], plural: ['γραφαῖς'] }, A: { singular: ['γραφήν'], plural: ['γραφάς'] }, V: { singular: ['γραφή'], plural: ['γραφαί'] },
  } },
  { id: 'aletheia', title: 'ἡ ἀλήθεια', strongs: 'G225', description: '1.ª declinação · feminino em -α', clue: 'O α é mantido no genitivo e dativo singular; compare ἀληθείας com o acusativo plural idêntico.', lesson: 'gr102-u1-l1', cells: {
    N: { singular: ['ἀλήθεια'], plural: ['ἀλήθειαι'] }, G: { singular: ['ἀληθείας'], plural: ['ἀληθειῶν'] }, D: { singular: ['ἀληθείᾳ'], plural: ['ἀληθείαις'] }, A: { singular: ['ἀλήθειαν'], plural: ['ἀληθείας'] }, V: { singular: ['ἀλήθεια'], plural: ['ἀλήθειαι'] },
  } },
  { id: 'logos', title: 'ὁ λόγος', strongs: 'G3056', description: '2.ª declinação · masculino em -ος', clue: 'Compare nominativo plural λόγοι, acusativo λόγους e dativo λόγοις; o vocativo singular é λόγε.', lesson: 'gr102-u1-l1', cells: {
    N: { singular: ['λόγος'], plural: ['λόγοι'] }, G: { singular: ['λόγου'], plural: ['λόγων'] }, D: { singular: ['λόγῳ'], plural: ['λόγοις'] }, A: { singular: ['λόγον'], plural: ['λόγους'] }, V: { singular: ['λόγε'], plural: ['λόγοι'] },
  } },
  { id: 'ergon', title: 'τὸ ἔργον', strongs: 'G2041', description: '2.ª declinação · neutro em -ον', clue: 'Nominativo, acusativo e vocativo neutros coincidem em cada número; não confunda coincidência formal com função.', lesson: 'gr102-u1-l1', cells: {
    N: { singular: ['ἔργον'], plural: ['ἔργα'] }, G: { singular: ['ἔργου'], plural: ['ἔργων'] }, D: { singular: ['ἔργῳ'], plural: ['ἔργοις'] }, A: { singular: ['ἔργον'], plural: ['ἔργα'] }, V: { singular: ['ἔργον'], plural: ['ἔργα'] },
  } },
  { id: 'soma', title: 'τὸ σῶμα', strongs: 'G4983', description: '3.ª declinação · neutro em -μα / -ματ-', clue: 'O tema oblíquo contém τ: σώματος. No dativo plural aparece σώμασι ou σώμασιν; neutro N/A/V coincide.', lesson: 'gr102-u2-l1', cells: {
    N: { singular: ['σῶμα'], plural: ['σώματα'] }, G: { singular: ['σώματος'], plural: ['σωμάτων'] }, D: { singular: ['σώματι'], plural: ['σώμασι', 'σώμασιν'] }, A: { singular: ['σῶμα'], plural: ['σώματα'] }, V: { singular: ['σῶμα'], plural: ['σώματα'] },
  } },
  { id: 'pater', title: 'ὁ πατήρ', strongs: 'G3962', description: '3.ª declinação · parentesco, tema variável', clue: 'Compare πατήρ, πατρός, πατέρα e vocativo πάτερ; no dativo plural πατράσι(ν) o tema e o acento mudam.', lesson: 'gr102-u2-l1', cells: {
    N: { singular: ['πατήρ'], plural: ['πατέρες'] }, G: { singular: ['πατρός'], plural: ['πατέρων'] }, D: { singular: ['πατρί'], plural: ['πατράσι', 'πατράσιν'] }, A: { singular: ['πατέρα'], plural: ['πατέρας'] }, V: { singular: ['πάτερ'], plural: ['πατέρες'] },
  } },
];

/** Normalização APENAS para pesquisa ampla: ignora acentos, espíritos, iota subscrito e sigma final. */
export function normalizeLookup(value: string): string { return stripGreekDiacritics(value.trim()).replace(/ς/g, 'σ'); }
/** Avaliação de produção mantém acentos, espíritos e iota subscrito. */
export function gradeDeclension(input: string, answers: readonly string[]): 'empty' | 'exact' | 'diacritics' | 'wrong' {
  const cleaned = input.trim().normalize('NFC').toLocaleLowerCase('el');
  if (!cleaned) return 'empty';
  if (answers.some((answer) => answer.normalize('NFC').toLocaleLowerCase('el') === cleaned)) return 'exact';
  if (answers.some((answer) => normalizeLookup(answer) === normalizeLookup(cleaned))) return 'diacritics';
  return 'wrong';
}

export type CompactToken = [string, number, string];
export type CompactVerse = [number, number, number, string, CompactToken[], 0 | 1];
export type LexiconIndex = Record<string, { l: string; f: number; p: string }>;
export interface AttestedSource { bookOrder: number; chapter: number; verse: number; label: string }
export interface AttestedForm { surface: string; morphCode: string; grammaticalCase: DeclensionCase; number: DeclensionNumber; gender: string | null; count: number; source: AttestedSource }

/** Aceita formas nominais e particípios; não inventa género para pronomes sem género no código. */
export function parseNominalMorph(code: string): { grammaticalCase: DeclensionCase; number: DeclensionNumber; gender: string | null } | null {
  const nominal = /^(?:N|A|RA|RP|RD|RR|RI|RX|RC|RE|RN|M)-([NGDAV])([SP])([MFN])?[CS]?$/.exec(code);
  const participle = /^V-[A-Z]{2}P-([NGDAV])([SP])([MFN])$/.exec(code);
  const match = nominal ?? participle;
  return match ? { grammaticalCase: match[1] as DeclensionCase, number: match[2] as DeclensionNumber, gender: match[3] ?? null } : null;
}

export function findLemmaMatches(query: string, verses: readonly CompactVerse[], lexicon: LexiconIndex): string[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  if (/^g?\d+$/i.test(trimmed)) {
    const id = `G${Number(trimmed.replace(/^g/i, ''))}`;
    return lexicon[id] ? [id] : [];
  }
  const term = normalizeLookup(trimmed);
  if (!term) return [];
  const found = new Set<string>();
  for (const [id, entry] of Object.entries(lexicon)) if (normalizeLookup(entry.l) === term) found.add(id);
  for (const row of verses) for (const [surface, number] of row[4]) if (normalizeLookup(surface) === term && lexicon[`G${number}`]) found.add(`G${number}`);
  return [...found].sort((a, b) => lexicon[b]!.f - lexicon[a]!.f || Number(a.slice(1)) - Number(b.slice(1)));
}

/** Apenas observações do texto etiquetado, sem gerar células ou assumir a inexistência gramatical. */
export function collectAttestedForms(strongs: string, verses: readonly CompactVerse[]): AttestedForm[] {
  const number = Number(strongs.replace(/^G/i, ''));
  if (!Number.isSafeInteger(number) || number <= 0) return [];
  const groups = new Map<string, AttestedForm>();
  for (const [bookOrder, chapter, verse, , tokens] of verses) {
    for (const [surface, s, morphCode] of tokens) {
      if (s !== number) continue;
      const parsed = parseNominalMorph(morphCode);
      if (!parsed) continue;
      const key = `${surface.normalize('NFC')}\u0000${morphCode}`;
      const prior = groups.get(key);
      if (prior) { prior.count++; continue; }
      const book = getBookByOrder(bookOrder);
      groups.set(key, { surface, morphCode, ...parsed, count: 1, source: { bookOrder, chapter, verse, label: `${book?.abbr ?? 'NT'} ${chapter}:${verse}` } });
    }
  }
  return [...groups.values()].sort((a, b) => CASE_ORDER.indexOf(a.grammaticalCase) - CASE_ORDER.indexOf(b.grammaticalCase) || a.number.localeCompare(b.number) || a.morphCode.localeCompare(b.morphCode) || a.surface.localeCompare(b.surface, 'el'));
}
