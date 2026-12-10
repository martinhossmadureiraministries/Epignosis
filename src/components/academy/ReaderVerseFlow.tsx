import { useMemo, useState } from 'react';
import { Ear, Gauge, Languages, Volume2 } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import { analyzeGreekWord } from '../../lib/greekG2P';
import type { ReaderGlossContext } from '../../lib/academy/reader';
import { shouldAutoGloss, tokenGlossReason } from '../../lib/academy/reader';
import type { PronunciationSystem } from '../../lib/greekPhonetics';
import type { MorphToken, NtVerse } from '../../lib/morphGntParser';
import { ttsAdapter } from '../../native/tts';
import { WordStudyPanel } from '../study/WordStudyPanel';
import { Pill } from '../ui/primitives';

export function SpeakGreekButton({
  text,
  rate = 0.95,
  label = 'Ouvir',
  system,
  className = '',
}: {
  text: string;
  rate?: number;
  label?: string;
  system?: PronunciationSystem;
  className?: string;
}) {
  const { settings } = useSettings();
  return (
    <button
      type="button"
      onClick={() => void ttsAdapter.speak({ text, lang: 'el-GR', rate, system: system ?? settings.pronunciation })}
      className={`min-h-9 inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 text-xs font-semibold text-fg hover:border-burgundy/40 dark:hover:border-gold/50 ${className}`}
      aria-label={`${label}: ${text}`}
    >
      <Volume2 className="h-3.5 w-3.5 text-burgundy dark:text-gold" /> {label}
    </button>
  );
}

/** Mostra sílabas + IPA gerados pelo G2P da app no sistema escolhido (revelação sob procura). */
export function PhoneticPeek({ text, defaultOpen = false }: { text: string; defaultOpen?: boolean }) {
  const { settings } = useSettings();
  const [open, setOpen] = useState(defaultOpen);
  const analyses = useMemo(
    () => (open ? text.split(/\s+/).filter(Boolean).map((w) => analyzeGreekWord(w, settings.pronunciation)) : []),
    [open, text, settings.pronunciation],
  );
  return (
    <div className="space-y-1.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="min-h-8 inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted hover:text-fg"
      >
        <Languages className="h-3.5 w-3.5" /> {open ? 'Ocultar sílabas & IPA' : 'Conferir sílabas & IPA'}
      </button>
      {open && (
        <div className="flex flex-wrap gap-2">
          {analyses.map((a, i) => (
            <div key={`${a.word}-${i}`} className="rounded-lg border border-line/70 bg-card-alt/40 px-2.5 py-1.5">
              <span className="font-greek text-sm text-fg">{a.syllables.join(' · ')}</span>
              <span className="block font-mono text-[11px] text-muted">/{a.ipa}/</span>
            </div>
          ))}
          <span className="self-center text-[10px] text-muted">{settings.pronunciation === 'erasmian' ? 'Erasmiana académica' : 'Koiné séc. I'}</span>
        </div>
      )}
    </div>
  );
}

export type ReaderDisplayMode = 'reader_auto' | 'all_glosses' | 'pure';

interface ReaderVerseFlowProps {
  verse: NtVerse;
  ctx: ReaderGlossContext;
  mode?: ReaderDisplayMode;
  fontScaleClass?: string;
  onSelectToken?: (token: MorphToken, verse: NtVerse) => void;
  unassisted?: boolean;
}

/**
 * Fluxo de leitura com Reader's Edition seletiva: glosa apenas < limiar de etapa OU lema ainda não
 * dominado no SM-2; toque abre inspeção morfológica completa (WordStudyPanel).
 */
export function ReaderVerseFlow({
  verse,
  ctx,
  mode = 'reader_auto',
  onSelectToken,
  unassisted = false,
}: ReaderVerseFlowProps) {
  const { settings } = useSettings();
  const [localSelected, setLocalSelected] = useState<{ idx: number; token: MorphToken } | null>(null);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-burgundy dark:text-gold">{verse.refLabel}</span>
        <div className="flex items-center gap-1.5">
          <SpeakGreekButton text={verse.greekText} label="Ouvir versículo" />
          <SpeakGreekButton text={verse.greekText} rate={0.72} label="Lento" />
        </div>
      </div>

      {unassisted ? (
        <p data-testid="unassisted-greek" data-scale={settings.readerFontScale} lang="grc" className="reader-scale font-greek reader-flow-greek leading-relaxed text-fg">{verse.greekText}</p>
      ) : <div data-scale={settings.readerFontScale} className={`reader-scale flex flex-wrap items-end gap-x-3 gap-y-2.5 ${mode === 'pure' ? 'leading-relaxed' : ''}`}>
        {verse.tokens.map((t, idx) => {
          const showGloss = mode === 'all_glosses' || (mode === 'reader_auto' && shouldAutoGloss(t, ctx));
          const reason = mode === 'reader_auto' ? tokenGlossReason(t, ctx) : null;
          const selected = localSelected?.idx === idx;
          return (
            <button
              key={`${verse.id}-${idx}`}
              data-testid="reader-greek-token"
              type="button"
              onClick={() => {
                if (onSelectToken) onSelectToken(t, verse);
                setLocalSelected(selected ? null : { idx, token: t });
              }}
              className={`inline-flex flex-col items-start rounded-lg px-1 py-0.5 text-left transition-colors ${
                selected ? 'bg-gold/20 ring-1 ring-gold/50' : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
              }`}
              aria-label={`${t.surface} — ${t.parsingLabel || t.morphCode}`}
            >
              <span lang="grc" className="font-greek reader-flow-greek text-fg">
                {t.surface}
              </span>
              {showGloss && (
                <span className={`text-[10px] leading-tight max-w-32 ${reason === 'below_threshold' ? 'text-burgundy dark:text-gold font-semibold' : 'text-muted'}`}>
                  {t.glossPt || '—'}
                </span>
              )}
            </button>
          );
        })}
      </div>}

      {!unassisted && mode === 'reader_auto' && (
        <p className="text-[10px] text-muted flex items-center gap-1.5">
          <Gauge className="h-3 w-3" />
          Glossas automáticas: <strong>&lt;{ctx.thresholdFreq}× no NT</strong> (destaque) ou ainda não dominado no SM-2.
        </p>
      )}

      {!unassisted && localSelected && !onSelectToken && (
        <div className="pt-1">
          <div className="flex items-center gap-2 mb-2">
            <Pill tone="gold"><Ear className="h-3 w-3" /> Inspeção da forma</Pill>
          </div>
          <WordStudyPanel
            token={localSelected.token}
            refLabel={verse.refLabel}
            compact
            onClose={() => setLocalSelected(null)}
          />
        </div>
      )}
    </div>
  );
}
