import type { PronunciationSystem } from './greekPhonetics';

/**
 * G2P politónico → sequência fonética (IPA prática + unidades articulatórias) para a voz
 * didática offline do APK: Erasmiana académica (padrão) e Koiné reconstruída prática.
 * Tudo determinístico, local e testável sem motor TTS do sistema.
 */

export type VowelBase = 'a' | 'e' | 'E' | 'i' | 'o' | 'O' | 'u' | 'y';
export type ConsId =
  | 'p' | 't' | 'k' | 'b' | 'd' | 'g'
  | 'ph' | 'th' | 'kh'
  | 'f' | 'v' | 'theta' | 'dh' | 'gh' | 'x'
  | 's' | 'z' | 'h' | 'm' | 'n' | 'ng' | 'l' | 'r' | 'rh';

export interface SpeechUnit {
  kind: 'vowel' | 'cons' | 'pause';
  ipa: string;
  durMs: number;
  vowel?: VowelBase;
  long?: boolean;
  cons?: ConsId;
  voicelessNext?: boolean;
  /** Multiplicador de F0 (acento tónico / contorno circunflexo). */
  pitch: number;
  contour: 'level' | 'rise' | 'fall';
  wordStart?: boolean;
  wordEnd?: boolean;
  syllStart?: boolean;
}

interface VowelMark {
  base: string;
  subscript: boolean;
  diaeresis: boolean;
  accent: 'acute' | 'grave' | 'circumflex' | null;
  rough: boolean;
}

interface Nucleus {
  vowels: VowelMark[];
  startVowelIdx: number;
}

const VOWELS = new Set(['α', 'ε', 'η', 'ι', 'ο', 'υ', 'ω']);
const ROUGH = '\u0314';
const SUBSCRIPT = '\u0345';
const DIAERESIS = '\u0308';

const SINGLE_VOWEL: Record<string, { er: VowelBase; ko: VowelBase; longEr?: boolean; longKo?: boolean; ipaEr: string; ipaKo: string }> = {
  α: { er: 'a', ko: 'a', ipaEr: 'a', ipaKo: 'a' },
  ε: { er: 'e', ko: 'e', ipaEr: 'e', ipaKo: 'e' },
  η: { er: 'E', ko: 'i', longEr: true, longKo: true, ipaEr: 'ɛː', ipaKo: 'i' },
  ι: { er: 'i', ko: 'i', ipaEr: 'i', ipaKo: 'i' },
  ο: { er: 'o', ko: 'o', ipaEr: 'o', ipaKo: 'o' },
  υ: { er: 'y', ko: 'i', ipaEr: 'y', ipaKo: 'i' },
  ω: { er: 'O', ko: 'O', longEr: true, longKo: true, ipaEr: 'ɔː', ipaKo: 'oː' },
};

const DIPHTHONG_PAIRS = new Set(['αι', 'ει', 'οι', 'υι', 'αυ', 'ευ', 'ηυ', 'ου']);

const ONSET_CLUSTERS = new Set([
  'πρ', 'τρ', 'κρ', 'βρ', 'δρ', 'γρ', 'φρ', 'θρ', 'χρ',
  'πλ', 'τλ', 'κλ', 'βλ', 'γλ', 'φλ', 'θλ', 'χλ',
]);

const VOICELESS_CONS = new Set<ConsId>(['p', 't', 'k', 'ph', 'th', 'kh', 'f', 's', 'x', 'h']);

function isGreekLetter(ch: string): boolean {
  return /[\u0370-\u03FF\u1F00-\u1FFF]/.test(ch);
}

