import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { VOICE_COMPARISON_SAMPLES } from './voiceComparison';
import round2 from '../data/voiceComparisonRound2.json';

test('amostras experimentais têm WAV PCM válido e sinal não silencioso', () => {
  assert.equal(VOICE_COMPARISON_SAMPLES.length, 4);
  assert.equal(new Set(VOICE_COMPARISON_SAMPLES.map((s) => s.id)).size, 4);
  assert.equal(round2.samples.length, 5);
  assert.equal(round2.variants.length, 5);
  assert.equal(new Set(round2.samples.map((s) => s.id)).size, round2.samples.length);
  assert.equal(new Set(round2.variants.map((v) => v.id)).size, round2.variants.length);
  const filenames = [
    ...VOICE_COMPARISON_SAMPLES.map((sample) => sample.id),
    ...round2.samples.flatMap((sample) => round2.variants.map((variant) => `ronda-2/${sample.id}-${variant.id}`)),
    ...round2.samples.flatMap((sample) => ['suave', 'moderada'].map((variant) => `ronda-3/${sample.id}-${variant}`)),
  ];
  for (const name of filenames) {
    const wav = readFileSync(`public/voice-comparison/${name}.wav`);
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF', name);
    assert.equal(wav.toString('ascii', 8, 12), 'WAVE', name);
    assert.equal(wav.toString('ascii', 12, 16), 'fmt ', name);
    assert.equal(wav.readUInt16LE(20), 1, 'PCM');
    assert.equal(wav.readUInt16LE(22), 1, 'mono');
    assert.equal(wav.readUInt16LE(34), 16, '16-bit');
    assert.equal(wav.toString('ascii', 36, 40), 'data');
    assert.equal(wav.readUInt32LE(40), wav.length - 44);
    assert.ok(wav.length > 10000, `amostra demasiado curta: ${name}`);
    let peak = 0;
    for (let i = 44; i + 1 < wav.length; i += 2) peak = Math.max(peak, Math.abs(wav.readInt16LE(i)));
    assert.ok(peak > 100, `amostra silenciosa: ${name}`);
  }
});

test('ronda 3 preserva duração, evita clipping e mantém nível próximo da opção B', () => {
  function level(wav: Buffer) {
    let sum = 0;
    let peak = 0;
    for (let i = 44; i + 1 < wav.length; i += 2) {
      const sample = wav.readInt16LE(i);
      sum += sample * sample;
      peak = Math.max(peak, Math.abs(sample));
    }
    return { rms: Math.sqrt(sum / ((wav.length - 44) / 2)), peak };
  }
  for (const sample of round2.samples) {
    const original = readFileSync(`public/voice-comparison/ronda-2/${sample.id}-lenta.wav`);
    const base = level(original);
    for (const variant of ['suave', 'moderada']) {
      const result = readFileSync(`public/voice-comparison/ronda-3/${sample.id}-${variant}.wav`);
      const filtered = level(result);
      assert.equal(result.length, original.length, `${sample.id}-${variant}: duração`);
      assert.notDeepEqual(result, original, `${sample.id}-${variant}: deve ser filtrado`);
      assert.ok(filtered.peak < 32767, `${sample.id}-${variant}: clipping`);
      assert.ok(Math.abs(filtered.rms / base.rms - 1) < 0.02, `${sample.id}-${variant}: nível`);
    }
  }
});
