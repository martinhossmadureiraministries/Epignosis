import { CURATED_LEXICON_PT } from './curatedLexiconPt';
import curatedFreqJson from './generated/curatedFreq.json';
import { INITIAL_LEXICON, type LexiconEntry } from './lexiconData';
import curatedMetaJson from './generated/curatedMeta.json';
import { normalizeGreekNFC } from '../lib/greekOrthography';
import { transliterateGreek } from '../lib/greekPhonetics';
import { decodeMorphCode } from '../lib/morphGntParser';
import { getSrsKey } from '../lib/sm2';

const CURATED_FREQ = curatedFreqJson as unknown as Record<string, [number, string]>;

interface StrongMetaJson {
  s: string;
  l: string;
  p: string;
  f: number;
  g: string;
  t: string;
  c?: string;
  m?: string;
  er: string;
  eg: string;
}

// Metadados apenas dos lemas curados (~212 KiB, em vez dos 2.072 KiB do strongsIndex.json completo,
// que só é carregado sob procura no fallback web / dicionário completo).
const STRONGS_META = curatedMetaJson as unknown as Record<string, StrongMetaJson>;

function buildCuratedLexicon(): LexiconEntry[] {
  const byStrongs = new Map<string, LexiconEntry>();

  for (const entry of INITIAL_LEXICON) {
    const lemma = normalizeGreekNFC(entry.lemma);
    const strongs = getSrsKey(entry.strongs, lemma);
    const meta = STRONGS_META[strongs];
    const [realFreq] = CURATED_FREQ[strongs] ?? [entry.freqNT];
    byStrongs.set(strongs, {
      ...entry,
      lemma,
      strongs,
      freqNT: realFreq || entry.freqNT,
      curated: true,
      ...(meta && !entry.exampleGreek ? { exampleRef: meta.er, exampleGreek: meta.eg } : {}),
    });
  }

  for (const [rawStrongs, glossPt, definitionPt, root] of CURATED_LEXICON_PT) {
    const meta = STRONGS_META[rawStrongs];
    if (!meta) throw new Error(`Lema curado ${rawStrongs} ausente do corpus SBLGNT.`);
    const lemma = normalizeGreekNFC(meta.l);
    const strongs = getSrsKey(rawStrongs, lemma);
    byStrongs.set(strongs, {
      lemma,
      strongs,
      transliteration: transliterateGreek(lemma, 'erasmian'),
      glossPt,
      definitionPt,
      pos: decodeMorphCode(meta.p, meta.p),
      freqNT: CURATED_FREQ[rawStrongs]?.[0] ?? meta.f,
      ...(root ? { root } : {}),
      exampleRef: meta.er,
      exampleGreek: normalizeGreekNFC(meta.eg),
      curated: true,
    });
  }

  return [...byStrongs.values()].sort(
    (a, b) => b.freqNT - a.freqNT || Number(a.strongs.slice(1)) - Number(b.strongs.slice(1)),
  );
}

/**
 * Léxico editorial completo em português (546 lemas: 91 base + 455 de frequência ≥26x no NT),
 * com frequência real contada nos 137.554 tokens do SBLGNT/MorphGNT.
 */
export const CURATED_LEXICON: LexiconEntry[] = buildCuratedLexicon();

export const CURATED_BY_STRONGS: ReadonlyMap<string, LexiconEntry> = new Map(
  CURATED_LEXICON.map((e) => [e.strongs, e]),
);

/** Converte um registo Strong não curado em LexiconEntry assinalado como base EN (curated=false). */
export function uncuratedToLexiconEntry(meta: StrongMetaJson): LexiconEntry {
  const lemma = normalizeGreekNFC(meta.l);
  return {
    lemma,
    strongs: meta.s,
    transliteration: transliterateGreek(lemma, 'erasmian'),
    glossPt: meta.g,
    definitionPt: `[Base Strong/Dodson em inglês — curadoria PT pendente] ${meta.g}`,
    pos: decodeMorphCode(meta.p, meta.p),
    freqNT: meta.f,
    exampleRef: meta.er,
    exampleGreek: normalizeGreekNFC(meta.eg),
    curated: false,
  };
}
