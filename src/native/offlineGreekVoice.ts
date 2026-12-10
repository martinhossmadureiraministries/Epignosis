import { buildSpeechUnits, type SpeechUnit, type VowelBase } from '../lib/greekG2P';
import type { PronunciationSystem } from '../lib/greekPhonetics';

/**
 * Voz didática offline (Camada A) incluída no APK — zero downloads e zero dependências externas.
 * Fonte glótica (trem de pulsos rico em harmónicos) + banco de 3 formantes paralelos para vogais/
 * líquidas/nasais + fonte de ruído modelada para fricativas/aspiração/explosão de oclusivas.
 * Escalonamento por janelas (lookahead) para ler frases inteiras sem congelar e parar de imediato.
 */

interface FormantSpec {
  f: [number, number, number];
  bw: [number, number, number];
  gain: number;
}

const VOWEL_FORMANTS: Record<VowelBase, FormantSpec> = {
  a: { f: [760, 1220, 2550], bw: [90, 110, 170], gain: 1.0 },
  e: { f: [540, 1840, 2500], bw: [80, 100, 160], gain: 0.95 },
  E: { f: [620, 1720, 2450], bw: [85, 105, 165], gain: 0.97 },
  i: { f: [290, 2250, 2950], bw: [60, 110, 180], gain: 0.88 },
  o: { f: [500, 920, 2500], bw: [85, 100, 170], gain: 0.96 },
  O: { f: [440, 820, 2450], bw: [90, 105, 175], gain: 0.98 },
  u: { f: [320, 780, 2350], bw: [70, 100, 170], gain: 0.88 },
  y: { f: [310, 1720, 2300], bw: [65, 105, 170], gain: 0.88 },
};

const NEUTRAL = VOWEL_FORMANTS.e;

interface ActiveRun {
  id: number;
  cancelled: boolean;
  sources: Array<AudioScheduledSourceNode | AudioBufferSourceNode>;
  timer: number | null;
  endTimer: number | null;
  resolve: (completed: boolean) => void;
}

let ctx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;
let runSeq = 0;
let activeRun: ActiveRun | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx || ctx.state === 'closed') ctx = new Ctor();
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
  return ctx;
}

/** Partilha o contexto desbloqueado pelo gesto do utilizador com a voz eSpeak. */
export function getOfflineAudioContext(): AudioContext | null {
  return getCtx();
}

function getNoise(ac: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
  const len = Math.floor(ac.sampleRate * 1.2);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = 0.82 * last + 0.18 * white;
    data[i] = white * 0.7 + last * 0.5;
  }
  noiseBuf = buf;
  return buf;
}

/** Desbloqueia o AudioContext dentro do gesto de toque (Android WebView / iOS / browsers). */
export function unlockOfflineAudio(): void {
  const ac = getCtx();
  if (!ac) return;
  try {
    const b = ac.createBuffer(1, 1, ac.sampleRate);
    const s = ac.createBufferSource();
    s.buffer = b;
    s.connect(ac.destination);
    s.start(0);
  } catch {
    // Ignorado: speakOfflineGreek trata indisponibilidade
  }
}

export function stopOfflineGreek(): void {
  if (activeRun) finishRun(activeRun, false);
}

function finishRun(run: ActiveRun, completed: boolean): void {
  if (run.cancelled) return;
  run.cancelled = true;
  if (run.timer !== null) window.clearInterval(run.timer);
  if (run.endTimer !== null) window.clearTimeout(run.endTimer);
  for (const src of run.sources) {
    try { src.stop(); } catch { /* já parada */ }
    try { src.disconnect(); } catch { /* ok */ }
  }
  if (activeRun === run) activeRun = runSeq === run.id ? null : activeRun;
  if (activeRun?.id === run.id) activeRun = null;
  run.resolve(completed);
}

function track(run: ActiveRun, src: AudioScheduledSourceNode | AudioBufferSourceNode): void {
  run.sources.push(src);
  if (run.sources.length > 240) run.sources.splice(0, 120);
}

function targetFormants(v?: VowelBase): FormantSpec {
  return v ? VOWEL_FORMANTS[v] : NEUTRAL;
}

function fricNoiseSpec(cons: string): { freq: number; q: number; gain: number; voiced: boolean } {
  switch (cons) {
    case 's': return { freq: 5200, q: 1.6, gain: 0.34, voiced: false };
    case 'z': return { freq: 4600, q: 1.5, gain: 0.22, voiced: true };
    case 'f': return { freq: 2200, q: 0.7, gain: 0.16, voiced: false };
    case 'v': return { freq: 1800, q: 0.7, gain: 0.11, voiced: true };
    case 'theta': return { freq: 3400, q: 0.9, gain: 0.2, voiced: false };
    case 'dh': return { freq: 2600, q: 0.8, gain: 0.12, voiced: true };
    case 'x': return { freq: 1900, q: 1.2, gain: 0.24, voiced: false };
    case 'gh': return { freq: 1500, q: 1.0, gain: 0.13, voiced: true };
    case 'h': case 'rh': return { freq: 1500, q: 0.6, gain: 0.2, voiced: false };
    default: return { freq: 2500, q: 1.0, gain: 0.15, voiced: false };
  }
}