function scanVowelMarks(word: string): { plain: string; marks: VowelMark[]; initialRough: boolean } {
  const nfd = word.normalize('NFD').toLowerCase();
  let plain = '';
  const marks: VowelMark[] = [];
  let sawBase = false;
  let initialRough = false;

  for (const ch of Array.from(nfd)) {
    const code = ch.codePointAt(0) ?? 0;
    const combining = (code >= 0x0300 && code <= 0x036f) || (code >= 0x0340 && code <= 0x0345);
    if (!combining) {
      const lower = ch;
      if (!/[\u0370-\u03ff]/.test(lower)) continue;
      const base = lower === 'ς' ? 'σ' : lower;
      plain += base;
      if (VOWELS.has(base)) {
        marks.push({ base, subscript: false, diaeresis: false, accent: null, rough: false });
      } else if (!sawBase && base === 'ρ' && initialRough) {
        // ῥ conserva-se em initialRough para 'rh'
      }
      sawBase = true;
      continue;
    }
    const lastVowel = marks[marks.length - 1];
    if (ch === ROUGH) {
      if (lastVowel && marks.length === 1 && plain.length <= 2) {
        lastVowel.rough = true;
        initialRough = true;
      } else if (!sawBase || plain.length === 1) {
        initialRough = true;
      }
    } else if (lastVowel) {
      if (ch === SUBSCRIPT) lastVowel.subscript = true;
      else if (ch === DIAERESIS) lastVowel.diaeresis = true;
      else if (ch === '\u0301') lastVowel.accent = 'acute';
      else if (ch === '\u0300') lastVowel.accent = 'grave';
      else if (ch === '\u0342') lastVowel.accent = 'circumflex';
    }
  }
  // Caso comum: vogal inicial maiúscula/minúscula seguida de 2.ª vogal do ditongo antes das marcas combinantes
  // (ex.: αὐ = α + υ + smooth/rough? No NT pré-composto: ᾿/῾ fica sempre na vogal que as carrega).
  if (!initialRough && marks.length === 1 && marks[0]!.rough) initialRough = true;
  return { plain, marks, initialRough };
}

/** Índice de vogal (não de letra) para mapear marcas a letras da string base. */
function buildNuclei(plain: string, marks: VowelMark[]): { nuclei: Nucleus[]; vowelAt: Array<number | null> } {
  const nuclei: Nucleus[] = [];
  const vowelAt: Array<number | null> = Array.from({ length: plain.length }, () => null);
  let vIdx = 0;
  for (let i = 0; i < plain.length; i++) {
    const ch = plain[i]!;
    if (!VOWELS.has(ch)) continue;
    const vm = marks[vIdx] ?? { base: ch, subscript: false, diaeresis: false, accent: null, rough: false };
    const nextCh = plain[i + 1];
    const nextVm = nextCh && VOWELS.has(nextCh) ? marks[vIdx + 1] : undefined;
    const pair = ch + (nextCh ?? '');
    if (nextVm && DIPHTHONG_PAIRS.has(pair) && !nextVm.diaeresis && !vm.diaeresis) {
      const n: Nucleus = { vowels: [vm, nextVm], startVowelIdx: vIdx };
      nuclei.push(n);
      const ni = nuclei.length - 1;
      vowelAt[i] = ni;
      vowelAt[i + 1] = ni;
      i++;
      vIdx += 2;
    } else {
      nuclei.push({ vowels: [vm], startVowelIdx: vIdx });
      vowelAt[i] = nuclei.length - 1;
      vIdx++;
    }
  }
  return { nuclei, vowelAt };
}

function splitOnset(cluster: string): { coda: string; onset: string } {
  if (!cluster) return { coda: '', onset: '' };
  if (cluster.length === 1) return { coda: '', onset: cluster };
  // Gama nasal fica na sílaba anterior: ἄγ-γε-λος / σπλάγ-χνα
  if (cluster.startsWith('γ') && cluster.length >= 2 && cluster[1] !== undefined && 'γκξχ'.includes(cluster[1])) {
    const rest = cluster.slice(1);
    if (rest.length === 1 || ONSET_CLUSTERS.has(rest)) return { coda: 'γ', onset: rest };
    return { coda: cluster.slice(0, -1), onset: cluster.slice(-1) };
  }
  for (let take = Math.min(2, cluster.length - 1); take >= 1; take--) {
    const onset = cluster.slice(-take - 1);
    if (ONSET_CLUSTERS.has(onset)) return { coda: cluster.slice(0, -take - 1), onset };
  }
  const last2 = cluster.slice(-2);
  if (ONSET_CLUSTERS.has(last2)) return { coda: cluster.slice(0, -2), onset: last2 };
  return { coda: cluster.slice(0, -1), onset: cluster.slice(-1) };
}

