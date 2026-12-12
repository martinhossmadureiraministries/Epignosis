import { CURATED_LEXICON } from '../data/curatedLexicon';
import { MEMORY_PARADIGM_PAIRS } from '../data/gamesData';
import { sampleDeterministic } from './expandedGamesLogic';
import type { MemoryPairSeed } from './greekGamesLogic';

export type MemoryLevel = 'orientado' | 'padrao' | 'desafio';
export type MemoryMode = 'analysis' | 'gloss';
export const MEMORY_LEVEL_COUNT: Record<MemoryLevel, number> = { orientado: 4, padrao: 6, desafio: 8 };
/** Exemplos atestados em 2 Pedro 1:2 e 1:4; etiquetas do SBLGNT/MorphGNT. */
export const MEMORY_EXTRA_PAIRS: readonly MemoryPairSeed[] = [
  { pairId: 'm7', greek: 'πληθυνθείη', analysis: 'Optativo Aoristo Passivo, 3ª Sg.', gloss: '2 Pe 1:2 · seja multiplicado' },
  { pairId: 'm8', greek: 'γένησθε', analysis: 'Subjuntivo Aoristo Médio, 2ª Pl.', gloss: '2 Pe 1:4 · vos torneis' },
];
const GLOSS_POOL = CURATED_LEXICON.filter(e => !e.lemma.includes(',') && !['Artigo', 'Pronome', 'Partícula', 'Preposição', 'Conjunção'].includes(e.pos) && e.freqNT >= 30 && e.glossPt.split(/[,;/]/)[0]!.trim().length <= 22);

/** Garante identificadores e pistas visíveis únicas, sem perder a prioridade dos erros anteriores. */
export function makeMemoryPairs(mode: MemoryMode, level: MemoryLevel, seed: number, missedStrongs: readonly string[] = []): MemoryPairSeed[] {
  const count = MEMORY_LEVEL_COUNT[level];
  if (mode === 'analysis') {
    if (level === 'padrao') return [...MEMORY_PARADIGM_PAIRS];
    return sampleDeterministic([...MEMORY_PARADIGM_PAIRS, ...MEMORY_EXTRA_PAIRS], count, seed);
  }
  const missed = new Set(missedStrongs);
  const order = [...sampleDeterministic(GLOSS_POOL.filter(e => missed.has(e.strongs)), GLOSS_POOL.length, seed), ...sampleDeterministic(GLOSS_POOL.filter(e => !missed.has(e.strongs)), GLOSS_POOL.length, seed + 7)];
  const seen = new Set<string>();
  const seenLemmas = new Set<string>();
  const result: MemoryPairSeed[] = [];
  for (const e of order) {
    const analysis = e.glossPt.split(/[,;/]/)[0]!.trim();
    const key = analysis.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt');
    const lemmaKey = e.lemma.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('el');
    if (seen.has(key) || seenLemmas.has(lemmaKey)) continue;
    seen.add(key);
    seenLemmas.add(lemmaKey);
    result.push({ pairId: e.strongs, greek: e.lemma, analysis, gloss: `${e.freqNT}× no NT` });
    if (result.length === count) break;
  }
  return result;
}
