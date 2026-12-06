import { INITIAL_LEXICON, type LexiconEntry } from '../data/lexiconData';
import { SBLGNT_CORPUS } from '../data/sblgntCorpus';
import type { NtVerse } from './morphGntParser';

const EPOCH_UTC = Date.UTC(2026, 0, 1);

/**
 * Palavra do Dia determinística: prioriza lemas de conteúdo com exemplo real no corpus,
 * ciclando por frequência e raízes para evitar repetição previsível.
 */
export function getWordOfTheDay(dateKey: string): { entry: LexiconEntry; verse?: NtVerse } {
  const [y, m, d] = dateKey.split('-').map((x) => Number(x));
  const dayNumber = Math.max(0, Math.floor((Date.UTC(y || 2026, (m || 1) - 1, d || 1) - EPOCH_UTC) / 86_400_000));

  const corpusStrongs = new Set(SBLGNT_CORPUS.flatMap((v) => v.tokens.map((t) => t.strongs)));
  const candidates = INITIAL_LEXICON.filter(
    (e) =>
      corpusStrongs.has(e.strongs) &&
      (e.pos.startsWith('Substantivo') || e.pos.startsWith('Verbo') || e.pos.startsWith('Adjetivo')),
  );
  const pool = candidates.length >= 10 ? candidates : INITIAL_LEXICON;
  // Salto primo (17) relativamente ao tamanho do pool para permutar sem repetir cedo
  let idx = (dayNumber * 17) % pool.length;
  if (pool.length % 17 === 0) idx = (dayNumber * 13) % pool.length;
  const entry = pool[idx]!;

  const verse = SBLGNT_CORPUS.find((v) =>
    v.tokens.some((t) => t.strongs === entry.strongs || t.lemma === entry.lemma),
  );
  return { entry, verse };
}