interface NucleusSound {
  units: Array<Partial<SpeechUnit> & { kind: 'vowel' | 'cons'; ipa: string }>;
  ipa: string;
}

function nucleusSound(n: Nucleus, system: PronunciationSystem, nextFirstCons: ConsId | null, nextIsVowel: boolean): NucleusSound {
  const [a, b] = n.vowels;
  const pair = b ? a.base + b.base : '';
  const er = system === 'erasmian';

  if (a.subscript && !b) {
    const single = SINGLE_VOWEL[a.base]!;
    const base = er ? single.er : single.ko;
    const ipaBase = er ? single.ipaEr : single.ipaKo;
    const longBase = ipaBase.endsWith('ː') ? ipaBase : `${ipaBase}ː`;
    if (er) {
      return {
        ipa: `${longBase}i̯`,
        units: [
          { kind: 'vowel', ipa: longBase, vowel: base, long: true, durMs: 150 },
          { kind: 'vowel', ipa: 'i̯', vowel: 'i', durMs: 45 },
        ],
      };
    }
    return { ipa: longBase, units: [{ kind: 'vowel', ipa: longBase, vowel: base, long: true, durMs: 150 }] };
  }

  if (!b) {
    const single = SINGLE_VOWEL[a.base]!;
    return {
      ipa: er ? single.ipaEr : single.ipaKo,
      units: [{
        kind: 'vowel',
        ipa: er ? single.ipaEr : single.ipaKo,
        vowel: er ? single.er : single.ko,
        long: er ? single.longEr : single.longKo,
        durMs: (er ? single.longEr : single.longKo) ? 135 : 95,
      }],
    };
  }

  if (pair === 'ου') {
    return { ipa: 'uː', units: [{ kind: 'vowel', ipa: 'uː', vowel: 'u', long: true, durMs: 140 }] };
  }
  if (er) {
    switch (pair) {
      case 'αι':
        return { ipa: 'ai̯', units: [{ kind: 'vowel', ipa: 'a', vowel: 'a', durMs: 95 }, { kind: 'vowel', ipa: 'i̯', vowel: 'i', durMs: 55 }] };
      case 'ει':
        return { ipa: 'ei̯', units: [{ kind: 'vowel', ipa: 'eː', vowel: 'e', long: true, durMs: 115 }, { kind: 'vowel', ipa: 'i̯', vowel: 'i', durMs: 45 }] };
      case 'οι':
        return { ipa: 'oi̯', units: [{ kind: 'vowel', ipa: 'o', vowel: 'o', durMs: 95 }, { kind: 'vowel', ipa: 'i̯', vowel: 'i', durMs: 55 }] };
      case 'υι':
        return { ipa: 'yi̯', units: [{ kind: 'vowel', ipa: 'y', vowel: 'y', long: true, durMs: 120 }, { kind: 'vowel', ipa: 'i̯', vowel: 'i', durMs: 40 }] };
      case 'αυ':
        return { ipa: 'au̯', units: [{ kind: 'vowel', ipa: 'a', vowel: 'a', durMs: 100 }, { kind: 'vowel', ipa: 'u̯', vowel: 'u', durMs: 60 }] };
      case 'ευ':
        return { ipa: 'eu̯', units: [{ kind: 'vowel', ipa: 'e', vowel: 'e', durMs: 95 }, { kind: 'vowel', ipa: 'u̯', vowel: 'u', durMs: 60 }] };
      default: // ηυ
        return { ipa: 'ɛːu̯', units: [{ kind: 'vowel', ipa: 'ɛː', vowel: 'E', long: true, durMs: 125 }, { kind: 'vowel', ipa: 'u̯', vowel: 'u', durMs: 55 }] };
    }
  }

  // Koiné reconstruída prática
  const voicelessNext = nextIsVowel ? false : nextFirstCons ? VOICELESS_CONS.has(nextFirstCons) : true;
  switch (pair) {
    case 'αι':
      return { ipa: 'e', units: [{ kind: 'vowel', ipa: 'e', vowel: 'e', durMs: 105 }] };
    case 'ει':
    case 'οι':
      return { ipa: 'i', units: [{ kind: 'vowel', ipa: 'i', vowel: 'i', long: true, durMs: 115 }] };
    case 'υι':
      return { ipa: 'yi', units: [{ kind: 'vowel', ipa: 'y', vowel: 'y', durMs: 85 }, { kind: 'vowel', ipa: 'i', vowel: 'i', durMs: 45 }] };
    case 'αυ':
    case 'ευ':
    case 'ηυ': {
      const first = pair === 'αυ' ? 'a' : pair === 'ευ' ? 'e' : 'i';
      const vowel = (pair === 'ηυ' ? 'i' : first) as VowelBase;
      const fric: ConsId = voicelessNext ? 'f' : 'v';
      const fIpa = voicelessNext ? 'f' : 'v';
      return {
        ipa: `${first}${fIpa}`,
        units: [
          { kind: 'vowel', ipa: first, vowel, durMs: 90 },
          { kind: 'cons', ipa: fIpa, cons: fric, durMs: 65 },
        ],
      };
    }
    default:
      return { ipa: 'i', units: [{ kind: 'vowel', ipa: 'i', vowel: 'i', durMs: 100 }] };
  }
}

