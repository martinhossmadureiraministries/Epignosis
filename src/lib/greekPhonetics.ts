export type PronunciationSystem = 'erasmian' | 'koine';

const GREEK_BASE_TRANSLIT: Record<string, string> = {
  α: 'a',
  β: 'b',
  γ: 'g',
  δ: 'd',
  ε: 'e',
  ζ: 'z',
  η: 'e',
  θ: 'th',
  ι: 'i',
  κ: 'k',
  λ: 'l',
  μ: 'm',
  ν: 'n',
  ξ: 'x',
  ο: 'o',
  π: 'p',
  ρ: 'r',
  σ: 's',
  ς: 's',
  τ: 't',
  υ: 'y',
  φ: 'ph',
  χ: 'ch',
  ψ: 'ps',
  ω: 'o',
};

const KOINE_TRANSLIT_OVERRIDES: Record<string, string> = {
  β: 'v',
  η: 'i',
  υ: 'i',
  φ: 'f',
  χ: 'kh',
};

export function stripGreekDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .toLowerCase();
}

export function hasRoughBreathing(word: string): boolean {
  const nfd = word.normalize('NFD');
  // U+0314 = COMBINING REVERSED COMMA ABOVE (rough breathing)
  return nfd.includes('\u0314');
}

export function hasSmoothBreathing(word: string): boolean {
  const nfd = word.normalize('NFD');
  // U+0313 = COMBINING COMMA ABOVE (smooth breathing)
  return nfd.includes('\u0313');
}

export function detectAccentType(word: string): 'agudo' | 'grave' | 'circunflexo' | 'nenhum' {
  const nfd = word.normalize('NFD');
  if (nfd.includes('\u0342')) return 'circunflexo';
  if (nfd.includes('\u0301')) return 'agudo';
  if (nfd.includes('\u0300')) return 'grave';
  return 'nenhum';
}

export function transliterateGreek(word: string, system: PronunciationSystem = 'erasmian'): string {
  const cleaned = word.trim();
  if (!cleaned) return '';

  const rough = hasRoughBreathing(cleaned);
  const plain = stripGreekDiacritics(cleaned).replace(/[.,;·!?'"()]/g, '');

  let result = '';
  for (let i = 0; i < plain.length; i++) {
    const ch = plain[i];
    const next = plain[i + 1] ?? '';
    const pair = ch + next;

    // Diphthongs
    if (pair === 'ου') {
      result += 'ou';
      i++;
      continue;
    }
    if (pair === 'αι') {
      result += system === 'koine' ? 'e' : 'ai';
      i++;
      continue;
    }
    if (pair === 'ει') {
      result += system === 'koine' ? 'i' : 'ei';
      i++;
      continue;
    }
    if (pair === 'οι') {
      result += system === 'koine' ? 'i' : 'oi';
      i++;
      continue;
    }
    if (pair === 'αυ') {
      result += system === 'koine' ? 'av' : 'au';
      i++;
      continue;
    }
    if (pair === 'ευ') {
      result += system === 'koine' ? 'ev' : 'eu';
      i++;
      continue;
    }
    if (pair === 'υι') {
      result += system === 'koine' ? 'yi' : 'ui';
      i++;
      continue;
    }

    // Gamma nasal before velars (γγ, γκ, γξ, γχ)
    if (ch === 'γ' && (next === 'γ' || next === 'κ' || next === 'ξ' || next === 'χ')) {
      result += 'n';
      continue;
    }

    if (system === 'koine' && KOINE_TRANSLIT_OVERRIDES[ch]) {
      result += KOINE_TRANSLIT_OVERRIDES[ch];
    } else {
      result += GREEK_BASE_TRANSLIT[ch] ?? ch;
    }
  }

  if (rough && system === 'erasmian') {
    if (result.startsWith('r')) {
      result = 'rh' + result.slice(1);
    } else {
      result = 'h' + result;
    }
  }

  return result;
}

export function getAcceptedTransliterations(word: string): string[] {
  const erasmian = transliterateGreek(word, 'erasmian');
  const koine = transliterateGreek(word, 'koine');
  const variants = new Set<string>([erasmian, koine]);

  // Common academic alternatives (u/y for upsilon, kh/ch for chi, f/ph for phi, k/c)
  for (const base of [erasmian, koine]) {
    variants.add(base.replace(/y/g, 'u'));
    variants.add(base.replace(/u/g, 'y'));
    variants.add(base.replace(/ch/g, 'kh'));
    variants.add(base.replace(/kh/g, 'ch'));
    variants.add(base.replace(/ph/g, 'f'));
    variants.add(base.replace(/^h/, ''));
  }

  return Array.from(variants).filter(Boolean);
}
