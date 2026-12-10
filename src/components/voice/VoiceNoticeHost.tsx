import { useEffect, useState, useSyncExternalStore } from 'react';
import { AlertTriangle, CheckCircle2, Download, Settings2, Volume2, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { NATIVE_STATUS_LABELS, VOICE_NOTICE_COPY } from '../../lib/voicePlan';
import { isNativeApp } from '../../native/platform';
import { ttsAdapter } from '../../native/tts';
import { clearVoiceNotice, getVoiceRuntimeSnapshot, subscribeVoiceRuntime } from '../../native/voiceRuntime';


interface PendingInstall {
  recheckSeq: number;
  target: string;
}

/**
 * Aviso global de voz: garante que qualquer falha de TTS nativo em lições, leitura ou jogos
 * produz feedback explícito (nunca falha em silêncio), enquanto a Camada A continua audível.
 */
export function VoiceNoticeHost() {
  const snap = useSyncExternalStore(subscribeVoiceRuntime, getVoiceRuntimeSnapshot, getVoiceRuntimeSnapshot);
  const navigate = useNavigate();
  const location = useLocation();
  const [dismissedSeq, setDismissedSeq] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [pendingInstall, setPendingInstall] = useState<PendingInstall | null>(null);
  const [installError, setInstallError] = useState<string | null>(null);

  // Arranque silencioso do diagnóstico (não mostra aviso até haver interação de áudio)
  useEffect(() => {
    if (!isNativeApp()) return;
    void ttsAdapter.refreshVoiceDiagnostics();
  }, []);

  if (location.pathname === '/definicoes' && !pendingInstall) return null;

  // Resultado do re-teste após regressar das definições de TTS / loja
  const recheckResult = pendingInstall && snap.recheckSeq > pendingInstall.recheckSeq
    ? snap.nativeStatus
    : null;
  const showNotice = snap.notice !== null && snap.noticeSeq !== dismissedSeq;

  if (recheckResult) {
    const ok = recheckResult === 'ready_offline';
    const st = NATIVE_STATUS_LABELS[recheckResult];
    return (
      <aside
        role="status"
        aria-live="polite"
        className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-5 md:left-auto md:right-5 md:max-w-md z-40 rounded-2xl border border-line-strong bg-card p-4 shadow-pop"
        data-testid="voice-recheck-banner"
      >
        <div className="flex items-start gap-3">
          {ok
            ? <CheckCircle2 className="h-5 w-5 shrink-0 text-success dark:text-emerald-300 mt-0.5" />
            : <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-gold mt-0.5" />}
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-sm font-bold text-fg">
              {ok ? 'Voz grega nativa offline detetada' : `Re-verificação: ${st.label}`}
            </p>
            <p className="text-xs text-muted leading-relaxed">
              {ok
                ? 'O pacote el-GR local já responde no motor predefinido. Na pronúncia Erasmiana, a app continua a usar a voz académica própria; em Koiné ou comparação nativa já usa el-GR offline.'
                : recheckResult === 'ready_online'
                  ? 'Foi detetada voz grega que depende de internet. Descarregue Grego (Grécia) para uso offline; a voz didática da app continua ativa.'
                  : 'Ainda não foi detetada voz grega local instalada e ativada no motor predefinido. A voz didática offline da app continua a funcionar; veja o diagnóstico nas Definições.'}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setPendingInstall(null);
                  clearVoiceNotice();
                  navigate('/definicoes');
                }}
                className="min-h-9 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-semibold text-fg hover:bg-elevated"
              >
                <Settings2 className="h-3.5 w-3.5" /> Ver diagnóstico
              </button>
              <button
                type="button"
                onClick={() => { setPendingInstall(null); if (ok) clearVoiceNotice(); }}
                className="min-h-9 rounded-lg px-3 text-xs font-semibold text-muted hover:text-fg"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  if (!showNotice || !snap.notice) return null;
  const copy = VOICE_NOTICE_COPY[snap.notice];

  const handleInstall = async () => {
    if (busy) return;
    setBusy(true);
    setInstallError(null);
    if (!isNativeApp()) {
      navigate('/definicoes');
      setBusy(false);
      return;
    }
    const before = snap.recheckSeq;
    const res = await ttsAdapter.openVoiceInstall();
    if (res.opened) {
      setPendingInstall({ recheckSeq: before, target: res.target });
    } else {
      setInstallError('Nenhum ecrã de instalação ou definições TTS abriu neste aparelho. Instale/ative «Speech Recognition & Synthesis» (Google) na Play Store ou abra o diagnóstico.');
    }
    setBusy(false);
  };

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-5 md:left-auto md:right-5 md:max-w-md z-40 rounded-2xl border border-amber-500/45 bg-card p-4 shadow-pop"
      data-testid="voice-notice-banner"
      data-notice-kind={snap.notice}
    >
      <div className="flex items-start gap-3">
        <Volume2 className="h-5 w-5 shrink-0 text-burgundy dark:text-gold mt-0.5" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-bold text-fg leading-snug">{copy.title}</p>
            <button
              type="button"
              aria-label="Dispensar aviso de voz"
              onClick={() => setDismissedSeq(snap.noticeSeq)}
              className="h-7 w-7 -mr-1 -mt-1 inline-flex items-center justify-center rounded-lg text-muted hover:text-fg hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-xs text-muted leading-relaxed">{copy.detail}</p>
          <p className="text-[11px] text-muted/90 leading-relaxed">
            <span className="font-semibold text-fg/85">Motor usado agora:</span>{' '}
            {snap.lastEngine === null ? 'nenhum áudio confirmado' : snap.lastOfflineVoice === 'espeak-b1' ? 'eSpeak B1 offline experimental' : `voz didática de reserva (${snap.lastSystem === 'koine' ? 'Koiné séc. I' : 'Erasmiana'})` }.
          </p>
          {snap.noticeError && (
            <code className="block text-[10px] font-mono break-all rounded-lg bg-card-alt/70 border border-line/70 px-2 py-1 text-muted select-all">
              {snap.noticeError}
            </code>
          )}
          {installError && (
            <p className="text-[11px] font-semibold text-danger dark:text-rose-300 leading-relaxed">{installError}</p>
          )}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleInstall()}
              className="min-h-9 inline-flex items-center gap-1.5 rounded-lg bg-burgundy text-parchment dark:bg-gold dark:text-navy px-3 text-xs font-semibold disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {busy ? 'A abrir…' : isNativeApp() ? copy.action : 'Ver diagnóstico'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/definicoes')}
              className="min-h-9 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-semibold text-fg hover:bg-elevated"
            >
              <Settings2 className="h-3.5 w-3.5" /> Definições
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