function consUnits(
  cluster: string,
  system: PronunciationSystem,
  nextVowelFront: boolean,
  prevWasVowel: boolean,
  wordInitial: boolean,
  initialRoughRho: boolean,
  followedByVelar = false,
): Array<Partial<SpeechUnit> & { kind: 'cons'; ipa: string; cons: ConsId }> {
  const er = system === 'erasmian';
  const out: Array<Partial<SpeechUnit> & { kind: 'cons'; ipa: string; cons: ConsId }> = [];
  for (let i = 0; i < cluster.length; i++) {
    const ch = cluster[i]!;
    const next = cluster[i + 1] ?? '';
    let id: ConsId = 's';
    let ipa = 's';
    let durMs = 55;

    if (ch === 'γ' && ((next !== '' && 'γκξχ'.includes(next)) || (next === '' && followedByVelar))) {
      out.push({ kind: 'cons', cons: 'ng', ipa: 'ŋ', durMs: 65 });
      continue;
    }
    switch (ch) {
      case 'π': id = 'p'; ipa = 'p'; break;
      case 'τ': id = 't'; ipa = 't'; break;
      case 'κ': id = 'k'; ipa = 'k'; break;
      case 'β': id = er ? 'b' : 'v'; ipa = er ? 'b' : 'v'; break;
      case 'δ': id = er ? 'd' : 'dh'; ipa = er ? 'd' : 'ð'; break;
      case 'γ': id = er ? 'g' : 'gh'; ipa = er ? 'ɡ' : nextVowelFront ? 'ʝ' : 'ɣ'; break;
      case 'φ': id = er ? 'ph' : 'f'; ipa = er ? 'pʰ' : 'f'; durMs = er ? 70 : 65; break;
      case 'θ': id = er ? 'th' : 'theta'; ipa = er ? 'tʰ' : 'θ'; durMs = er ? 70 : 65; break;
      case 'χ': id = er ? 'kh' : 'x'; ipa = er ? 'kʰ' : nextVowelFront ? 'ç' : 'x'; durMs = 70; break;
      case 'μ': id = 'm'; ipa = 'm'; durMs = 60; break;
      case 'ν': id = 'n'; ipa = 'n'; durMs = 55; break;
      case 'λ': id = 'l'; ipa = 'l'; durMs = 55; break;
      case 'ρ':
        id = wordInitial && initialRoughRho ? 'rh' : 'r';
        ipa = wordInitial && initialRoughRho ? (er ? 'r̥' : 'r') : 'r';
        durMs = 50;
        break;
      case 'σ':
        id = 's';
        ipa = 's';
        durMs = 65;
        break;
      case 'ζ':
        if (er) {
          out.push({ kind: 'cons', cons: 'z', ipa: 'zd', durMs: 75 });
        } else {
          out.push({ kind: 'cons', cons: 'z', ipa: 'z', durMs: 65 });
        }
        continue;
      case 'ξ':
        out.push({ kind: 'cons', cons: 'k', ipa: 'k', durMs: 50 }, { kind: 'cons', cons: 's', ipa: 's', durMs: 60 });
        continue;
      case 'ψ':
        out.push({ kind: 'cons', cons: 'p', ipa: 'p', durMs: 50 }, { kind: 'cons', cons: 's', ipa: 's', durMs: 60 });
        continue;
      default:
        continue;
    }
    void prevWasVowel;
    out.push({ kind: 'cons', cons: id, ipa, durMs });
  }
  return out;
}

