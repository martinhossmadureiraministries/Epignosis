import type { NativeGreekStatus, VoiceNoticeKind } from '../lib/voicePlan';
import type { NativeVoiceDiagnostics, VoiceInstallResult } from './voiceBridge';

export interface VoiceRuntimeSnapshot {
  nativeStatus: NativeGreekStatus;
  diagnostics: NativeVoiceDiagnostics | null;
  lastError: string | null;
  lastErrorAt: string | null;
  noticeSeq: number;
  notice: VoiceNoticeKind | null;
  noticeReason: string;
  noticeError: string | null;
  lastEngine: 'native' | 'web' | 'synth' | null;
  lastOfflineVoice: 'espeak-b1' | 'formant' | null;
  lastSystem: 'erasmian' | 'koine';
  lastInstaller: VoiceInstallResult | null;
  recheckSeq: number;
}

type Listener = () => void;

let state: VoiceRuntimeSnapshot = {
  nativeStatus: 'initializing',
  diagnostics: null,
  lastError: null,
  lastErrorAt: null,
  noticeSeq: 0,
  notice: null,
  noticeReason: '',
  noticeError: null,
  lastEngine: null,
  lastOfflineVoice: null,
  lastSystem: 'erasmian',
  lastInstaller: null,
  recheckSeq: 0,
};

const listeners = new Set<Listener>();
const lastNoticeAt: Partial<Record<VoiceNoticeKind, number>> = {};
const NOTICE_DEDUPE_MS = 45_000;

function emit(): void {
  for (const fn of listeners) fn();
}

export function subscribeVoiceRuntime(listener: Listener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getVoiceRuntimeSnapshot(): VoiceRuntimeSnapshot {
  return state;
}

export function patchVoiceRuntime(patch: Partial<VoiceRuntimeSnapshot>): void {
  state = { ...state, ...patch };
  emit();
}

export function publishVoiceError(raw: string): void {
  patchVoiceRuntime({
    lastError: raw.slice(0, 900),
    lastErrorAt: new Date().toISOString(),
  });
}

export function publishVoiceNotice(
  kind: VoiceNoticeKind,
  reason: string,
  error: string | null = null,
): void {
  const now = Date.now();
  const prev = lastNoticeAt[kind] ?? 0;
  lastNoticeAt[kind] = now;
  const repeatSoon = state.noticeSeq > 0 && now - prev < NOTICE_DEDUPE_MS;
  state = {
    ...state,
    notice: kind,
    noticeReason: reason,
    noticeError: error,
    noticeSeq: repeatSoon ? state.noticeSeq : state.noticeSeq + 1,
  };
  emit();
}

export function clearVoiceNotice(): void {
  if (state.notice === null && state.noticeSeq === 0) return;
  patchVoiceRuntime({ notice: null, noticeReason: '', noticeError: null });
}

export function requestVoiceRecheck(): void {
  state = { ...state, recheckSeq: state.recheckSeq + 1 };
  emit();
}
