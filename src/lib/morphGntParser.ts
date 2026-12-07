import { normalizeGreekNFC } from './greekOrthography';
import { getSrsKey } from './sm2';

export type CorpusId = 'nt' | 'lxx' | 'fathers';

export interface MorphToken {
  surface: string;
  lemma: string;
  morphCode: string;
  pos: string;
  parsingLabel: string;
  strongs: string;
  freqNT: number;
  glossPt: string;
  lexiconDef: string;
}

export interface NtVerse {
  id: string; // e.g. "JHN.1.1"
  corpusId?: CorpusId; // default 'nt'
  versification?: 'mt' | 'lxx';
  book: string;
  bookOrder: number;
  chapter: number;
  verse: number;
  refLabel: string; // e.g. "João 1:1"
  greekText: string;
  literalPt: string;
  almeidaPt: string;
  notesPt?: string;
  tokens: MorphToken[];
}

/** Ordenação canónica determinística: NT -> LXX -> Pais, depois livro/capítulo/versículo. */
export function compareVersesCanonically(a: NtVerse, b: NtVerse): number {
  const corpusRank = (c: NtVerse['corpusId']) => (c === 'lxx' ? 1 : c === 'fathers' ? 2 : 0);
  return (
    corpusRank(a.corpusId) - corpusRank(b.corpusId) ||
    a.bookOrder - b.bookOrder ||
    a.chapter - b.chapter ||
    a.verse - b.verse ||
    a.id.localeCompare(b.id)
  );
}

const POS_MAP: Record<string, string> = {
  N: 'Substantivo',
  V: 'Verbo',
  A: 'Adjetivo',
  RA: 'Artigo Definido',
  RP: 'Pronome Pessoal',
  RD: 'Pronome Demonstrativo',
  RR: 'Pronome Relativo',
  RI: 'Pronome Interrogativo',
  RX: 'Pronome Indefinido',
  RC: 'Adjetivo Comparativo',
  RE: 'Pronome Recíproco',
  RN: 'Pronome Negativo',
  M: 'Numeral',
  P: 'Preposição',
  C: 'Conjunção',
  D: 'Advérbio',
  I: 'Interjeição',
  Q: 'Partícula Condicional',
  X: 'Partícula',
};

const POS_LABEL_TO_CODE: Record<string, string> = {
  substantivo: 'N',
  verbo: 'V',
  adjetivo: 'A',
  artigo: 'RA',
  'artigo definido': 'RA',
  pronome: 'RP',
  'pronome pessoal': 'RP',
  'pronome demonstrativo': 'RD',
  'pronome relativo': 'RR',
  preposição: 'P',
  preposicao: 'P',
  conjunção: 'C',
  conjuncao: 'C',
  advérbio: 'D',
  adverbio: 'D',
  numeral: 'M',
  interjeição: 'I',
  interjeicao: 'I',
  partícula: 'X',
  particula: 'X',
};

const DEGREE_MAP: Record<string, string> = {
  C: 'Comparativo',
  S: 'Superlativo',
};

const CASE_MAP: Record<string, string> = {
  N: 'Nominativo',
  G: 'Genitivo',
  D: 'Dativo',
  A: 'Acusativo',
  V: 'Vocativo',
};

const NUMBER_MAP: Record<string, string> = {
  S: 'Singular',
  P: 'Plural',
};

const GENDER_MAP: Record<string, string> = {
  M: 'Masculino',
  F: 'Feminino',
  N: 'Neutro',
};

const TENSE_MAP: Record<string, string> = {
  P: 'Presente',
  I: 'Imperfeito',
  F: 'Futuro',
  A: 'Aoristo',
  X: 'Perfeito',
  R: 'Perfeito',
  Y: 'Mais-que-perfeito',
};

const VOICE_MAP: Record<string, string> = {
  A: 'Ativa',
  M: 'Média',
  P: 'Passiva',
  E: 'Média/Passiva',
  D: 'Deponente',
};

const MOOD_MAP: Record<string, string> = {
  I: 'Indicativo',
  S: 'Subjuntivo',
  O: 'Optativo',
  D: 'Imperativo',
  M: 'Imperativo',
  N: 'Infinitivo',
  P: 'Particípio',
};

export function resolvePosCode(posRaw: string | undefined, parseRaw: string | undefined): string {
  const raw = (posRaw ?? '').trim();
  if (POS_MAP[raw]) return raw;
  const mapped = POS_LABEL_TO_CODE[raw.toLowerCase()];
  if (mapped) return mapped;
  const trimmedParse = (parseRaw ?? '').trim();
  if (!raw && POS_MAP[trimmedParse]) return trimmedParse;
  const fromParse = trimmedParse.match(/^([A-Z]{1,2})-/);
  if (fromParse?.[1] && POS_MAP[fromParse[1]]) return fromParse[1];
  return raw || 'X';
}

export function stripPosPrefix(parseRaw: string): string {
  const trimmed = parseRaw.trim();
  if (/^(--------|-+)$/.test(trimmed)) return '';
  if (POS_MAP[trimmed]) return '';
  return trimmed.replace(/^[A-Z]{1,2}-/, '').replace(/-/g, '');
}

/**
 * Decodifica códigos MorphGNT com ou sem prefixo POS:
 *   ('N', 'DSM') ou ('', 'N-DSM') -> 'Substantivo, Dativo, Singular, Masculino'
 *   ('V', 'AAI1S') ou ('', 'V-AAI-1S') -> 'Verbo, Aoristo, Ativa, Indicativo, 1ª pessoa, Singular'
 *   ('V', 'AAPNSM') ou ('', 'V-AAP-NSM') -> 'Verbo, Aoristo, Ativa, Particípio, Nominativo, Singular, Masculino'
 */
