import { stripGreekDiacritics } from './greekPhonetics';

export type OrthographyMode = 'polytonic' | 'base';

/** Normaliza para NFC (forma canónica pré-composta) e aplica espaços limpos. */
export function normalizeGreekNFC(input: string): string {
  return input.normalize('NFC').trim();
}

/**
 * Corrige sigma medial no fim de cada palavra (σ -> ς) e sigma final no meio (ς -> σ).
 * Mantém pontuação adjacente (ex.: "λόγος," -> "λόγος,").
 */
export function normalizeFinalSigma(input: string): string {
  return input.replace(/[σς]+(?=[^\p{L}]|$)/gu, (m) => 'ς'.repeat(m.length)).replace(/ς(?=\p{L})/gu, 'σ');
}

export function normalizeGreekAnswer(input: string): string {
  return normalizeFinalSigma(normalizeGreekNFC(input));
}

/**
 * Modo por defeito da v1.0.0: 'polytonic' (acentos, espíritos e iota subscrito obrigatórios).
 * Em ambos os modos, a comparação é feita em NFC para que sequências decompostas (NFD)
 * vindas de teclados externos nunca falhem falsamente contra o corpus pré-composto.
 */
export function compareGreekAnswer(
  target: string,
  answer: string,
  mode: OrthographyMode = 'polytonic',
): boolean {
  const t = normalizeGreekAnswer(target);
  const a = normalizeGreekAnswer(answer);
  if (!a) return false;
  if (mode === 'base') {
    return stripGreekDiacritics(t) === stripGreekDiacritics(a);
  }
  return t === a;
}

/** Normaliza texto digitado em teclado latino (Gboard/SwiftKey): "lógos" -> "logos". */
export function normalizeLatinTransliteration(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
}

export interface PolytonicMarks {
  breathing?: 'smooth' | 'rough' | null;
  accent?: 'acute' | 'grave' | 'circumflex' | null;
  iotaSubscript?: boolean;
  diaeresis?: boolean;
}

const BREATHING_CODE: Record<'smooth' | 'rough', string> = {
  smooth: '\u0313',
  rough: '\u0314',
};

const ACCENT_CODE: Record<'acute' | 'grave' | 'circumflex', string> = {
  acute: '\u0301',
  grave: '\u0300',
  circumflex: '\u0342',
};

/**
 * Decompõe uma letra grega existente e aplica marcas politónicas de forma cumulativa,
 * devolvendo sempre NFC (ex.: 'ω' + rough + circumflex + iota -> 'ᾧ').
 */
export function applyPolytonicMarks(char: string, marks: PolytonicMarks): string {
  const base = char
    .normalize('NFD')
    .replace(/[\u0313\u0314\u0300\u0301\u0342\u0308\u0345]/g, '');
  let out = base;
  if (marks.breathing) out += BREATHING_CODE[marks.breathing];
  if (marks.accent) out += ACCENT_CODE[marks.accent];
  if (marks.diaeresis) out += '\u0308';
  if (marks.iotaSubscript) out += '\u0345';
  return out.normalize('NFC');
}

export function readPolytonicMarks(char: string): Required<PolytonicMarks> {
  const nfd = char.normalize('NFD');
  return {
    breathing: nfd.includes('\u0314') ? 'rough' : nfd.includes('\u0313') ? 'smooth' : null,
    accent: nfd.includes('\u0342')
      ? 'circumflex'
      : nfd.includes('\u0301')
        ? 'acute'
        : nfd.includes('\u0300')
          ? 'grave'
          : null,
    iotaSubscript: nfd.includes('\u0345'),
    diaeresis: nfd.includes('\u0308'),
  };
}
