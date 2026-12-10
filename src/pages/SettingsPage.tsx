import { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  Download,
  FileJson,
  Info,
  Merge,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  Upload,
} from 'lucide-react';
import { Card, PageHeader, Pill, PrimaryButton, SecondaryButton } from '../components/ui/primitives';
import { useSettings, type AppSettings } from '../contexts/SettingsContext';
import { toLocalDateKey } from '../db/koineDb';
import { getNativeCorpusMeta, type NativeCorpusMeta } from '../db/nativeCorpusRepository';
import { useProgress } from '../hooks/useProgress';
import { APP_VERSION_LABEL, CURRENT_PHASE } from '../lib/appVersion';
import { parseAndValidateBackup, serializeBackup, summarizeBackup, type BackupImportMode, type BackupPayloadV2 } from '../lib/backup';
import { pickJsonFile, saveJsonFile } from '../native/backupIO';
import { isNativeApp } from '../native/platform';
import { cancelDailyReminder, scheduleDailyReminder } from '../native/reminders';
import { cancelWordNotifications, scheduleWordNotifications } from '../native/wordNotifications';
import { checkForAppUpdates, openReleasePage, type UpdateCheckResult } from '../native/updates';
import { VoiceDiagnosticsPanel } from '../components/voice/VoiceDiagnosticsPanel';