export interface WordAnalysis {
  word: string;
  ipa: string;
  syllables: string[];
  stressSyllable: number;
  units: SpeechUnit[];
}

export function analyzeGreekWord(rawWord: string, system: PronunciationSystem = 'erasmian'): WordAnalysis {
  const word = rawWord.normalize('NFC');
  const { plain, marks, initialRough } = scanVowelMarks(word);
  const { nuclei, vowelAt } = buildNuclei(plain, marks);

  let stressSyllable = 0;
  let hasCircumflex = false;
  nuclei.forEach((n, idx) => {
    const accented = n.vowels.find((v) => v.accent);
    if (accented) {
      stressSyllable = idx;
      if (accented.accent === 'circumflex') hasCircumflex = true;
    }
  });

  // Fronteira de sílabas: posições de letra onde começa cada núcleo
  const nucleusStartLetter: number[] = [];
  for (let i = 0; i < plain.length; i++) {
    if (vowelAt[i] !== null && (i === 0 || vowelAt[i - 1] !== vowelAt[i])) {
      nucleusStartLetter[vowelAt[i]!] = i;
    }
  }

  const syllOnsets: string[] = [];
  const syllCodas: string[] = nuclei.map(() => '');
  for (let sIdx = 0; sIdx < nuclei.length; sIdx++) {
    const startL = nucleusStartLetter[sIdx] ?? 0;
    const nucEnd = startL + nuclei[sIdx]!.vowels.length;
    if (sIdx === 0) {
      syllOnsets.push(plain.slice(0, startL));
    } else {
      const prevEnd = (nucleusStartLetter[sIdx - 1] ?? 0) + nuclei[sIdx - 1]!.vowels.length;
      const { coda, onset } = splitOnset(plain.slice(prevEnd, startL));
      syllCodas[sIdx - 1] = coda;
      syllOnsets.push(onset);
    }
    if (sIdx === nuclei.length - 1) syllCodas[sIdx] = plain.slice(nucEnd);
  }
  const plans = nuclei.map((_, sIdx) => ({
    nucIdx: sIdx,
    onset: syllOnsets[sIdx] ?? '',
    coda: syllCodas[sIdx] ?? '',
    nextOnset: sIdx + 1 < nuclei.length ? (syllOnsets[sIdx + 1] ?? '') : (syllCodas[sIdx] ?? ''),
    onsetWordInitial: sIdx === 0,
  }));

  const units: SpeechUnit[] = [];
  const sylIpa: string[] = [];
  const pushUnit = (u: Partial<SpeechUnit> & Pick<SpeechUnit, 'kind' | 'ipa'>, stressed: boolean) => {
    const contour: SpeechUnit['contour'] = stressed ? (hasCircumflex ? 'fall' : 'rise') : 'level';
    units.push({
      durMs: 55,
      pitch: stressed ? 1.14 : 1.0,
      contour,
      ...u,
    } as SpeechUnit);
  };

  const firstNucRough = nuclei[0]?.vowels.some((v) => v.rough) || (initialRough && VOWELS.has(plain[0] ?? ''));
  if (firstNucRough && system === 'erasmian') {
    pushUnit({ kind: 'cons', cons: 'h', ipa: 'h', durMs: 55 }, false);
  }

  for (let s = 0; s < plans.length; s++) {
    const p = plans[s]!;
    const stressed = s === stressSyllable;
    let sText = (s === stressSyllable ? 'ˈ' : '') + (s === 0 && firstNucRough && system === 'erasmian' ? 'h' : '');
    const nuc = nuclei[p.nucIdx]!;
    const nucVowelBase = nuc.vowels[0]!.base;
    const frontNext = 'εηιυ'.includes(nucVowelBase);
    const onsetUnits = consUnits(p.onset, system, frontNext, false, s === 0, initialRough);
    if (firstNucRough && system !== 'erasmian' && s === 0) {
      // Koiné: espírito áspero perdeu-se cedo (psilose progressiva)
    }
    const nextPlanOnset = p.nextOnset || p.coda;
    const nextCons = consUnits(nextPlanOnset, system, false, true, false, false)[0]?.cons ?? null;
    const ns = nucleusSound(nuc, system, nextCons, s + 1 < plans.length && plans[s + 1]!.onset === '');

    for (const u of onsetUnits) {
      pushUnit({ ...u, syllStart: units.length === 0 || u === onsetUnits[0] }, false);
      sText += u.ipa;
    }
    for (const u of ns.units) {
      pushUnit({ ...u, syllStart: onsetUnits.length === 0 && u === ns.units[0] }, stressed);
      sText += u.ipa;
    }
    const nextNuc = nuclei[p.nucIdx + 1];
    const codaFront = nextNuc ? 'εηιυ'.includes(nextNuc.vowels[0]!.base) : false;
    const codaBeforeVelar = s + 1 < plans.length && plans[s + 1]!.onset.startsWith('γ') || (s + 1 < plans.length && /^[κξχ]/.test(plans[s + 1]!.onset));
    for (const u of consUnits(p.coda, system, codaFront, true, false, false, codaBeforeVelar)) {
      pushUnit(u, false);
      sText += u.ipa;
    }
    sylIpa.push(sText);
  }

  if (units.length > 0) {
    units[0]!.wordStart = true;
    units[units.length - 1]!.wordEnd = true;
  }

  return {
    word,
    ipa: sylIpa.join('.').replace(/\.ˈ/g, 'ˈ'),
    syllables: sylIpa,
    stressSyllable,
    units,
  };
}

