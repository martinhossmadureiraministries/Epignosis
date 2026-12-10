import ESpeakNG from 'espeak-ng';
import wasmUrl from 'espeak-ng/dist/espeak-ng.wasm?url';
import { applyB1Filter } from '../lib/voiceB1Filter';

/** O CLI produz WAV PCM mono. Ler chunks RIFF em vez de assumir um cabeçalho fixo. */
function decodePcm(bytes: Uint8Array): { samples: Float32Array; sampleRate: number } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (pos: number) => String.fromCharCode(...bytes.subarray(pos, pos + 4));
  if (bytes.length < 12 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error('WAV inválido');
  let sampleRate = 0;
  let validFormat = false;
  let dataStart = 0;
  let dataLength = 0;
  for (let pos = 12; pos + 8 <= bytes.length;) {
    const size = view.getUint32(pos + 4, true);
    const start = pos + 8;
    if (size > bytes.length - start) throw new Error('WAV incompleto');
    if (tag(pos) === 'fmt ' && size >= 16) {
      validFormat = view.getUint16(start, true) === 1 && view.getUint16(start + 2, true) === 1 && view.getUint16(start + 14, true) === 16;
      sampleRate = view.getUint32(start + 4, true);
    } else if (tag(pos) === 'data') {
      dataStart = start;
      dataLength = size;
    }
    pos = start + size + (size % 2);
  }
  if (!validFormat || sampleRate <= 9000 || dataLength < 2 || dataLength % 2 !== 0) throw new Error('Formato WAV não suportado');
  const samples = new Float32Array(dataLength / 2);
  for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(dataStart + i * 2, true) / 32768;
  return { samples, sampleRate };
}

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<{ text: string; wordsPerMinute: number }>) => void) | null;
  postMessage: (message: unknown, transfer?: Transferable[]) => void;
};

workerScope.onmessage = async (event) => {
  try {
    const { text, wordsPerMinute } = event.data;
    const module = await ESpeakNG({
      arguments: ['-v', 'grc', '-s', String(wordsPerMinute), '-w', '/voice.wav', '--', text],
      locateFile: () => wasmUrl,
      print: () => undefined,
      printErr: () => undefined,
    });
    const { samples, sampleRate } = decodePcm(module.FS.readFile('/voice.wav'));
    const filtered = applyB1Filter(samples, sampleRate);
    workerScope.postMessage({ ok: true, sampleRate, samples: filtered }, [filtered.buffer]);
  } catch (error) {
    workerScope.postMessage({ ok: false, error: error instanceof Error ? error.message : String(error) });
  }
};
