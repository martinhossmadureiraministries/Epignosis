/**
 * Utilitários puros da Bancada de Estudo (v1.2.0):
 *  - Segmentação tipográfica de grego politónico inline dentro de prosa em português;
 *  - Glosa curta para alinhamento interlinear (sem despejar toda a gama semântica);
 *  - Classificação de códigos MorphGNT para realce exegético/sintático no texto grego.
 */

export interface TextRun {
  text: string;
  greek: boolean;
}

// Uma palavra grega (com sinais diacríticos combinantes NFD ou pré-compostos NFC) e elisão interna.
const GREEK_WORD_RE =
  /[\u0370-\u03FF\u1F00-\u1FFF](?:[\u0370-\u03FF\u1F00-\u1FFF\u0300-\u036F\u0340-\u0345]|[’'ʼ](?=[\u0370-\u03FF\u1F00-\u1FFF]))*/g;

export function hasGreek(text: string): boolean {
  return /[\u0370-\u03FF\u1F00-\u1FFF]/.test(text);
}

/**
 * Divide prosa mista PT/GR em segmentos, sem engolir pontuação latina circundante
 * (ex.: "sujeito (ὁ λόγος) é" → ["sujeito (", GR("ὁ"), " ", GR("λόγος"), ") é"]).
 */
export function tokenizeGreekRuns(text: string): TextRun[] {
  if (!text) return [];
  if (!hasGreek(text)) return [{ text, greek: false }];
  const runs: TextRun[] = [];
  let last = 0;
  for (const m of text.matchAll(GREEK_WORD_RE)) {
    const start = m.index ?? 0;
    if (start > last) runs.push({ text: text.slice(last, start), greek: false });
    runs.push({ text: m[0], greek: true });
    last = start + m[0].length;
  }
  if (last < text.length) runs.push({ text: text.slice(last), greek: false });
  return runs;
}

/**
 * Extrai a glosa curta principal para alinhar debaixo de cada palavra no modo interlinear.
 * Ex.: "palavra, verbo, razão, mensagem" → "palavra"; "aquele que (rel.)" → "aquele que".
 */
export function shortGloss(glossPt: string | undefined, maxLen = 18): string {
  if (!glossPt) return '—';
  const first = glossPt
    .replace(/\[Base[^\]]*\]/g, '')
    .split(/[,;·/\n]/)[0]!
    .replace(/\([^)]*\)/g, '')
    .trim();
  if (!first) return glossPt.slice(0, maxLen);
  if (first.length <= maxLen) return first;
  const cut = first.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace >= 8 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

// ---------------------------------------------------------------------------
// Realce exegético / sintático baseado nos códigos reais MorphGNT (8 posições)
// ---------------------------------------------------------------------------

export type HighlightFilter = 'none' | 'verbs' | 'cases' | 'participles' | 'discourse';

export const HIGHLIGHT_FILTER_OPTIONS: Array<{
  id: HighlightFilter;
  label: string;
  shortLabel: string;
  hint: string;
}> = [
  { id: 'none', label: 'Sem realce', shortLabel: 'Limpo', hint: 'Leitura limpa do texto grego' },
  { id: 'verbs', label: 'Sistema verbal', shortLabel: 'Verbos', hint: 'Indicativo, modos não-indicativos, infinitivo e particípio' },
  { id: 'cases', label: 'Casos nominais', shortLabel: 'Casos', hint: 'Nominativo, genitivo, dativo, acusativo e vocativo' },
  { id: 'participles', label: 'Particípios & Inf.', shortLabel: 'Particípios', hint: 'Particípios por tempo e infinitivos' },
  { id: 'discourse', label: 'Conectores', shortLabel: 'Discurso', hint: 'Conjunções, partículas lógicas e preposições' },
];

export type HighlightClass =
  | 'hl-verb-ind'
  | 'hl-verb-nonind'
  | 'hl-infinitive'
  | 'hl-participle-aor'
  | 'hl-participle-pres'
  | 'hl-participle-perf'
  | 'hl-case-nom'
  | 'hl-case-gen'
  | 'hl-case-dat'
  | 'hl-case-acc'
  | 'hl-case-voc'
  | 'hl-connector'
  | 'hl-preposition';

export const HIGHLIGHT_LEGEND: Record<
  Exclude<HighlightFilter, 'none'>,
  Array<{ cls: HighlightClass; label: string }>
> = {
  verbs: [
    { cls: 'hl-verb-ind', label: 'Indicativo' },
    { cls: 'hl-verb-nonind', label: 'Subj. · Imp. · Opt.' },
    { cls: 'hl-participle-aor', label: 'Particípio' },
    { cls: 'hl-infinitive', label: 'Infinitivo' },
  ],
  cases: [
    { cls: 'hl-case-nom', label: 'Nominativo' },
    { cls: 'hl-case-gen', label: 'Genitivo' },
    { cls: 'hl-case-dat', label: 'Dativo' },
    { cls: 'hl-case-acc', label: 'Acusativo' },
  ],
  participles: [
    { cls: 'hl-participle-pres', label: 'Pres. / Imperf.' },
    { cls: 'hl-participle-aor', label: 'Aoristo' },
    { cls: 'hl-participle-perf', label: 'Perfeito' },
    { cls: 'hl-infinitive', label: 'Infinitivo' },
  ],
  discourse: [
    { cls: 'hl-connector', label: 'Conector / Partícula' },
    { cls: 'hl-preposition', label: 'Preposição' },
  ],
};

import { resolvePosCode, stripPosPrefix } from './morphGntParser';

const CASE_POS = new Set(['N', 'A', 'RA', 'RD', 'RI', 'RR', 'RP', 'RX', 'RE', 'M']);
const PARTICLE_POS = new Set(['C', 'D', 'Q', 'X', 'T', 'I']);

/**
 * Analisa `pos` (código 'V'/'N' ou rótulo PT 'Verbo'/'Artigo') + `morphCode` MorphGNT
 * (ex.: 'V-PAS-3S', 'V-AAP-NSM', 'N-DSF', 'C', 'P') e devolve a classe de realce.
 */
export function getHighlightClass(
  pos: string | undefined,
  morphCode: string | undefined,
  filter: HighlightFilter,
): HighlightClass | null {
  if (filter === 'none' || (!pos && !morphCode)) return null;
  const mc = (morphCode ?? '').toUpperCase().trim();
  const p = resolvePosCode(pos, mc);
  const body = stripPosPrefix(mc);

  if (p === 'V' && body.length >= 3) {
    const tense = body[0]!;
    const mood = body[2]!;
    if (filter === 'verbs') {
      if (mood === 'P') return 'hl-participle-aor';
      if (mood === 'N') return 'hl-infinitive';
      if (mood === 'I') return 'hl-verb-ind';
      return 'hl-verb-nonind';
    }
    if (filter === 'participles') {
      if (mood === 'N') return 'hl-infinitive';
      if (mood !== 'P') return null;
      if (tense === 'A') return 'hl-participle-aor';
      if (tense === 'X' || tense === 'Y' || tense === 'R') return 'hl-participle-perf';
      return 'hl-participle-pres';
    }
    if (filter === 'cases' && mood === 'P') {
      return caseHighlight(body[3] ?? '');
    }
    return null;
  }

  if (filter === 'cases') {
    if (!CASE_POS.has(p) || !body) return null;
    // Pronome pessoal: [pessoa][caso][número]; restantes: [caso][número][género]
    if (p === 'RP' && /[123]/.test(body[0]!)) return caseHighlight(body[1] ?? '');
    return caseHighlight(body[0] ?? '');
  }

  if (filter === 'discourse') {
    if (PARTICLE_POS.has(p)) return 'hl-connector';
    if (p === 'P') return 'hl-preposition';
    return null;
  }

  return null;
}

function caseHighlight(c: string): HighlightClass | null {
  switch (c) {
    case 'N':
      return 'hl-case-nom';
    case 'G':
      return 'hl-case-gen';
    case 'D':
      return 'hl-case-dat';
    case 'A':
      return 'hl-case-acc';
    case 'V':
      return 'hl-case-voc';
    default:
      return null;
  }
}

/** Decompõe um código MorphGNT em etiquetas curtas de traços gramaticais para o inspetor. */
export function morphChips(morphCode: string | undefined): string[] {
  if (!morphCode) return [];
  const mc = morphCode.toUpperCase().trim();
  const pos = resolvePosCode('', mc);
  const b = stripPosPrefix(mc);
  const chips: string[] = [];
  if (pos === 'V' && b.length >= 3) {
    const tenseMap: Record<string, string> = { P: 'Presente', I: 'Imperfeito', F: 'Futuro', A: 'Aoristo', X: 'Perfeito', R: 'Perfeito', Y: 'Mais-que-perfeito' };
    const voiceMap: Record<string, string> = { A: 'Ativa', M: 'Média', P: 'Passiva', E: 'Média/Passiva' };
    const moodMap: Record<string, string> = { I: 'Indicativo', S: 'Subjuntivo', D: 'Imperativo', M: 'Imperativo', O: 'Optativo', N: 'Infinitivo', P: 'Particípio' };
    if (tenseMap[b[0]!]) chips.push(tenseMap[b[0]!]!);
    if (voiceMap[b[1]!]) chips.push(voiceMap[b[1]!]!);
    if (moodMap[b[2]!]) chips.push(moodMap[b[2]!]!);
    if (b[2] === 'P') {
      if (b[3]) chips.push(caseShort(b[3]));
      if (b[4]) chips.push(b[4] === 'S' ? 'Singular' : 'Plural');
      if (b[5]) chips.push(genderShort(b[5]));
    } else if (b[2] !== 'N' && b[3] && /[123]/.test(b[3])) {
      chips.push(`${b[3]}ª ${b[4] === 'P' ? 'pl.' : 'sg.'}`);
    }
    return chips;
  }
  const posMap: Record<string, string> = {
    N: 'Substantivo', A: 'Adjetivo', RA: 'Artigo', RD: 'Pron. demonstrativo', RI: 'Pron. interrogativo',
    RP: 'Pron. pessoal', RR: 'Pron. relativo', RX: 'Pron. indefinido', RC: 'Comparativo', M: 'Numeral',
    C: 'Conjunção', P: 'Preposição', D: 'Advérbio', Q: 'Part. condicional', X: 'Partícula', I: 'Interjeição',
  };
  if (posMap[pos]) chips.push(posMap[pos]!);
  if (pos === 'RP' && /[123]/.test(b[0] ?? '')) {
    chips.push(`${b[0]}ª pessoa`);
    if (b[1]) chips.push(caseShort(b[1]));
    if (b[2]) chips.push(b[2] === 'S' ? 'Singular' : 'Plural');
    return chips;
  }
  if (b[0] && 'NGDAV'.includes(b[0])) chips.push(caseShort(b[0]));
  if (b[1] && 'SP'.includes(b[1])) chips.push(b[1] === 'S' ? 'Singular' : 'Plural');
  if (b[2] && 'MFN'.includes(b[2])) chips.push(genderShort(b[2]));
  return chips;
}

function caseShort(c: string): string {
  return { N: 'Nominativo', G: 'Genitivo', D: 'Dativo', A: 'Acusativo', V: 'Vocativo' }[c] ?? c;
}

function genderShort(g: string): string {
  return { M: 'Masculino', F: 'Feminino', N: 'Neutro' }[g] ?? g;
}

// ---------------------------------------------------------------------------
// Leitura contínua (fluxo grego) com pontuação crítica original preservada
// ---------------------------------------------------------------------------

export interface FlowSegment {
  kind: 'word' | 'text';
  text: string;
  tokenIdx?: number;
}

const GREEK_TOKEN_IN_TEXT_RE =
  /[\u0370-\u03FF\u1F00-\u1FFF][\u0370-\u03FF\u1F00-\u1FFF\u0300-\u036F\u0340-\u0345'’ʼ;]*/g;

/**
 * Alinha as palavras de `greekText` com os `tokenCount` tokens morfológicos.
 * Devolve null se a contagem divergir (ex.: JSON importado irregular), para fallback seguro.
 */
export function alignVerseFlow(greekText: string, tokenCount: number): FlowSegment[] | null {
  if (!greekText || tokenCount <= 0) return null;
  const segs: FlowSegment[] = [];
  let last = 0;
  let idx = 0;
  for (const m of greekText.matchAll(GREEK_TOKEN_IN_TEXT_RE)) {
    if (idx >= tokenCount) return null;
    const start = m.index ?? 0;
    if (start > last) segs.push({ kind: 'text', text: greekText.slice(last, start) });
    segs.push({ kind: 'word', text: m[0], tokenIdx: idx });
    idx++;
    last = start + m[0].length;
  }
  if (idx !== tokenCount) return null;
  if (last < greekText.length) segs.push({ kind: 'text', text: greekText.slice(last) });
  return segs;
}

/** Remove pontuação final de superfícies manuais (ex.: 'λόγος,') para TTS e cabeçalhos. */
export function cleanSurface(surface: string): { word: string; trailing: string } {
  const m = surface.match(/^([\s\S]*?)([.,;:\u0387\u037E!?·]+)$/u);
  if (!m || !m[1]) return { word: surface, trailing: '' };
  return { word: m[1], trailing: m[2]! };
}
