import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerRecording, stopRecording, unregisterRecording } from '../native/audioFocus';

test('foco de áudio interrompe a gravação anterior, sem parar outra ao limpar', () => {
  let aStops = 0;
  let bStops = 0;
  const a = { pause: () => { aStops++; } } as unknown as HTMLAudioElement;
  const b = { pause: () => { bStops++; } } as unknown as HTMLAudioElement;
  registerRecording(a);
  registerRecording(a);
  assert.equal(aStops, 0);
  registerRecording(b);
  assert.equal(aStops, 1);
  unregisterRecording(a);
  stopRecording();
  assert.equal(bStops, 1);
  stopRecording();
  assert.equal(bStops, 1);
  registerRecording(a);
  unregisterRecording(a);
  stopRecording();
  assert.equal(aStops, 1);
});