function ToggleRow({
  label,
  description,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="min-h-14 flex items-center justify-between gap-4 py-2.5 cursor-pointer select-none">
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-fg">{label}</span>
        {description && <span className="block text-xs text-muted mt-0.5">{description}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        disabled={disabled}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 shrink-0 accent-burgundy dark:accent-gold"
      />
    </label>
  );
}

function SegmentedControl<K extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: K;
  options: Array<{ value: K; label: string }>;
  onChange: (v: K) => void;
  ariaLabel: string;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="inline-flex flex-wrap rounded-xl border border-line p-1 bg-card-alt/30 gap-1">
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

export default function SettingsPage() {
  const { settings, updateSetting, exportSettingsRecord, importSettingsRecord } = useSettings();
  const { repo, snapshot } = useProgress();

  const [backupMsg, setBackupMsg] = useState<string>('');
  const [backupError, setBackupError] = useState<string>('');
  const [pendingImport, setPendingImport] = useState<{ fileName: string; payload: BackupPayloadV2 } | null>(null);
  const [lastSafety, setLastSafety] = useState<BackupPayloadV2 | null>(null);
  const [reminderMsg, setReminderMsg] = useState<string>('');
  const [wordReminderMsg, setWordReminderMsg] = useState('');
  const [wordReminderBusy, setWordReminderBusy] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateCheckResult | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [corpusMeta, setCorpusMeta] = useState<NativeCorpusMeta | null>(null);

  useEffect(() => {
    if (!isNativeApp()) return;
    let active = true;
    void getNativeCorpusMeta().then((m) => {
      if (active) setCorpusMeta(m);
    });
    return () => {
      active = false;
    };
  }, []);

  const set = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => updateSetting(key, value);

  const downloadPayload = async (payload: BackupPayloadV2, label: string) => {
    const stamp = `${toLocalDateKey()}-${label}`;
    const res = await saveJsonFile(`epignosis-koine-backup-${stamp}.json`, serializeBackup(payload));
    return res.location ? `Guardado em ${res.location}.` : 'Backup exportado.';
  };

  const handleExport = async () => {
    setBackupError('');
    try {
      const payload = await repo.exportBackup(exportSettingsRecord());
      setBackupMsg(await downloadPayload(payload, 'completo'));
    } catch (e) {
      setBackupError(e instanceof Error ? e.message : 'Falha ao exportar backup.');
    }
  };

  const handlePickImport = async () => {
    setBackupError('');
    setBackupMsg('');
    try {
      const picked = await pickJsonFile();
      if (!picked) return;
      const payload = parseAndValidateBackup(picked.text);
      setPendingImport({ fileName: picked.name, payload });
    } catch (e) {
      setBackupError(e instanceof Error ? e.message : 'Ficheiro de backup inválido.');
    }
  };

  const applyImport = async (mode: BackupImportMode) => {
    if (!pendingImport) return;
    setBackupError('');
    try {
      const { safetySnapshot } = await repo.importBackup(pendingImport.payload, mode);
      setLastSafety(safetySnapshot);
      if (pendingImport.payload.data.settings) importSettingsRecord(pendingImport.payload.data.settings);
      setBackupMsg(
        mode === 'merge'
          ? 'Fusão concluída! Manteve-se o maior progresso entre o dispositivo e o ficheiro. Criámos também um snapshot de segurança do estado anterior.'
          : 'Substituição concluída! O estado anterior foi preservado num snapshot de segurança que pode descarregar abaixo.',
      );
      setPendingImport(null);
    } catch (e) {
      setBackupError(e instanceof Error ? e.message : 'Falha ao importar backup.');
    }
  };

  const handleWordReminder = async (enabled: boolean, time = settings.wordReminderTime) => {
    setWordReminderBusy(true);
    try {
      if (!enabled) {
        await cancelWordNotifications();
        set('wordReminderEnabled', false);
        setWordReminderMsg('Notificações da palavra do dia desativadas.');
      } else {
        const result = await scheduleWordNotifications(time, true);
        setWordReminderMsg(result.message);
        if (result.ok) {
          set('wordReminderTime', time);
          set('wordReminderEnabled', true);
        } else if (settings.wordReminderEnabled) {
          await cancelWordNotifications();
          set('wordReminderEnabled', false);
        }
      }
    } catch {
      setWordReminderMsg('Não foi possível alterar as notificações. Tente novamente.');
    } finally { setWordReminderBusy(false); }
  };

  const handleReminderChange = async (enabled: boolean, time = settings.dailyReminderTime) => {
    set('dailyReminderEnabled', enabled);
    if (!enabled) {
      await cancelDailyReminder();
      setReminderMsg('Lembretes diários desativados.');
      return;
    }
    const res = await scheduleDailyReminder(time);
    setReminderMsg(res.message);
    if (!res.ok) set('dailyReminderEnabled', false);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <PageHeader
        eyebrow="Preferências · Armazenamento Local"
        title="Definições & Backup"
        subtitle="As preferências são guardadas localmente (SharedPreferences no Android / localStorage na Web)."
        backTo="/perfil"
        right={<Pill tone="gold">v{typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '1.0.0'}</Pill>}
      />

      {/* Identidade & Aspeto */}
      <Card className="p-5 space-y-4">
        <h2 className="font-display text-xl font-bold text-fg">Aspeto & Identidade</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-muted">Como quer ser chamado</span>
            <input
              type="text"
              value={settings.displayName}
              maxLength={32}
              onChange={(e) => set('displayName', e.target.value)}
              className="w-full min-h-11 rounded-xl border border-line bg-parchment-card dark:bg-navy px-3.5 text-sm text-fg"
            />
          </label>
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-muted">Tema</span>
            <SegmentedControl
              ariaLabel="Tema da aplicação"
              value={settings.theme}
              onChange={(v) => set('theme', v)}
              options={[
                { value: 'light', label: 'Pergaminho (Claro)' },
                { value: 'dark', label: 'Códice Noturno' },
                { value: 'system', label: 'Sistema' },
              ]}
            />
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted pt-1">
          <Sun className="h-4 w-4" /> / <Moon className="h-4 w-4" />
          <span>Contraste AA validado em ambos os temas; alvos de toque ≥ 44×44 px.</span>
        </div>
      </Card>

      {/* Língua Grega */}
      <Card className="p-5 space-y-4">
        <h2 className="font-display text-xl font-bold text-fg">Grego Koiné & Pronúncia</h2>

        <div className="space-y-2">
          <span className="block text-xs font-semibold text-muted">Rigor ortográfico nas respostas escritas</span>
          <SegmentedControl
            ariaLabel="Modo ortográfico"
            value={settings.orthographyMode}
            onChange={(v) => set('orthographyMode', v)}
            options={[
              { value: 'polytonic', label: 'Politónico estrito (recomendado)' },
              { value: 'base', label: 'Apenas letras base (sem acentos)' },
            ]}
          />
          <p className="text-xs text-muted">
            No modo estrito são exigidos espíritos (᾿/῾), acentos (´/`/῀) e iota subscrito (¸), com normalização Unicode NFC e sigma final ς automático.
          </p>
        </div>

        <div className="space-y-2 pt-2 border-t border-line">
          <span className="block text-xs font-semibold text-muted">Tamanho do texto grego (Bancada & Lições)</span>
          <SegmentedControl
            ariaLabel="Escala tipográfica do leitor"
            value={settings.readerFontScale}
            onChange={(v) => set('readerFontScale', v)}
            options={[
              { value: 'compact', label: 'Compacto' },
              { value: 'normal', label: 'Normal' },
              { value: 'large', label: 'Grande' },
              { value: 'xlarge', label: 'Extra' },
            ]}
          />
          <p className="reader-scale text-muted text-xs" data-scale={settings.readerFontScale}>
            Pré-visualização: <span lang="grc" className="font-greek reader-flow-greek text-fg">Ἐν ἀρχῇ ἦν ὁ λόγος</span>
          </p>
        </div>

        <VoiceDiagnosticsPanel />
      </Card>

      {/* Feedback & Foco */}
      <Card className="p-5 space-y-1 divide-y divide-line">
        <h2 className="font-display text-xl font-bold text-fg pb-2">Feedback & Foco</h2>
        <ToggleRow
          label="Efeitos sonoros nos jogos"
          description="Acertos, erros suaves e conclusão de lições (sem autoplay)."
          checked={settings.soundFx}
          onChange={(v) => set('soundFx', v)}
        />
        <ToggleRow
          label="Vibração háptica"
          description="Toque leve nas teclas gregas e feedback de acerto/erro no Android."
          checked={settings.haptics}
          onChange={(v) => set('haptics', v)}
        />
        <ToggleRow
          label="Reduzir animações"
          description="Desativa transições e movimento decorativo."
          checked={settings.reduceMotion}
          onChange={(v) => set('reduceMotion', v)}
        />
        <ToggleRow
          label="Manter ecrã aceso em lições e revisões"
          description="Apenas enquanto a app está aberta em primeiro plano (Android)."
          checked={settings.keepAwakeInLab}
          onChange={(v) => set('keepAwakeInLab', v)}
        />
      </Card>

      {/* Lembretes */}
      <Card className="p-5 space-y-3">
        <h2 className="font-display text-xl font-bold text-fg inline-flex items-center gap-2">
          <Bell className="h-5 w-5 text-burgundy dark:text-gold" /> Lembrete Diário
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ToggleRow
            label="Notificação diária de estudo"
            description={isNativeApp() ? 'Verifica permissão de alarme exato no Android 12+.' : 'Disponível na app Android instalada.'}
            checked={settings.dailyReminderEnabled}
            onChange={(v) => void handleReminderChange(v)}
          />
          <input
            type="time"
            value={settings.dailyReminderTime}
            onChange={(e) => {
              const t = e.target.value;
              set('dailyReminderTime', t);
              if (settings.dailyReminderEnabled) void handleReminderChange(true, t);
            }}
            aria-label="Hora do lembrete diário"
            className="min-h-11 rounded-xl border border-line bg-parchment-card dark:bg-navy px-3 text-sm text-fg"
          />
        </div>
        {reminderMsg && <p className="text-xs text-muted">{reminderMsg}</p>}
      </Card>

      <Card className="p-5 space-y-3">
        <h2 className="font-display text-xl font-bold text-fg inline-flex items-center gap-2"><Bell className="h-5 w-5 text-burgundy dark:text-gold" /> Palavra grega do dia</h2>
        <ToggleRow label="Receber a palavra grega do dia" description="Notificação local Android, independente do lembrete de estudo. A hora é aproximada." checked={settings.wordReminderEnabled} disabled={wordReminderBusy} onChange={(v) => void handleWordReminder(v)} />
        <label className="block text-sm font-semibold" htmlFor="word-reminder-time">Hora da palavra do dia</label>
        <input id="word-reminder-time" type="time" disabled={wordReminderBusy} value={settings.wordReminderTime} onChange={(e) => {
          const time = e.target.value;
          if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return;
          if (settings.wordReminderEnabled) void handleWordReminder(true, time);
          else set('wordReminderTime', time);
        }} className="min-h-11 rounded-xl border border-line bg-parchment-card dark:bg-navy px-3 text-sm text-fg" />
        <p className="text-xs text-muted">A app prepara até 60 dias de palavras e renova ao abrir. Se não a abrir durante esse período, as notificações param até voltar a abri-la. Reinícios, poupança de bateria, fuso horário e permissões do Android podem afetar a entrega.</p>
        {wordReminderMsg && <p role="status" className="text-xs text-muted">{wordReminderMsg}</p>}
      </Card>

      {/* Backup versionado */}
      <Card className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-fg inline-flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-burgundy dark:text-gold" /> Backup Local Versionado (v2)
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Inclui Revisão Rápida, Academia (lições, competências e rascunhos de workbook), Caderno da Bancada, perfil do Reader, SM-2, traduções, recordes, XP e definições. Importa também ficheiros v1 anteriores sem perda.
            </p>
          </div>
          <FileJson className="h-6 w-6 text-muted shrink-0" />
        </div>

        <div className="flex flex-wrap gap-2">
          <PrimaryButton onClick={() => void handleExport()} disabled={!snapshot.ready}>
            <Download className="h-4 w-4" /> Exportar backup (.json)
          </PrimaryButton>
          <SecondaryButton onClick={() => void handlePickImport()}>
            <Upload className="h-4 w-4" /> Importar ficheiro…
          </SecondaryButton>
        </div>

        {backupError && <p className="text-sm font-semibold text-danger">{backupError}</p>}
        {backupMsg && <p className="text-sm font-semibold text-success dark:text-emerald-300 inline-flex items-start gap-1.5"><Check className="h-4 w-4 mt-0.5 shrink-0" />{backupMsg}</p>}

        {pendingImport && (
          <div className="rounded-2xl border border-gold/50 bg-gold/10 p-4 space-y-3">
            {(() => {
              const s = summarizeBackup(pendingImport.payload);
              return (
                <div className="text-sm text-fg space-y-1">
                  <p className="font-bold">Ficheiro: {pendingImport.fileName}</p>
                  <p className="text-xs text-muted">
                    Formato v{s.sourceVersion}{s.sourceVersion === 1 ? ' (convertido para v2 na importação)' : ''} · exportado em {new Date(s.exportedAt).toLocaleString('pt-PT')}
                  </p>
                  <p className="text-xs text-muted">
                    {s.lessons} lições Revisão Rápida · {s.academyLessons} lição(ões) Academia · {s.competenciesMastered} competências ≥80% ·{' '}
                    {s.notes} notas no Caderno · {s.srsCards} cartões SM-2 · {s.translations} traduções · {s.xpTotal} XP
                  </p>
                </div>
              );
            })()}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <PrimaryButton onClick={() => void applyImport('merge')}>
                <Merge className="h-4 w-4" /> Fundir (Merge) — recomendado
              </PrimaryButton>
              <SecondaryButton onClick={() => void applyImport('replace')} className="border-danger/40 text-danger dark:text-red-300">
                Substituir tudo (Replace)
              </SecondaryButton>
            </div>
            <p className="text-[11px] text-muted">
              <strong>Merge:</strong> preserva a melhor nota de cada lição, o cartão SM-2 mais avançado e soma históricos sem perder o que já tem.{' '}
              <strong>Replace:</strong> substitui os dados locais pelo ficheiro. Ambos geram primeiro um snapshot de segurança do estado atual.
            </p>
            <button type="button" onClick={() => setPendingImport(null)} className="text-xs font-semibold text-muted underline min-h-9">
              Cancelar importação
            </button>
          </div>
        )}

        {lastSafety && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-card-alt/30 px-4 py-2.5">
            <span className="text-xs text-fg">Snapshot de segurança (estado antes da última importação) pronto.</span>
            <SecondaryButton
              className="min-h-10 text-xs"
              onClick={() =>
                void downloadPayload(lastSafety, 'pre-importacao').then((m) => setBackupMsg(m))
              }
            >
              <Download className="h-3.5 w-3.5" /> Descarregar snapshot
            </SecondaryButton>
          </div>
        )}
      </Card>

      {/* Sobre & Atualizações */}
      <Card className="p-5 space-y-3">
        <h2 className="font-display text-xl font-bold text-fg inline-flex items-center gap-2">
          <Info className="h-5 w-5 text-burgundy dark:text-gold" /> Sobre & Atualizações
        </h2>
        <p className="text-xs text-muted leading-relaxed">
          <strong>Epignósis Koiné {APP_VERSION_LABEL}</strong> · <code>ao.martinhossmadureira.epignosiskoine</code>.
          Texto grego SBLGNT (© SBL & Logos Bible Software, licença royalty-free com atribuição), análises MorphGNT (CC BY-SA 3.0),
          reconciliação TAGNT Tyndale House / STEPBible (CC BY 4.0), Strong/Dodson e Almeida em domínio público.
          Não inclui NA28/UBS5 nem Rahlfs-Hanhart. Licenças completas em <code>NOTICE.md</code>.
        </p>
        <div className="rounded-xl border border-gold/35 bg-gold/[0.08] px-4 py-3 space-y-1.5">
          <p className="text-xs font-bold text-burgundy dark:text-gold">
            Novo na fase {CURRENT_PHASE.version} · {CURRENT_PHASE.codename}
          </p>
          <ul className="text-xs text-fg/85 space-y-1 list-disc pl-4">
            {CURRENT_PHASE.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
        {corpusMeta?.available && (
          <div className="rounded-xl border border-line bg-card-alt/25 px-4 py-2.5 text-xs text-fg/90">
            <strong>Corpus SQLite imutável (read-only FTS5):</strong> schema v{corpusMeta.version ?? '—'} ·{' '}
            {corpusMeta.lexiconCount ?? 0} lemas · {corpusMeta.verseCount ?? 0} versículos ·{' '}
            {corpusMeta.tokenCount ?? 0} tokens morfológicos. O seu progresso mutável permanece isolado no IndexedDB.
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <SecondaryButton
            className="min-h-10 text-xs"
            disabled={checkingUpdate}
            onClick={() => {
              setCheckingUpdate(true);
              void checkForAppUpdates()
                .then(setUpdateInfo)
                .finally(() => setCheckingUpdate(false));
            }}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} /> Procurar atualizações
          </SecondaryButton>
          {updateInfo?.updateAvailable && (
            <PrimaryButton className="min-h-10 text-xs" onClick={() => void openReleasePage(updateInfo.releaseUrl)}>
              Abrir release v{updateInfo.latestVersion}
            </PrimaryButton>
          )}
        </div>
        {updateInfo && <p className="text-xs text-muted">{updateInfo.message}</p>}
      </Card>
    </div>
  );
}
