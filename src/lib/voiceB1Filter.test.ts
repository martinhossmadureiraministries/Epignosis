import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { applyB1Filter } from './voiceB1Filter';
import round2 from '../data/voiceComparisonRound2.json';

test('filtro de execução B1 reproduz o processamento de referência', () => {
  for (const sample of round2.samples) {
    const source = readFileSync(`public/voice-comparison/ronda-2/${sample.id}-lenta.wav`);
    const reference = readFileSync(`public/voice-comparison/ronda-3/${sample.id}-suave.wav`);
    const input = new Float32Array((source.length - 44) / 2);
    for (let i = 0; i < input.length; i++) input[i] = source.readInt16LE(44 + i * 2) / 32768;
    const output = applyB1Filter(input, source.readUInt32LE(24));
    let squaredError = 0;
    let peak = 0;
    for (let i = 0; i < output.length; i++) {
      const diff = output[i]! - reference.readInt16LE(44 + 2 * i) / 32768;
      squaredError += diff * diff;
      peak = Math.max(peak, Math.abs(output[i]!));
    }
    assert.ok(Math.sqrt(squaredError / output.length) < 0.0001, sample.id);
    assert.ok(peak <= 0.99, sample.id);
  }
  assert.deepEqual([...applyB1Filter(new Float32Array(32), 22050)], new Array(32).fill(0));
});