export function decodeMorphCode(posRaw: string, parseRaw: string): string {
  const posCode = resolvePosCode(posRaw, parseRaw);
  const pos = POS_MAP[posCode] ?? (posRaw && !POS_MAP[posRaw] ? posRaw : 'Partícula');
  const p = stripPosPrefix(parseRaw);
  if (!p) return pos;

  if (posCode === 'V') {
    const tense = TENSE_MAP[p[0] ?? ''] ?? '';
    const voice = VOICE_MAP[p[1] ?? ''] ?? '';
    const moodCode = p[2] ?? '';
    const mood = MOOD_MAP[moodCode] ?? '';

    if (moodCode === 'P') {
      // Particípio: [Tempo][Voz][Modo][Caso][Número][Género]
      const c = CASE_MAP[p[3] ?? ''] ?? '';
      const n = NUMBER_MAP[p[4] ?? ''] ?? '';
      const g = GENDER_MAP[p[5] ?? ''] ?? '';
      return [pos, tense, voice, mood, c, n, g].filter(Boolean).join(', ');
    }
    if (moodCode === 'N') {
      return [pos, tense, voice, mood].filter(Boolean).join(', ');
    }

    const person = p[3] && /[123]/.test(p[3]) ? `${p[3]}ª pessoa` : '';
    const num = NUMBER_MAP[p[4] ?? ''] ?? '';
    return [pos, tense, voice, mood, person, num].filter(Boolean).join(', ');
  }

  if (posCode === 'D' || posCode === 'RC') {
    // Advérbios e RC com grau: [C/S] em vez de [Caso][Número][Género]
    const degree = DEGREE_MAP[p[0] ?? ''] ?? '';
    if (degree || p.length <= 2) return [pos, degree].filter(Boolean).join(', ');
  }

  const c = CASE_MAP[p[0] ?? ''] ?? '';
  const n = NUMBER_MAP[p[1] ?? ''] ?? '';
  const g = GENDER_MAP[p[2] ?? ''] ?? '';
  const degree = DEGREE_MAP[p[3] ?? ''] ?? '';
  return [pos, c, n, g, degree].filter(Boolean).join(', ');
}

export interface ImportedTokenInput {
  surface?: unknown;
  lemma?: unknown;
  morphCode?: unknown;
  pos?: unknown;
  parsingLabel?: unknown;
  strongs?: unknown;
  freqNT?: unknown;
  glossPt?: unknown;
  lexiconDef?: unknown;
}

/**
 * Faz parse de JSON importado (array de versículos ou objeto { verses: [...] }).
 * Normaliza todo o grego para NFC e resolve chaves Strong canónicas.
 */
export function parseImportedVersesJson(jsonText: string): NtVerse[] {
  const parsed: unknown = JSON.parse(jsonText);
  const arr: unknown[] | null = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { verses?: unknown[] }).verses)
      ? (parsed as { verses: unknown[] }).verses
      : null;

  if (!arr || arr.length === 0) {
    throw new Error('Formato JSON inválido ou vazio. Envie uma lista de versículos no padrão SBLGNT/Epignósis Koiné.');
  }

  const seenIds = new Set<string>();

  return arr.map((item, idx) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`Versículo na posição ${idx + 1} não é um objeto válido.`);
    }
    const v = item as Partial<NtVerse>;
    if (!v.id || !v.greekText || !Array.isArray(v.tokens)) {
      throw new Error(
        `Versículo na posição ${idx + 1} está incompleto (id, greekText e tokens são obrigatórios).`,
      );
    }
    const id = String(v.id).trim();
    if (!/^[A-Za-z0-9_.-]{1,48}$/.test(id)) {
      throw new Error(`ID de versículo inválido na posição ${idx + 1}: "${id}".`);
    }
    if (seenIds.has(id)) {
      throw new Error(`ID de versículo duplicado no ficheiro: "${id}".`);
    }
    seenIds.add(id);

    return {
      id,
      corpusId: v.corpusId === 'lxx' || v.corpusId === 'fathers' ? v.corpusId : 'nt',
      ...(v.versification === 'lxx' ? { versification: 'lxx' } : {}),
      book: String(v.book ?? 'Personalizado'),
      bookOrder: Number.isFinite(Number(v.bookOrder)) ? Number(v.bookOrder) : 99,
      chapter: Number.isFinite(Number(v.chapter)) ? Number(v.chapter) : 1,
      verse: Number.isFinite(Number(v.verse)) ? Number(v.verse) : idx + 1,
      refLabel: String(v.refLabel ?? v.id),
      greekText: normalizeGreekNFC(String(v.greekText)),
      literalPt: String(v.literalPt ?? 'Tradução literal importada.'),
      almeidaPt: String(v.almeidaPt ?? 'Texto importado pelo utilizador.'),
      ...(v.notesPt ? { notesPt: String(v.notesPt) } : {}),
      tokens: (v.tokens as ImportedTokenInput[]).map((t) => {
        const surface = normalizeGreekNFC(String(t.surface ?? ''));
        const lemma = normalizeGreekNFC(String(t.lemma ?? surface));
        const morphCode = String(t.morphCode ?? 'X');
        const pos = String(t.pos ?? '');
        return {
          surface,
          lemma,
          morphCode,
          pos: pos || 'Palavra',
          parsingLabel: String(t.parsingLabel ?? decodeMorphCode(pos, morphCode)),
          strongs: getSrsKey(t.strongs == null ? undefined : String(t.strongs), lemma),
          freqNT: Math.max(1, Number(t.freqNT ?? 1) || 1),
          glossPt: String(t.glossPt ?? '—'),
          lexiconDef: String(t.lexiconDef ?? 'Entrada léxica importada.'),
        };
      }),
    };
  });
}
