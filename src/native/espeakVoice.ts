import { splitVoiceText } from '../lib/voiceB1Text';
import { getOfflineAudioContext } from './offlineGreekVoice';

type Result = { kind: 'completed' } | { kind: 'cancelled' } | { kind: 'error'; message: string };
type WorkerResult = { ok: true; samples: Float32Array; sampleRate: number } | { ok: false; error: string };
let active: AbortController | null = null;

/** Interrompe imediatamente a síntese e a reprodução, incluindo carregamentos pendentes. */
export function stopEspeakVoice(): void {
  active?.abort();
  active = null;
}

function renderChunk(text: string, wordsPerMinute: number, signal: AbortSignal): Promise<WorkerResult | null> {
  return new Promise((resolve) => {
    if (signal.aborted) { resolve(null); return; }
    let worker: Worker;
    try {
      worker = new Worker(new URL('./espeakWorker.ts', import.meta.url), { type: 'module' });
    } catch (error) {
      resolve({ ok: false, error: error instanceof Error ? error.message : String(error) });
      return;
    }
    let settled = false;
    const finish = (result: WorkerResult | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      signal.removeEventListener('abort', cancel);
      worker.terminate();
      resolve(result);
    };
    const cancel = () => finish(null);
    const timer = window.setTimeout(() => finish({ ok: false, error: 'Tempo excedido ao gerar voz offline' }), 20000);
    signal.addEventListener('abort', cancel, { once: true });
    worker.onmessage = (event: MessageEvent<WorkerResult>) => finish(event.data);
    worker.onerror = () => finish({ ok: false, error: 'Não foi possível carregar ou executar o motor offline' });
    worker.onmessageerror = () => finish({ ok: false, error: 'Resposta inválida do motor offline' });
    try {
      worker.postMessage({ text, wordsPerMinute });
    } catch (error) {
      finish({ ok: false, error: error instanceof Error ? error.message : String(error) });
    }
  });
}

function playChunk(ac: AudioContext, samples: Float32Array, sampleRate: number, signal: AbortSignal): Promise<boolean> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) { resolve(false); return; }
    try {
      const buffer = ac.createBuffer(1, samples.length, sampleRate);
      buffer.getChannelData(0).set(samples);
      const source = ac.createBufferSource();
      source.buffer = buffer;
      source.connect(ac.destination);
      let settled = false;
      const finish = (played: boolean) => {
        if (settled) return;
        settled = true;
        signal.removeEventListener('abort', cancel);
        source.onended = null;
        try { source.disconnect(); } catch { /* já desligada */ }
        resolve(played);
      };
      const cancel = () => { try { source.stop(); } catch { /* já parada */ } finish(false); };
      signal.addEventListener('abort', cancel, { once: true });
      source.onended = () => finish(true);
      source.start();
    } catch (error) {
      reject(error);
    }
  });
}

/** Voz B1 experimental, totalmente local. Texto longo é processado em segmentos, sem truncar. */
export async function speakEspeakVoice(text: string, rate = 0.95): Promise<Result> {
  stopEspeakVoice();
  const controller = new AbortController();
  active = controller;
  const { signal } = controller;
  try {
    const ac = getOfflineAudioContext();
    if (!ac) return { kind: 'error', message: 'Web Audio indisponível' };
    if (ac.state !== 'running') {
      // O desbloqueio foi iniciado no clique; não ficar indefinidamente suspenso.
      const state = await Promise.race([
        ac.resume().then(() => ac.state),
        new Promise<'timeout'>((resolve) => window.setTimeout(() => resolve('timeout'), 3000)),
      ]);
      if (signal.aborted) return { kind: 'cancelled' };
      if (state !== 'running') return { kind: 'error', message: 'Áudio bloqueado pelo navegador' };
    }
    const chunks = splitVoiceText(text);
    if (chunks.length === 0) return { kind: 'error', message: 'Texto vazio' };
    const wordsPerMinute = Math.max(80, Math.min(250, Math.round(110 * rate / 0.95)));
    for (const chunk of chunks) {
      const result = await renderChunk(chunk, wordsPerMinute, signal);
      if (signal.aborted || !result) return { kind: 'cancelled' };
      if (!result.ok) return { kind: 'error', message: result.error };
      if (!await playChunk(ac, result.samples, result.sampleRate, signal)) return { kind: 'cancelled' };
    }
    return { kind: 'completed' };
  } catch (error) {
    if (signal.aborted) return { kind: 'cancelled' };
    return { kind: 'error', message: error instanceof Error ? error.message : String(error) };
  } finally {
    if (active === controller) active = null;
  }
}
