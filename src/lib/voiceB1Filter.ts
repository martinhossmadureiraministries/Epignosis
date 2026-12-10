/** Offline version of the B1 pilot: 70 Hz high-pass, 30% 4.5 kHz low-pass.
 * Zero-phase filtering and RMS matching mirror scripts/filter-voice-comparison.py.
 */
type Biquad = { b0: number; b1: number; b2: number; a1: number; a2: number };

function butterworth(rate: number, hz: number, kind: 'highpass' | 'lowpass'): Biquad {
  const w = 2 * Math.PI * hz / rate;
  const c = Math.cos(w);
  const alpha = Math.sin(w) / Math.SQRT2;
  const a0 = 1 + alpha;
  const b0 = kind === 'lowpass' ? (1 - c) / 2 : (1 + c) / 2;
  return {
    b0: b0 / a0,
    b1: (kind === 'lowpass' ? 1 - c : -(1 + c)) / a0,
    b2: b0 / a0,
    a1: -2 * c / a0,
    a2: (1 - alpha) / a0,
  };
}

function forward(input: Float64Array, f: Biquad): Float64Array {
  const result = new Float64Array(input.length);
  const dc = (f.b0 + f.b1 + f.b2) / (1 + f.a1 + f.a2);
  let z1 = (dc - f.b0) * input[0]!;
  let z2 = (f.b2 - f.a2 * dc) * input[0]!;
  for (let i = 0; i < input.length; i++) {
    const x = input[i]!;
    const y = f.b0 * x + z1;
    z1 = f.b1 * x - f.a1 * y + z2;
    z2 = f.b2 * x - f.a2 * y;
    result[i] = y;
  }
  return result;
}

function zeroPhase(input: Float64Array, f: Biquad): Float64Array {
  // scipy sosfiltfilt's odd reflection for a second-order section (padlen=9).
  const pad = 9;
  if (input.length <= pad) return input.slice();
  const extended = new Float64Array(input.length + 2 * pad);
  for (let i = 0; i < pad; i++) extended[i] = 2 * input[0]! - input[pad - i]!;
  extended.set(input, pad);
  for (let i = 0; i < pad; i++) extended[pad + input.length + i] = 2 * input[input.length - 1]! - input[input.length - 2 - i]!;
  const first = forward(extended, f);
  first.reverse();
  const second = forward(first, f);
  second.reverse();
  return second.slice(pad, pad + input.length);
}

export function applyB1Filter(input: Float32Array, sampleRate: number): Float32Array {
  if (!Number.isFinite(sampleRate) || sampleRate <= 9000) throw new Error('Frequência de áudio incompatível com B1');
  if (input.length === 0) return new Float32Array();
  const original = Float64Array.from(input);
  const high = zeroPhase(original, butterworth(sampleRate, 70, 'highpass'));
  const low = zeroPhase(high, butterworth(sampleRate, 4500, 'lowpass'));
  const mixed = new Float64Array(input.length);
  let inputEnergy = 0;
  let resultEnergy = 0;
  let peak = 0;
  for (let i = 0; i < input.length; i++) {
    const value = 0.7 * high[i]! + 0.3 * low[i]!;
    mixed[i] = value;
    inputEnergy += original[i]! * original[i]!;
    resultEnergy += value * value;
    peak = Math.max(peak, Math.abs(value));
  }
  if (!resultEnergy || !peak) return new Float32Array(input.length);
  const gain = Math.min(Math.sqrt(inputEnergy / resultEnergy), 0.99 / peak);
  return Float32Array.from(mixed, (value) => value * gain);
}
