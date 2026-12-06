import { hasRoughBreathing, stripGreekDiacritics, type PronunciationSystem } from './greekPhonetics';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

interface FormantPair {
  f1: number;
  f2: number;
  dur: number;
  noise?: number;
}

function getPhonemeFormants(token: string, system: PronunciationSystem): FormantPair[] {
  const rough = hasRoughBreathing(token);
  const plain = stripGreekDiacritics(token).replace(/[.,;·!?'"()]/g, '');
  const seq: FormantPair[] = [];

  if (rough && system === 'erasmian') {
    seq.push({ f1: 1200, f2: 2400, dur: 0.06, noise: 0.25 });
  }

  for (let i = 0; i < plain.length; i++) {
    const ch = plain[i];
    const next = plain[i + 1] ?? '';
    const pair = ch + next;

    if (pair === 'αι') {
      seq.push(system === 'koine' ? { f1: 580, f2: 1850, dur: 0.14 } : { f1: 720, f2: 1250, dur: 0.08 });
      if (system === 'erasmian') seq.push({ f1: 300, f2: 2250, dur: 0.09 });
      i++;
      continue;
    }
    if (pair === 'ει') {
      seq.push(system === 'koine' ? { f1: 290, f2: 2300, dur: 0.14 } : { f1: 480, f2: 1950, dur: 0.08 });
      if (system === 'erasmian') seq.push({ f1: 290, f2: 2300, dur: 0.09 });
      i++;
      continue;
    }
    if (pair === 'οι') {
      seq.push(system === 'koine' ? { f1: 300, f2: 2150, dur: 0.14 } : { f1: 520, f2: 920, dur: 0.08 });
      if (system === 'erasmian') seq.push({ f1: 290, f2: 2280, dur: 0.09 });
      i++;
      continue;
    }
    if (pair === 'ου') {
      seq.push({ f1: 320, f2: 760, dur: 0.15 });
      i++;
      continue;
    }
    if (pair === 'αυ') {
      seq.push({ f1: 730, f2: 1200, dur: 0.09 });
      seq.push(system === 'koine' ? { f1: 350, f2: 1100, dur: 0.08, noise: 0.12 } : { f1: 320, f2: 780, dur: 0.09 });
      i++;
      continue;
    }
    if (pair === 'ευ') {
      seq.push({ f1: 500, f2: 1850, dur: 0.09 });
      seq.push(system === 'koine' ? { f1: 350, f2: 1100, dur: 0.08, noise: 0.12 } : { f1: 320, f2: 780, dur: 0.09 });
      i++;
      continue;
    }

    switch (ch) {
      case 'α':
        seq.push({ f1: 740, f2: 1220, dur: 0.13 });
        break;
      case 'ε':
        seq.push({ f1: 520, f2: 1860, dur: 0.12 });
        break;
      case 'η':
        seq.push(system === 'koine' ? { f1: 360, f2: 2120, dur: 0.14 } : { f1: 560, f2: 1820, dur: 0.15 });
        break;
      case 'ι':
        seq.push({ f1: 290, f2: 2290, dur: 0.12 });
        break;
      case 'ο':
        seq.push({ f1: 510, f2: 900, dur: 0.12 });
        break;
      case 'ω':
        seq.push({ f1: 560, f2: 840, dur: 0.15 });
        break;
      case 'υ':
        seq.push(system === 'koine' ? { f1: 300, f2: 2150, dur: 0.13 } : { f1: 310, f2: 1750, dur: 0.13 });
        break;
      case 'β':
      case 'γ':
      case 'δ':
        seq.push({ f1: 240, f2: 1150, dur: 0.055, noise: system === 'koine' ? 0.14 : 0.05 });
        break;
      case 'φ':
      case 'θ':
      case 'χ':
      case 'σ':
      case 'ς':
      case 'ζ':
      case 'ξ':
      case 'ψ':
        seq.push({ f1: 900, f2: 2450, dur: 0.065, noise: 0.28 });
        break;
      default:
        seq.push({ f1: 320, f2: 1350, dur: 0.05, noise: 0.08 });
    }
  }

  return seq.slice(0, 14);
}

/**
 * Plays synthesized offline Greek pronunciation (Erasmian or Reconstructed Koine)
 * using dual-formant Web Audio filters + pitch contour.
 */
export function speakGreek(text: string, system: PronunciationSystem = 'erasmian'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const words = text.trim().split(/\s+/).slice(0, 6);
  let cursor = ctx.currentTime + 0.02;

  for (const word of words) {
    const phonemes = getPhonemeFormants(word, system);
    for (const ph of phonemes) {
      const osc = ctx.createOscillator();
      const f1 = ctx.createBiquadFilter();
      const f2 = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(system === 'erasmian' ? 142 : 152, cursor);
      osc.frequency.exponentialRampToValueAtTime(system === 'erasmian' ? 128 : 138, cursor + ph.dur);

      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(ph.f1, cursor);
      f1.Q.value = 5.5;

      f2.type = 'bandpass';
      f2.frequency.setValueAtTime(ph.f2, cursor);
      f2.Q.value = 7.5;

      const peak = ph.noise ? 0.14 : 0.22;
      gain.gain.setValueAtTime(0.001, cursor);
      gain.gain.linearRampToValueAtTime(peak, cursor + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, cursor + ph.dur);

      osc.connect(f1);
      f1.connect(f2);
      f2.connect(gain);
      gain.connect(ctx.destination);

      osc.start(cursor);
      osc.stop(cursor + ph.dur + 0.01);

      cursor += ph.dur * 0.85;
    }
    cursor += 0.07;
  }
}

export function playGameSfx(type: 'hit' | 'miss' | 'win'): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (type === 'hit') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.11);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  } else if (type === 'miss') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(233.08, now);
    osc.frequency.exponentialRampToValueAtTime(174.61, now + 0.14);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  } else {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }
}
