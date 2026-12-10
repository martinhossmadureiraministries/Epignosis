import type { MorphToken, NtVerse } from '../morphGntParser';
import type { SrsCardState } from '../sm2';

/**
 * Regra explícita de domínio lexical no SM-2 para Reader's Edition:
 * pelo menos 3 repetições com intervalo ≥ 7 dias (consolidação além da aprendizagem inicial).
 */
export function isSrsLemmaMastered(card: SrsCardState | undefined): boolean {
  return Boolean(card && card.repetitions >= 3 && card.interval >= 7);
}

export interface ReaderGlossContext {
  /** Limiar da etapa: 30 (Ano 1–Sem 3) → 20 (Sem 4a) → 12 (Sem 4b+). */
  thresholdFreq: 30 | 20 | 12;
  srsCards: Readonly<Record<string, SrsCardState>>;
  /** Oculta também glossas de palavras raras para treino de fluência/contexto. */
  challengeMode?: boolean;
}

export type GlossReason = 'below_threshold' | 'not_mastered_sm2' | 'challenge_hidden' | null;

export function tokenGlossReason(token: Pick<MorphToken, 'strongs' | 'freqNT'>, ctx: ReaderGlossContext): GlossReason {
  if (ctx.challengeMode) return 'challenge_hidden';
  if (token.freqNT > 0 && token.freqNT < ctx.thresholdFreq) return 'below_threshold';
  const key = token.strongs;
  if (!isSrsLemmaMastered(ctx.srsCards[key])) return 'not_mastered_sm2';
  return null;
}

export function shouldAutoGloss(token: Pick<MorphToken, 'strongs' | 'freqNT'>, ctx: ReaderGlossContext): boolean {
  const reason = tokenGlossReason(token, ctx);
  return reason === 'below_threshold' || reason === 'not_mastered_sm2';
}

export interface RareWordSummary {
  strongs: string;
  lemma: string;
  freqNT: number;
  chapterCount: number;
  glossPt: string;
  pos: string;
  sampleSurface: string;
  verseIds: string[];
}

/** Pré-estudo de palavras abaixo do limiar da etapa num capítulo inteiro carregado lazy. */
export function collectChapterRareWords(
  verses: readonly NtVerse[],
  thresholdFreq: 30 | 20 | 12,
  opts: { excludeProperNouns?: boolean; limit?: number } = {},
): RareWordSummary[] {
  const byStrongs = new Map<string, RareWordSummary & { verseSet: Set<string> }>();
  for (const v of verses) {
    for (const t of v.tokens) {
      if (!(t.freqNT > 0 && t.freqNT < thresholdFreq)) continue;
      if (!t.strongs || t.strongs === 'G0000' || t.strongs.startsWith('G0000_')) continue;
      if (opts.excludeProperNouns && /^N-[A-Z]{3}$/.test(t.morphCode) && /^[A-ZΑ-ΩἈ-Ὧ]/.test(t.surface) && t.pos.toLowerCase().includes('próprio')) continue;
      const cur = byStrongs.get(t.strongs) ?? {
        strongs: t.strongs,
        lemma: t.lemma.normalize('NFC'),
        freqNT: t.freqNT,
        chapterCount: 0,
        glossPt: t.glossPt,
        pos: t.pos,
        sampleSurface: t.surface.normalize('NFC'),
        verseIds: [],
        verseSet: new Set<string>(),
      };
      cur.chapterCount++;
      cur.verseSet.add(v.id);
      byStrongs.set(t.strongs, cur);
    }
  }
  const list = [...byStrongs.values()]
    .map(({ verseSet, ...r }) => ({ ...r, verseIds: [...verseSet] }))
    .sort((a, b) => b.chapterCount - a.chapterCount || a.freqNT - b.freqNT || a.lemma.localeCompare(b.lemma, 'el'));
  return opts.limit ? list.slice(0, opts.limit) : list;
}

/** Trilha contínua recomendada: 1 João → Marcos → Fp/Gl/Rm → períodos longos. */
export const READING_TRACK: ReadonlyArray<{
  id: '1jn' | 'john' | 'mark' | 'pauline' | 'periods';
  label: string;
  bookOrder: number;
  chapters: number;
  fromSemester: number;
  note: string;
}> = [
  { id: '1jn', label: '1 João', bookOrder: 62, chapters: 5, fromSemester: 2, note: 'Sintaxe transparente, vocabulário recorrente; trechos guiados já em GR101.' },
  { id: 'john', label: 'João', bookOrder: 43, chapters: 21, fromSemester: 2, note: 'Evangelho com vocabulário recorrente e contrastes no discurso.' },
  { id: 'mark', label: 'Marcos', bookOrder: 41, chapters: 16, fromSemester: 2, note: 'Narrativa viva, καί e εὐθύς, discurso direto; Mc 1–8 no Sem. 3 e 9–16 no Sem. 4.' },
  { id: 'pauline', label: 'Fp · Gl · Rm', bookOrder: 50, chapters: 4, fromSemester: 4, note: 'Argumentação densa, particípios e períodos; Reader <20×→<12×.' },
  { id: 'periods', label: 'Períodos longos', bookOrder: 49, chapters: 6, fromSemester: 4, note: 'Ef 1:3–14; Fp 2:5–11; Rm 5:1–11; 8:1–39; Hb 1:1–4 com mapa proposicional.' },
];