function isStop(c: string): boolean {
  return ['p', 't', 'k', 'b', 'd', 'g'].includes(c);
}
function isAspirated(c: string): boolean {
  return c === 'ph' || c === 'th' || c === 'kh';
}
function stopBase(c: string): 'p' | 't' | 'k' | 'b' | 'd' | 'g' {
  if (c === 'ph') return 'p';
  if (c === 'kh') return 'k';
  return c as 'p' | 't' | 'k' | 'b' | 'd' | 'g';
}

export function isOfflineVoiceAvailable(): boolean {
  return getCtx() !== null;
}

/**
 * Reproduz texto grego politónico na pronúncia indicada. Resolve true se terminou naturalmente,
 * false se cancelada ou se o WebView não disponibilizar Web Audio.
 */
export function speakOfflineGreek(
  text: string,
  system: PronunciationSystem = 'erasmian',
  rate = 0.95,
): Promise<boolean> {
  stopOfflineGreek();
  const ac = getCtx();
  const units = buildSpeechUnits(text, system);
  if (!ac || units.length === 0) return Promise.resolve(false);

  const run: ActiveRun = {
    id: ++runSeq,
    cancelled: false,
    sources: [],
    timer: null,
    endTimer: null,
    resolve: () => undefined,
  };
  const done = new Promise<boolean>((res) => { run.resolve = res; });
  activeRun = run;

  const master = ac.createGain();
  master.gain.value = 0.85;
  master.connect(ac.destination);

  // Fonte contínua de voz + fonte contínua de ruído, esculpidas por envelopes por unidade
  const glottal = ac.createOscillator();
  glottal.type = 'sawtooth';
  const voiceGate = ac.createGain();
  voiceGate.gain.value = 0;
  glottal.connect(voiceGate);

  const formantFilters = [0, 1, 2].map((i) => {
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = NEUTRAL.f[i]!;
    bp.Q.value = NEUTRAL.f[i]! / NEUTRAL.bw[i]!;
    const g = ac.createGain();
    g.gain.value = [0.9, 0.55, 0.22][i]!;
    voiceGate.connect(bp);
    bp.connect(g);
    g.connect(master);
    return bp;
  });

  const noise = ac.createBufferSource();
  noise.buffer = getNoise(ac);
  noise.loop = true;
  const noiseFilter = ac.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 3000;
  noiseFilter.Q.value = 1.0;
  const noiseGate = ac.createGain();
  noiseGate.gain.value = 0;
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGate);
  noiseGate.connect(master);

  track(run, glottal);
  track(run, noise);
  const speed = Math.max(0.65, Math.min(1.35, rate));
  let cursor = ac.currentTime + 0.05;
  let idx = 0;
  let prevVowel: FormantSpec = NEUTRAL;
  const baseF0 = system === 'erasmian' ? 118 : 124;

  const rampFormants = (spec: FormantSpec, t: number, glideSec: number) => {
    formantFilters.forEach((bp, i) => {
      bp.frequency.cancelScheduledValues(t);
      bp.frequency.setValueAtTime(bp.frequency.value, t);
      bp.frequency.linearRampToValueAtTime(spec.f[i]!, t + glideSec);
      bp.Q.setValueAtTime(spec.f[i]! / spec.bw[i]!, t);
    });
  };

  const scheduleUnit = (u: SpeechUnit, next?: SpeechUnit) => {
    const t = cursor;
    const dur = (u.durMs / 1000) / speed;
    const f0 = baseF0 * u.pitch;

    if (u.kind === 'pause') {
      voiceGate.gain.setTargetAtTime(0, t, 0.02);
      noiseGate.gain.setTargetAtTime(0, t, 0.015);
      glottal.frequency.setTargetAtTime(baseF0 * u.pitch, t, 0.05);
      cursor += dur;
      prevVowel = NEUTRAL;
      return;
    }

    glottal.frequency.cancelScheduledValues(t);
    glottal.frequency.setValueAtTime(f0 * (u.contour === 'rise' ? 0.97 : 1.0), t);
    glottal.frequency.linearRampToValueAtTime(
      f0 * (u.contour === 'fall' ? 0.9 : u.contour === 'rise' ? 1.05 : 0.97),
      t + dur,
    );

    if (u.kind === 'vowel' && u.vowel) {
      const spec = targetFormants(u.vowel);
      rampFormants(spec, t, Math.min(0.035, dur * 0.3));
      noiseGate.gain.setTargetAtTime(0, t, 0.012);
      const peak = 0.5 * spec.gain * (u.long ? 1.04 : 1.0);
      voiceGate.gain.cancelScheduledValues(t);
      voiceGate.gain.setTargetAtTime(peak, t, 0.012);
      voiceGate.gain.setTargetAtTime(peak * 0.88, t + Math.max(0.02, dur - 0.025), 0.012);
      prevVowel = spec;
    } else if (u.kind === 'cons' && u.cons) {
      const c = u.cons;
      const nextSpec = next?.kind === 'vowel' ? targetFormants(next.vowel) : prevVowel;
      if (c === 'm' || c === 'n' || c === 'ng') {
        const nasalF: FormantSpec = {
          f: [c === 'm' ? 260 : c === 'n' ? 290 : 300, c === 'm' ? 1050 : c === 'n' ? 1500 : 1900, 2400],
          bw: [80, 140, 180],
          gain: 0.9,
        };
        rampFormants(nasalF, t, 0.02);
        noiseGate.gain.setTargetAtTime(0, t, 0.01);
        voiceGate.gain.setTargetAtTime(0.24, t, 0.012);
        voiceGate.gain.setTargetAtTime(0.16, t + dur * 0.6, 0.012);
      } else if (c === 'l' || c === 'r') {
        const liq: FormantSpec = c === 'l'
          ? { f: [360, 1150, 2600], bw: [80, 120, 170], gain: 0.9 }
          : { f: [420, 1280, 2400], bw: [90, 130, 180], gain: 0.9 };
        rampFormants(liq, t, 0.018);
        voiceGate.gain.setTargetAtTime(0.3, t, 0.01);
        if (c === 'r') {
          voiceGate.gain.setTargetAtTime(0.12, t + dur * 0.4, 0.008);
          voiceGate.gain.setTargetAtTime(0.3, t + dur * 0.65, 0.008);
        }
      } else if (isStop(c) || isAspirated(c)) {
        const base = stopBase(c);
        const voiced = base === 'b' || base === 'd' || base === 'g';
        const closure = Math.min(dur * 0.55, voiced ? 0.045 : 0.055);
        voiceGate.gain.setTargetAtTime(voiced ? 0.1 : 0.001, t, 0.006);
        noiseGate.gain.setTargetAtTime(0, t, 0.006);
        const burstT = t + closure;
        const burstFreq = base === 'p' || base === 'b' ? 1100 : base === 't' || base === 'd' ? 3600 : 2100;
        noiseFilter.frequency.setValueAtTime(burstFreq, burstT);
        noiseFilter.Q.setValueAtTime(1.1, burstT);
        noiseGate.gain.setValueAtTime(0.001, burstT);
        noiseGate.gain.linearRampToValueAtTime(voiced ? 0.16 : 0.3, burstT + 0.004);
        noiseGate.gain.setTargetAtTime(0.001, burstT + 0.012, 0.01);
        if (isAspirated(c)) {
          noiseFilter.frequency.setValueAtTime(2400, burstT + 0.02);
          noiseGate.gain.setTargetAtTime(0.14, burstT + 0.02, 0.015);
          noiseGate.gain.setTargetAtTime(0.001, t + dur - 0.01, 0.015);
        }
        rampFormants(nextSpec, burstT, 0.02);
      } else {
        const ns = fricNoiseSpec(c);
        noiseFilter.frequency.setValueAtTime(ns.freq, t);
        noiseFilter.Q.setValueAtTime(ns.q, t);
        noiseGate.gain.setTargetAtTime(ns.gain, t, 0.012);
        noiseGate.gain.setTargetAtTime(ns.gain * 0.75, t + dur * 0.6, 0.012);
        voiceGate.gain.setTargetAtTime(ns.voiced ? 0.22 : c === 'h' ? 0.04 : 0.0, t, 0.012);
        rampFormants(nextSpec, t + dur * 0.5, Math.max(0.015, dur * 0.4));
      }
    }
    cursor += dur * 0.96;
  };

  const LOOKAHEAD_SEC = 1.4;
  const pump = () => {
    if (run.cancelled) return;
    const horizon = ac.currentTime + LOOKAHEAD_SEC;
    while (idx < units.length && cursor < horizon) {
      scheduleUnit(units[idx]!, units[idx + 1]);
      idx++;
    }
    if (idx >= units.length) {
      if (run.timer !== null) window.clearInterval(run.timer);
      run.timer = null;
      const remainingMs = Math.max(30, (cursor - ac.currentTime) * 1000 + 60);
      run.endTimer = window.setTimeout(() => {
        try { master.disconnect(); } catch { /* ok */ }
        finishRun(run, true);
      }, remainingMs);
    }
  };

  try {
    glottal.start(ac.currentTime);
    noise.start(ac.currentTime);
    pump();
    run.timer = window.setInterval(pump, 220);
  } catch {
    try { master.disconnect(); } catch { /* ok */ }
    finishRun(run, false);
  }

  return done;
}
