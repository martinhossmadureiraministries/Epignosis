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

const POS_MAP: Record<string, string> = {
  N: 'Substantivo',
  V: 'Verbo',
  A: 'Adjetivo',
  RA: 'Artigo Definido',
  RP: 'Pronome Pessoal',
  RD: 'Pronome Demonstrativo',
  RR: 'Pronome Relativo',
  P: 'Preposição',
  C: 'Conjunção',
  D: 'Advérbio',
  X: 'Partícula',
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
  Y: 'Mais-que-perfeito',
};

const VOICE_MAP: Record<string, string> = {
  A: 'Ativa',
  M: 'Média',
  P: 'Passiva',
};

const MOOD_MAP: Record<string, string> = {
  I: 'Indicativo',
  S: 'Subjuntivo',
  O: 'Optativo',
  D: 'Imperativo',
  N: 'Infinitivo',
  P: 'Particípio',
};

/**
 * Decodes compact MorphGNT-style codes (e.g. "N-DSM", "V-AAI-1S", "V-PAI-3S", "RA-NSF")
 * into human-readable Portuguese morphological analysis.
 */
export function decodeMorphCode(posRaw: string, parseRaw: string): string {
  const pos = POS_MAP[posRaw] ?? posRaw;
  if (!parseRaw || parseRaw === '--------') return pos;

  const p = parseRaw.replace(/-/g, '');
  if (posRaw === 'V' || posRaw.startsWith('V')) {
    const tense = TENSE_MAP[p[0]] ?? '';
    const voice = VOICE_MAP[p[1]] ?? '';
    const mood = MOOD_MAP[p[2]] ?? '';
    const person = p[3] && /[123]/.test(p[3]) ? `${p[3]}ª pessoa` : '';
    const num = NUMBER_MAP[p[4]] ?? '';
    const parts = [pos, tense, voice, mood, person, num].filter(Boolean);
    return parts.join(', ');
  }

  const c = CASE_MAP[p[0]] ?? '';
  const n = NUMBER_MAP[p[1]] ?? '';
  const g = GENDER_MAP[p[2]] ?? '';
  const parts = [pos, c, n, g].filter(Boolean);
  return parts.join(', ');
}

/**
 * Parses custom JSON imported by the user (either an array of NtVerse or an object with verses array).
 */
export function parseImportedVersesJson(jsonText: string): NtVerse[] {
  const parsed: unknown = JSON.parse(jsonText);
  const arr = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { verses?: unknown[] }).verses)
      ? (parsed as { verses: unknown[] }).verses
      : null;

  if (!arr) {
    throw new Error('Formato JSON inválido. Envie uma lista de versículos no padrão SBLGNT/Koiné Studio.');
  }

  return arr.map((item, idx) => {
    const v = item as Partial<NtVerse>;
    if (!v.id || !v.greekText || !Array.isArray(v.tokens)) {
      throw new Error(`Versículo na posição ${idx + 1} está incompleto (id, greekText e tokens são obrigatórios).`);
    }
    return {
      id: String(v.id),
      book: String(v.book ?? 'Personalizado'),
      bookOrder: Number(v.bookOrder ?? 99),
      chapter: Number(v.chapter ?? 1),
      verse: Number(v.verse ?? idx + 1),
      refLabel: String(v.refLabel ?? v.id),
      greekText: String(v.greekText),
      literalPt: String(v.literalPt ?? 'Tradução literal importada.'),
      almeidaPt: String(v.almeidaPt ?? 'Texto importado pelo usuário.'),
      notesPt: v.notesPt ? String(v.notesPt) : undefined,
      tokens: v.tokens.map((t) => ({
        surface: String(t.surface ?? ''),
        lemma: String(t.lemma ?? t.surface ?? ''),
        morphCode: String(t.morphCode ?? 'X'),
        pos: String(t.pos ?? 'Palavra'),
        parsingLabel: String(t.parsingLabel ?? decodeMorphCode(t.pos ?? 'X', t.morphCode ?? '')),
        strongs: String(t.strongs ?? 'G0000'),
        freqNT: Number(t.freqNT ?? 1),
        glossPt: String(t.glossPt ?? '—'),
        lexiconDef: String(t.lexiconDef ?? 'Entrada léxica importada.'),
      })),
    };
  });
}