export function buildSpeechUnits(text: string, system: PronunciationSystem = 'erasmian'): SpeechUnit[] {
  const tokens = text.normalize('NFC').match(/[\p{L}\p{M}’']+|[^\p{L}\p{M}]+/gu) ?? [];
  const out: SpeechUnit[] = [];
  for (const tok of tokens) {
    const first = Array.from(tok)[0] ?? '';
    if (isGreekLetter(first)) {
      const cleaned = tok.replace(/[’']+$/g, '');
      const analysis = analyzeGreekWord(cleaned, system);
      out.push(...analysis.units);
      out.push({ kind: 'pause', ipa: ' ', durMs: 45, pitch: 1, contour: 'level' });
    } else if (/[.;!?·:—]/.test(tok)) {
      out.push({ kind: 'pause', ipa: '.', durMs: 220, pitch: 0.94, contour: 'fall' });
    } else if (/[,]/.test(tok)) {
      out.push({ kind: 'pause', ipa: ',', durMs: 120, pitch: 1.02, contour: 'level' });
    }
  }
  while (out.length > 0 && out[out.length - 1]!.kind === 'pause' && out[out.length - 1]!.durMs <= 45) out.pop();
  return out;
}

export function greekToIpa(text: string, system: PronunciationSystem = 'erasmian'): string {
  const words = text.normalize('NFC').match(/[\u0370-\u03FF\u1F00-\u1FFF\u0300-\u036F]+/g) ?? [];
  return words.map((w) => analyzeGreekWord(w, system).ipa).join(' ');
}
