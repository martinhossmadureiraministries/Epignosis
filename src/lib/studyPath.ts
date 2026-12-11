import { CURATED_LEXICON, CURATED_BY_STRONGS } from '../data/curatedLexicon';
import type { LexiconEntry } from '../data/lexiconData';
import { isCardDue, type SrsCardState } from './sm2';

export type StudyBand = '50plus' | '26a49' | 'ate25';
export type WordReviewStatus = 'sem-cartao' | 'por-iniciar' | 'a-rever' | 'agendada';
export const STUDY_BANDS: ReadonlyArray<{ id: StudyBand; title: string; description: string }> = [
  { id: '50plus', title: 'Núcleo · 50+ ocorrências', description: 'Comece pelo vocabulário curado mais frequente no NT.' },
  { id: '26a49', title: 'Expansão · 26–49 ocorrências', description: 'Alargue o vocabulário curado depois de iniciar o núcleo.' },
  { id: 'ate25', title: 'Complementos · até 25 ocorrências', description: 'Palavras adicionais já curadas em português; não são todos os lemas raros.' },
];
export function isStudyBand(value: string | null): value is StudyBand {
  return value === '50plus' || value === '26a49' || value === 'ate25';
}
export function studyBandForFrequency(freq: number): StudyBand {
  return freq >= 50 ? '50plus' : freq >= 26 ? '26a49' : 'ate25';
}
/** Usa a frequência editorial associada ao Strong, não uma estimativa de domínio ou cobertura. */
export function curatedBandForStrong(strongs: string): StudyBand | undefined {
  const entry = CURATED_BY_STRONGS.get(strongs);
  return entry ? studyBandForFrequency(entry.freqNT) : undefined;
}
export function curatedWordsForBand(band: StudyBand): LexiconEntry[] {
  return CURATED_LEXICON.filter((entry) => studyBandForFrequency(entry.freqNT) === band);
}
export function wordReviewStatus(card: SrsCardState | undefined, now = Date.now()): WordReviewStatus {
  if (!card) return 'sem-cartao';
  if (card.lastReviewed === undefined) return 'por-iniciar';
  return isCardDue(card, now) ? 'a-rever' : 'agendada';
}
export function summarizeStudyBand(entries: readonly LexiconEntry[], cards: Readonly<Record<string, SrsCardState>>, now = Date.now()) {
  const counts: Record<WordReviewStatus, number> = { 'sem-cartao': 0, 'por-iniciar': 0, 'a-rever': 0, agendada: 0 };
  for (const entry of entries) counts[wordReviewStatus(cards[entry.strongs], now)]++;
  return { total: entries.length, ...counts };
}

/** Seleciona sem modificar cartões: vencidos primeiro, depois novos com cartão existente. */
export function selectReviewQueues(
  lexicon: readonly LexiconEntry[],
  cards: Readonly<Record<string, SrsCardState>>,
  band: StudyBand | null,
  now = Date.now(),
  allowedKeys?: ReadonlySet<string>,
) {
  const inBand = (strongs: string) => (!band || curatedBandForStrong(strongs) === band) && (!allowedKeys || allowedKeys.has(strongs));
  const dueReviews = Object.values(cards)
    .filter((card) => card.lastReviewed !== undefined && isCardDue(card, now) && inBand(card.strongs))
    .sort((a, b) => a.nextReview - b.nextReview || a.strongs.localeCompare(b.strongs));
  const newEntries = lexicon
    .filter((entry) => cards[entry.strongs] !== undefined && cards[entry.strongs]?.lastReviewed === undefined && inBand(entry.strongs))
    .sort((a, b) => {
      const aFreq = band ? CURATED_BY_STRONGS.get(a.strongs)?.freqNT ?? a.freqNT : a.freqNT;
      const bFreq = band ? CURATED_BY_STRONGS.get(b.strongs)?.freqNT ?? b.freqNT : b.freqNT;
      return bFreq - aFreq || Number(a.strongs.slice(1)) - Number(b.strongs.slice(1));
    });
  return { dueReviews, newEntries };
}
