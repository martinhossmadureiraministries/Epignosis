import { useEffect, useState, useSyncExternalStore } from 'react';
import { Check, Copy, Download, Languages, RefreshCw, Volume2 } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import { NATIVE_STATUS_LABELS } from '../../lib/voicePlan';
import { isNativeApp } from '../../native/platform';
import { ttsAdapter } from '../../native/tts';
import { getVoiceRuntimeSnapshot, subscribeVoiceRuntime } from '../../native/voiceRuntime';
import { Pill, PrimaryButton, SecondaryButton } from '../ui/primitives';
import { VoiceComparisonPilot } from './VoiceComparisonPilot';

const TARGET_LABELS: Record<string, string> = {
  install_data: 'Instalação de dados de voz (motor)',
  install_data_engine: 'Instalação de dados de voz do motor predefinido',
  check_data: 'Verificação de dados de voz (motor)',
  check_data_engine: 'Verificação de dados de voz do motor predefinido',
  tts_settings: 'Definições de síntese de voz do Android',
  tts_settings_engine: 'Definições do motor TTS predefinido',
  play_store: 'Play Store · Speech Recognition & Synthesis',
  web_store: 'Página web · Speech Recognition & Synthesis',
  web_unsupported: 'Disponível apenas no APK Android',
};

export function VoiceDiagnosticsPanel() {
  const { settings, updateSetting } = useSettings();
  const snap = useSyncExternalStore(subscribeVoiceRuntime, getVoiceRuntimeSnapshot, getVoiceRuntimeSnapshot);
  const [msg, setMsg] = useState('');
  const [msgTone, setMsgTone] = useState<'ok' | 'warn' | 'err'>('ok');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [installBusy, setInstallBusy] = useState(false);
  const [seenRecheck, setSeenRecheck] = useState(snap.recheckSeq);

  useEffect(() => {
    void ttsAdapter.refreshVoiceDiagnostics(true);
  }, []);

  // Re-teste automático quando regressa das definições Android (appShell invalida cache e incrementa recheckSeq)
  if (seenRecheck !== snap.recheckSeq) {
    setSeenRecheck(snap.recheckSeq);
    if (snap.lastInstaller?.opened) {
      const st = NATIVE_STATUS_LABELS[snap.nativeStatus];
      setMsgTone(snap.nativeStatus === 'ready_offline' ? 'ok' : 'warn');
      setMsg(
        snap.nativeStatus === 'ready_offline'
          ? 'Re-verificação concluída: voz grega el-GR offline pronta no motor predefinido.'
          : `Re-verificação após regressar: ${st.code} — ${st.label}. A voz didática offline da app continua disponível.`,
      );
    }
  }

  const native = isNativeApp();
  const st = NATIVE_STATUS_LABELS[snap.nativeStatus];
  const diag = snap.diagnostics;
  const engineLabel = diag?.defaultEngine
    ? diag.engines.find((e) => e.packageName === diag.defaultEngine)?.label ?? diag.defaultEngine
    : null;

  const runTest = async (
    label: string,
    text: string,
    opts: { forceNative?: boolean; system?: 'erasmian' | 'koine' } = {},
  ) => {
    if (busy) return;
    setBusy(true);
    try {
      const engine = await ttsAdapter.speak({
        text,
        lang: 'el-GR',
        system: opts.system ?? settings.pronunciation,
        forceNative: opts.forceNative,
      });
      const latest = getVoiceRuntimeSnapshot();
      const offlineLabel = latest.lastOfflineVoice === 'espeak-b1' ? 'eSpeak B1 offline experimental' : 'voz didática offline de reserva';
      if (!latest.lastEngine) {
        setMsgTone('err');
        setMsg(`${label}: não foi possível confirmar a reprodução. Consulte o último erro de voz abaixo.`);
      } else if (opts.forceNative) {
        if (engine === 'native' || engine === 'web') {
          setMsgTone('ok');
          setMsg(`${label}: voz ${engine === 'native' ? 'nativa' : 'do navegador'} el-GR (grego moderno — apenas para comparação).`);
        } else {
          setMsgTone('warn');
          setMsg(`${label}: voz nativa indisponível; foi usada ${offlineLabel}.`);
        }
      } else {
        setMsgTone(latest.notice === 'offline_error' ? 'warn' : 'ok');
        setMsg(
          `${label}: ${(opts.system ?? settings.pronunciation) === 'erasmian' ? 'Erasmiana experimental' : 'Koiné séc. I'} · ${
            engine === 'native' ? 'voz nativa el-GR' : engine === 'web' ? 'voz do navegador' : offlineLabel
          }.`,
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleInstall = async () => {
    if (installBusy) return;
    setInstallBusy(true);
    const res = await ttsAdapter.openVoiceInstall();
    if (res.opened) {
      setMsgTone('ok');
      setMsg(`Aberto: ${TARGET_LABELS[res.target] ?? res.target}. Ao regressar à app, o estado el-GR é re-verificado automaticamente.`);
    } else {
      setMsgTone('err');
      setMsg(`Não foi possível abrir instalador/definições TTS (${res.target}). Instale ou ative «Speech Recognition & Synthesis» (Google) ou o motor TTS do fabricante.`);
    }
    setInstallBusy(false);
  };

  const handleRecheck = async () => {
    setInstallBusy(true);
    const r = await ttsAdapter.refreshVoiceDiagnostics(true);
    setSeenRecheck(getVoiceRuntimeSnapshot().recheckSeq);
    const label = NATIVE_STATUS_LABELS[r.status];
    setMsgTone(r.status === 'ready_offline' ? 'ok' : 'warn');
    setMsg(`Diagnóstico atualizado: ${label.code} — ${label.label}.`);
    setInstallBusy(false);
  };

  const buildReport = () => {
    const lines = [
      `Epignósis Koiné · Diagnóstico de voz`,
      `Estado nativo el-GR: ${st.code} (${st.label})`,
      `Pronúncia ativa: ${settings.pronunciation} · último motor usado: ${snap.lastEngine ?? 'nenhum ainda'} · voz offline: ${snap.lastOfflineVoice ?? 'nenhuma'}`,
      `Motor predefinido: ${diag?.defaultEngine ?? 'n/d'}${engineLabel ? ` (${engineLabel})` : ''}`,
      `Motores TTS visíveis: ${(diag?.engines ?? []).map((e) => `${e.label} [${e.packageName}]`).join('; ') || 'nenhum'}`,
      `Vozes el*: ${(diag?.voices ?? []).map((v) => `${v.voiceURI} (${v.lang}, ${v.localService ? 'local/offline' : v.notInstalled ? 'por instalar' : 'rede'})`).join('; ') || 'nenhuma'}`,
      `Último erro: ${snap.lastError ?? 'nenhum'}${snap.lastErrorAt ? ` @ ${snap.lastErrorAt}` : ''}`,
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    const report = buildReport();
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setMsgTone('warn');
      setMsg('Área de transferência bloqueada; selecione e copie o texto do relatório abaixo.');
    }
  };

  const msgClass = msgTone === 'ok'
    ? 'text-success dark:text-emerald-300'
    : msgTone === 'warn'
      ? 'text-amber-700 dark:text-gold-light'
      : 'text-danger dark:text-rose-300';

  return (
    <div className="space-y-3 pt-2 border-t border-line" data-testid="voice-diagnostics">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="block text-xs font-semibold text-muted">Pronúncia & voz (sem falhas silenciosas)</span>
        <Pill tone={st.tone}>{st.code}</Pill>
      </div>

      <SegmentedPronunciation
        value={settings.pronunciation}
        onChange={(v) => updateSetting('pronunciation', v)}
      />

      <div className="rounded-xl border border-line/80 bg-card-alt/35 p-3 space-y-1.5 text-xs leading-relaxed">
        <p className="font-semibold text-fg">
          {settings.pronunciation === 'erasmian'
            ? 'Voz eSpeak B1 offline · erasmiana experimental'
            : 'Koiné séc. I · Camada A offline + Camada B nativa el-GR quando pronta'}
        </p>
        <p className="text-muted">
          {settings.pronunciation === 'erasmian'
            ? 'Lê texto politónico sem internet com a voz de grego antigo do eSpeak e filtro B1. É experimental: θ, φ e χ não seguem as aspiradas ensinadas na app; a pronúncia ainda requer revisão. Se falhar, usa a voz anterior com aviso.'
            : 'Se o Android tiver voz el-GR local pronta, usa-a; caso falte pacote, seja apenas online ou o motor falhe, toca imediatamente a síntese Koiné da app e mostra aviso com ação.'}
        </p>
        {settings.pronunciation === 'erasmian' && (
          <p className="text-[11px] text-muted">
            eSpeak NG · GPL-3.0-or-later ·{' '}
            <a className="underline" href={`${import.meta.env.BASE_URL}third-party/espeak-ng-GPL-3.0.txt`} target="_blank" rel="noreferrer">Licença do motor</a>
          </p>
        )}
        <p className="text-[11px] text-muted">
          Estado da voz nativa: <strong className="text-fg">{st.label}</strong>
          {engineLabel ? ` · Motor: ${engineLabel}` : ''}
          {diag?.defaultEngine ? ` (${diag.defaultEngine})` : ''}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
        <SecondaryButton
          className="min-h-10 px-3 text-xs"
          disabled={busy}
          onClick={() => void runTest('Letras', 'ἦτα, εἰ')}
        >
          <Volume2 className="h-4 w-4" /> Letras η / ει
        </SecondaryButton>
        <SecondaryButton
          className="min-h-10 px-3 text-xs"
          disabled={busy}
          onClick={() => void runTest('Palavra', 'ἄγγελος')}
        >
          <Volume2 className="h-4 w-4" /> Palavra
        </SecondaryButton>
        <PrimaryButton
          className="min-h-10 px-3 text-xs col-span-2 sm:col-span-1"
          disabled={busy}
          onClick={() => void runTest('Jo 1:1a', 'Ἐν ἀρχῇ ἦν ὁ λόγος')}
        >
          <Volume2 className="h-4 w-4" /> Testar voz (Jo 1:1a)
        </PrimaryButton>
        <SecondaryButton
          className="min-h-10 px-3 text-xs col-span-2 sm:col-span-1"
          disabled={busy}
          onClick={() => void runTest('Comparação el-GR', 'Ἐν ἀρχῇ ἦν ὁ λόγος', { forceNative: true })}
        >
          <Languages className="h-4 w-4" /> Testar nativa el-GR
        </SecondaryButton>
      </div>

      {native && (
        <label className="flex items-start justify-between gap-3 py-1 cursor-pointer select-none">
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-fg">Comparar também com voz nativa el-GR</span>
            <span className="block text-[11px] text-muted mt-0.5">
              Desligado por defeito: o TTS Android lê grego moderno. Quando ligado e pronto offline, tenta el-GR e recorre à voz da app com aviso se falhar.
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={settings.preferNativeTts}
            onChange={(e) => updateSetting('preferNativeTts', e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-burgundy dark:accent-gold"
          />
        </label>
      )}

      <div className="flex flex-wrap gap-2">
        {native && (
          <SecondaryButton className="min-h-10 text-xs" disabled={installBusy} onClick={() => void handleInstall()}>
            <Download className="h-4 w-4" /> Instalar / configurar voz grega
          </SecondaryButton>
        )}
        <SecondaryButton className="min-h-10 text-xs" disabled={installBusy} onClick={() => void handleRecheck()}>
          <RefreshCw className="h-4 w-4" /> Reverificar agora
        </SecondaryButton>
        <SecondaryButton className="min-h-10 text-xs" onClick={() => void handleCopy()}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Diagnóstico copiado' : 'Copiar diagnóstico'}
        </SecondaryButton>
      </div>

      {native && diag && (
        <div className="rounded-xl border border-line/70 bg-card-alt/25 p-3 space-y-1.5 text-[11px]">
          <p className="font-semibold text-fg">Vozes gregas (el*) detetadas</p>
          {(diag.voices ?? []).length === 0 ? (
            <p className="text-muted">Nenhuma voz el* exposta pelo motor predefinido.</p>
          ) : (
            <ul className="space-y-1">
              {diag.voices.map((v) => (
                <li key={v.voiceURI} className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-mono text-[10px] break-all text-fg/90">{v.voiceURI} <span className="text-muted">({v.lang})</span></span>
                  <Pill tone={v.localService ? 'success' : v.notInstalled ? 'danger' : 'gold'}>
                    {v.localService ? 'local · offline' : v.notInstalled ? 'por instalar' : 'rede'}
                  </Pill>
                </li>
              ))}
            </ul>
          )}
          {(diag.engines ?? []).length > 0 && (
            <p className="text-muted pt-1">
              Motores visíveis: {diag.engines.map((e) => e.label).join(' · ')}
            </p>
          )}
        </div>
      )}

      {msg && <p role="status" className={`text-xs font-semibold leading-relaxed ${msgClass}`}>{msg}</p>}

      <VoiceComparisonPilot />

      <div className="space-y-1">
        <span className="block text-[11px] font-semibold text-muted">Último erro de voz (selecionável / copiável)</span>
        <pre className="max-h-32 overflow-auto whitespace-pre-wrap break-all rounded-xl border border-line/80 bg-card-alt/40 p-2.5 text-[10px] font-mono text-muted select-text">
          {snap.lastError
            ? `${snap.lastError}${snap.lastErrorAt ? `\n${snap.lastErrorAt}` : ''}`
            : 'Sem erros registados nesta sessão.'}
        </pre>
      </div>
    </div>
  );
}

function SegmentedPronunciation({
  value,
  onChange,
}: {
  value: 'erasmian' | 'koine';
  onChange: (v: 'erasmian' | 'koine') => void;
}) {
  const options: Array<{ value: 'erasmian' | 'koine'; label: string }> = [
    { value: 'erasmian', label: 'Erasmiana académica' },
    { value: 'koine', label: 'Koiné Reconstruída (séc. I)' },
  ];
  return (
    <div role="group" aria-label="Sistema de pronúncia" className="inline-flex flex-wrap rounded-xl border border-line p-1 bg-card-alt/30 gap-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-10 rounded-lg px-3 text-xs font-semibold ${
            value === o.value ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy shadow-sm' : 'text-muted hover:text-fg'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
