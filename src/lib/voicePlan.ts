import type { PronunciationSystem } from './greekPhonetics';

export type NativeGreekStatus =
  | 'ready_offline'
  | 'ready_online'
  | 'missing_voice'
  | 'no_engine'
  | 'initializing'
  | 'error';

/** Rótulos PT exigidos no painel de diagnóstico (v1.3.1). */
export const NATIVE_STATUS_LABELS: Record<NativeGreekStatus, { code: string; label: string; tone: 'success' | 'gold' | 'danger' | 'neutral' }> = {
  ready_offline: { code: 'pronta_offline', label: 'Pronta offline', tone: 'success' },
  ready_online: { code: 'pronta_online', label: 'Pronta apenas online', tone: 'gold' },
  missing_voice: { code: 'faltam_dados_de_voz', label: 'Faltam dados de voz grega', tone: 'danger' },
  no_engine: { code: 'motor_sem_grego', label: 'Motor sem Grego / indisponível', tone: 'danger' },
  initializing: { code: 'a_iniciar', label: 'A iniciar motor de voz…', tone: 'neutral' },
  error: { code: 'erro', label: 'Erro no motor de voz', tone: 'danger' },
};

export type VoiceNoticeKind =
  | 'missing_greek_voice'
  | 'no_tts_engine'
  | 'network_voice_only'
  | 'native_error'
  | 'offline_error'
  | 'audio_unavailable';

export interface SpeechPlan {
  engine: 'native' | 'offline';
  system: PronunciationSystem;
  notice: VoiceNoticeKind | null;
  reason: string;
}

/**
 * Decisão pura e testável da voz:
 * - Erasmiana académica: usa SEMPRE a voz didática offline (el-GR nativo lê grego moderno),
 *   salvo pedido explícito de comparação nativa (preferNative/forceNative);
 * - Koiné / comparação nativa: tenta TTS nativo offline pronto; se faltar pacote, for apenas online
 *   ou falhar, toca de imediato a voz offline E devolve o aviso que a UI apresenta.
 */
export function planGreekSpeech(input: {
  system: PronunciationSystem;
  preferNative?: boolean;
  nativeStatus: NativeGreekStatus;
}): SpeechPlan {
  const { system, preferNative = false, nativeStatus } = input;

  if (system === 'erasmian' && !preferNative) {
    return {
      engine: 'offline',
      system: 'erasmian',
      notice: null,
      reason: 'Pronúncia Erasmiana: voz didática offline da app (o TTS el-GR lê grego moderno).',
    };
  }

  if (nativeStatus === 'ready_offline') {
    return { engine: 'native', system, notice: null, reason: 'Voz grega nativa offline pronta.' };
  }

  const map: Record<Exclude<NativeGreekStatus, 'ready_offline'>, VoiceNoticeKind> = {
    ready_online: 'network_voice_only',
    missing_voice: 'missing_greek_voice',
    no_engine: 'no_tts_engine',
    initializing: 'missing_greek_voice',
    error: 'native_error',
  };
  const messages: Record<Exclude<NativeGreekStatus, 'ready_offline'>, string> = {
    ready_online: 'A voz grega encontrada depende de rede; descarregue o pacote offline.',
    missing_voice: 'Faltam os dados de voz em Grego (el-GR) no motor TTS do Android.',
    no_engine: 'Não foi detetado motor de síntese de voz com Grego utilizável neste aparelho.',
    initializing: 'O motor de voz do Android ainda não respondeu.',
    error: 'O motor de voz do Android falhou ao iniciar a leitura.',
  };
  return {
    engine: 'offline',
    system,
    notice: map[nativeStatus],
    reason: `${messages[nativeStatus]} A tocar a voz didática offline da app.`,
  };
}

export const VOICE_NOTICE_COPY: Record<VoiceNoticeKind, { title: string; detail: string; action: string }> = {
  missing_greek_voice: {
    title: 'Falta instalar/ativar a voz em Grego no Android',
    detail: 'O motor TTS não tem dados locais el-GR prontos. Ouviu a voz didática da app; para a voz nativa offline, instale/ative Grego (Grécia) no motor de síntese.',
    action: 'Instalar / configurar voz',
  },
  no_tts_engine: {
    title: 'Motor de voz grega não disponível',
    detail: 'Nenhum motor TTS com Grego respondeu a tempo. A voz didática offline da app continua funcional; instale/ative o Speech Recognition & Synthesis (Google) ou o motor do aparelho.',
    action: 'Configurar motor TTS',
  },
  network_voice_only: {
    title: 'Voz grega nativa depende de internet',
    detail: 'Foi encontrada voz el-GR apenas de rede ou por instalar. Usei a voz didática offline da app; descarregue Grego (Grécia) nos dados de voz para uso 100% offline.',
    action: 'Descarregar pacote offline',
  },
  native_error: {
    title: 'A voz nativa não iniciou áudio',
    detail: 'O motor devolveu erro, expirou ou concluiu sem produzir som. Usei a voz didática offline da app; veja o código do erro nas Definições.',
    action: 'Abrir definições TTS',
  },
  offline_error: {
    title: 'A voz eSpeak B1 não iniciou',
    detail: 'Foi usada a voz de reserva anterior. Consulte o diagnóstico para saber o motivo.',
    action: 'Ver diagnóstico',
  },
  audio_unavailable: {
    title: 'Não foi possível reproduzir áudio',
    detail: 'Os leitores offline não responderam. Verifique as permissões de áudio e tente novamente.',
    action: 'Ver diagnóstico',
  },
};

export interface GreekVoiceProbeSummary {
  available: boolean;
  greekSupported: boolean;
  offlineVoices: number;
  onlineVoices: number;
  notInstalledVoices: number;
}

/** Classificação pura do diagnóstico Android (testável sem Capacitor). */
export function classifyGreekVoiceProbe(p: GreekVoiceProbeSummary): NativeGreekStatus {
  if (!p.available) return 'no_engine';
  if (p.offlineVoices > 0 && p.greekSupported) return 'ready_offline';
  if (p.notInstalledVoices > 0 || !p.greekSupported) return 'missing_voice';
  if (p.onlineVoices > 0) return 'ready_online';
  return 'missing_voice';
}

export function classifyNativeSpeakError(raw: string): NativeGreekStatus {
  const msg = raw.toUpperCase();
  if (msg.includes('MISSING_VOICE') || msg.includes('LANG_NOT_SUPPORTED')) return 'missing_voice';
  if (msg.includes('NO_ENGINE')) return 'no_engine';
  return 'error';
}
