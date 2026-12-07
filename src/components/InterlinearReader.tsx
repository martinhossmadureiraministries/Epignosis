import { ChevronDown, Sparkles, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { transliterateGreek } from '../lib/greekPhonetics';
import type { MorphToken, NtVerse } from '../lib/morphGntParser';
import {
  HIGHLIGHT_LEGEND,
  HIGHLIGHT_FILTER_OPTIONS,
  alignVerseFlow,
  cleanSurface,
  getHighlightClass,
  shortGloss,
  type HighlightFilter,
} from '../lib/studyText';
import { hapticsAdapter } from '../native/haptics';
import { ttsAdapter } from '../native/tts';
import { GreekRichText } from './GreekRichText';
import { WordStudyPanel } from './study/WordStudyPanel';
import { SegmentedControl } from './ui/primitives';

export type ReaderMode = 'flow' | 'gloss' | 'raw';

interface InterlinearReaderProps {
  verse: NtVerse;
  defaultShowGloss?: boolean;
  defaultShowTranslit?: boolean;
  compact?: boolean;
  /** Modo inicial: 'gloss' mantém compatibilidade; 'flow' é leitura contínua com pontuação crítica. */
  defaultMode?: ReaderMode;
  /** Modo controlado pela Bancada (evita barras duplicadas em leitura de capítulo). */
  mode?: ReaderMode;
  onModeChange?: (mode: ReaderMode) => void;
  highlight?: HighlightFilter;
  onHighlightChange?: (filter: HighlightFilter) => void;
  showTranslit?: boolean;
  onTranslitChange?: (v: boolean) => void;
  /** Esconde cabeçalho de ferramentas (quando controlado externamente pela Bancada). */
  hideToolbar?: boolean;
  /** Não renderiza painel de palavra dentro do cartão (ex.: painel lateral/sticky externo). */
  externalInspector?: boolean;
  selectedIdx?: number | null;
  onSelectToken?: (idx: number | null, token: MorphToken, verse: NtVerse) => void;
  showReferenceDetails?: boolean;
  /** Sem moldura/padding próprios quando embutido numa linha de capítulo contínuo. */
  bare?: boolean;
}

export function InterlinearReader({
  verse,
  defaultShowGloss = true,
  defaultShowTranslit = false,
  compact = false,
  defaultMode,
  mode: controlledMode,
  onModeChange,
  highlight: controlledHighlight,
  onHighlightChange,
  showTranslit: controlledTranslit,
  onTranslitChange,
  hideToolbar = false,
  externalInspector = false,
  selectedIdx: controlledSelectedIdx,
  onSelectToken,
  showReferenceDetails = true,
  bare = false,
}: InterlinearReaderProps) {
  const { settings } = useSettings();
  const [internalMode, setInternalMode] = useState<ReaderMode>(
    defaultMode ?? (defaultShowGloss ? 'gloss' : 'raw'),
  );
  const [internalTranslit, setInternalTranslit] = useState(defaultShowTranslit);
  const [internalHighlight, setInternalHighlight] = useState<HighlightFilter>('none');
  const [internalSelectedIdx, setInternalSelectedIdx] = useState<number | null>(null);

  const mode = controlledMode ?? internalMode;
  const showTranslit = controlledTranslit ?? internalTranslit;
  const highlight = controlledHighlight ?? internalHighlight;
  const selectedIdx = onSelectToken ? controlledSelectedIdx ?? null : internalSelectedIdx;

  const setMode = (m: ReaderMode) => {
    if (!controlledMode) setInternalMode(m);
    onModeChange?.(m);
  };
  const setTranslit = (v: boolean) => {
    if (controlledTranslit === undefined) setInternalTranslit(v);
    onTranslitChange?.(v);
  };
  const setHighlight = (h: HighlightFilter) => {
    if (controlledHighlight === undefined) setInternalHighlight(h);
    onHighlightChange?.(h);
  };

  const flow = useMemo(() => alignVerseFlow(verse.greekText, verse.tokens.length), [verse.greekText, verse.tokens.length]);
  const selectedToken: MorphToken | undefined =
    selectedIdx !== null ? verse.tokens[selectedIdx] : undefined;

  const handleSelect = (idx: number, speak: boolean) => {
    const token = verse.tokens[idx];
    if (!token) return;
    void hapticsAdapter.selection();
    if (onSelectToken) {
      onSelectToken(selectedIdx === idx ? null : idx, token, verse);
    } else {
      setInternalSelectedIdx((prev) => (prev === idx ? null : idx));
    }
    if (speak) {
      const { word } = cleanSurface(token.surface);
      void ttsAdapter.speak({ text: word, lang: 'el-GR', fallbackSystem: settings.pronunciation });
    }
  };

  const tokenClasses = (token: MorphToken, active: boolean): string => {
    const hl = active ? null : getHighlightClass(token.pos, token.morphCode, highlight);
    return hl ?? '';
  };

  return (
    <article className={bare ? '' : 'rounded-2xl border border-line bg-card shadow-card overflow-hidden'}>
      {!hideToolbar && (
        <header className="px-3.5 sm:px-4 py-2.5 border-b border-line bg-card-alt/25 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-2 min-w-0">
              <h3 className="font-display text-xl font-bold text-fg">{verse.refLabel}</h3>
              <span className="font-mono text-[10px] text-muted">{verse.id}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <SegmentedControl<ReaderMode>
                ariaLabel="Modo de leitura"
                size="sm"
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'flow', label: 'Leitura' },
                  { value: 'gloss', label: 'Interlinear' },
                  { value: 'raw', label: 'Grego' },
                ]}
              />
              <button
                type="button"
                onClick={() => void ttsAdapter.speak({ text: verse.greekText, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
                aria-label={`Ouvir ${verse.refLabel} completo`}
                title="Ouvir versículo"
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-line bg-card text-burgundy dark:text-gold hover:border-line-strong"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <HighlightSelect value={highlight} onChange={setHighlight} />
            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted cursor-pointer select-none min-h-8">
              <input
                type="checkbox"
                checked={showTranslit}
                onChange={(e) => setTranslit(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#4A0D18] dark:accent-[#D4A548]"
              />
              Transliteração
            </label>
          </div>
        </header>
      )}

      <div className={`reader-scale ${bare ? '' : compact ? 'p-3.5' : 'p-4 sm:p-6'}`} data-scale={settings.readerFontScale}>
        {mode === 'gloss' ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(5.9rem,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(7.2rem,1fr))] gap-1.5 items-end">
            {verse.tokens.map((token, idx) => {
              const active = selectedIdx === idx;
              const { word, trailing } = cleanSurface(token.surface);
              const translit = transliterateGreek(word, settings.pronunciation);
              const hl = tokenClasses(token, active);
              return (
                <button
                  key={`${verse.id}-${idx}`}
                  type="button"
                  aria-expanded={active}
                  onClick={() => handleSelect(idx, true)}
                  className={`min-h-12 rounded-xl px-2 py-2 text-center border transition-[background-color,border-color] ${
                    active
                      ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy shadow-sm'
                      : 'border-line/45 bg-elevated/50 hover:border-burgundy/40 dark:hover:border-gold/45 text-fg'
                  }`}
                >
                  <span lang="grc" className={`block font-greek reader-token-greek font-semibold leading-snug ${hl}`}>
                    {word}
                    {trailing && <span className="text-muted/70">{trailing}</span>}
                  </span>
                  {showTranslit && (
                    <span
                      className={`block font-mono text-[9.5px] mt-1 truncate ${
                        active ? 'opacity-85' : 'text-burgundy/80 dark:text-gold/85'
                      }`}
                      title={translit}
                    >
                      {translit}
                    </span>
                  )}
                  <span
                    className={`block reader-gloss leading-tight mt-1 truncate ${
                      active ? 'opacity-90' : 'text-muted'
                    }`}
                    title={token.glossPt}
                  >
                    {shortGloss(token.glossPt)}
                  </span>
                </button>
              );
            })}
          </div>
        ) : flow ? (
          <p lang="grc" className="font-greek reader-flow-greek text-fg tracking-[0.005em]">
            {flow.map((seg, i) => {
              if (seg.kind === 'text') return <span key={`t-${i}`}>{seg.text}</span>;
              const idx = seg.tokenIdx!;
              const token = verse.tokens[idx]!;
              const active = selectedIdx === idx;
              const hl = tokenClasses(token, active);
              return (
                <button
                  key={`w-${idx}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelect(idx, true)}
                  className={`inline font-greek reader-flow-greek text-left align-baseline rounded-md px-0.5 -mx-0.5 py-0.5 transition-colors ${
                    active
                      ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy'
                      : `hover:bg-gold/15 text-fg ${hl}`
                  }`}
                >
                  {seg.text}
                </button>
              );
            })}
          </p>
        ) : (
          <p lang="grc" className="font-greek reader-flow-greek text-fg tracking-[0.005em]">
            {verse.greekText}
          </p>
        )}

        {mode !== 'gloss' && showTranslit && (
          <p className="font-mono text-[11px] text-muted leading-relaxed mt-3 pt-3 border-t border-dashed border-line">
            {transliterateGreek(verse.greekText, settings.pronunciation)}
          </p>
        )}

        {highlight !== 'none' && !bare && <HighlightLegend highlight={highlight} />}
      </div>

      {!externalInspector && selectedToken && (
        <div className="px-3 sm:px-4 pb-4">
          <WordStudyPanel
            token={selectedToken}
            refLabel={verse.refLabel}
            onClose={() => (onSelectToken ? onSelectToken(null, selectedToken, verse) : setInternalSelectedIdx(null))}
            compact={compact}
          />
        </div>
      )}

      {showReferenceDetails && (verse.literalPt || verse.almeidaPt || verse.notesPt || mode !== 'gloss') && (
        <div className="border-t border-line divide-y divide-line">
          <details className="group">
            <summary className="min-h-11 cursor-pointer list-none flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-burgundy dark:text-gold hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
              <span>{verse.literalPt ? 'Tradução interlinear literal (PT)' : 'Glossa palavra a palavra (PT)'}</span>
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-4 pb-3.5 text-sm text-fg/90 leading-relaxed">
              <p>
                {verse.literalPt ? (
                  <GreekRichText text={verse.literalPt} />
                ) : (
                  verse.tokens.map((t) => shortGloss(t.glossPt)).join(' · ')
                )}
              </p>
              {!verse.literalPt && (
                <p className="text-[11px] text-muted mt-2">
                  Versículo sem tradução editorial própria: confronte a ordem grega com as glossas curtas e o inspetor morfológico.
                </p>
              )}
            </div>
          </details>
          {verse.almeidaPt && (
            <details className="group">
              <summary className="min-h-11 cursor-pointer list-none flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-muted hover:text-fg">
                <span>Almeida (domínio público) — para comparação</span>
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-4 pb-3.5 text-sm text-muted leading-relaxed italic">“{verse.almeidaPt}”</p>
            </details>
          )}
          {verse.notesPt && (
            <details className="group">
              <summary className="min-h-11 cursor-pointer list-none flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-muted hover:text-fg">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-burgundy dark:text-gold" />
                  Notas exegéticas e textuais
                </span>
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-4 pb-3.5 text-sm text-fg/90 leading-relaxed">
                <GreekRichText text={verse.notesPt} />
              </p>
            </details>
          )}
        </div>
      )}
    </article>
  );
}

export function HighlightLegend({
  highlight,
  className = '',
}: {
  highlight: Exclude<HighlightFilter, 'none'>;
  className?: string;
}) {
  const [legendOpen, setLegendOpen] = useState(false);
  return (
    <div className={`mt-3 pt-3 border-t border-line/70 ${className}`}>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
        {HIGHLIGHT_LEGEND[highlight].map((item) => (
          <span key={item.label} className={`inline-flex items-center gap-1.5 text-[11px] font-medium text-muted ${item.cls}`}>
            <span className="hl-swatch" aria-hidden="true" />
            {item.label}
          </span>
        ))}
        <button
          type="button"
          onClick={() => setLegendOpen((v) => !v)}
          className="ml-auto text-[10px] font-bold text-burgundy dark:text-gold hover:underline"
        >
          {legendOpen ? 'Ocultar nota' : 'Como ler as cores?'}
        </button>
      </div>
      {legendOpen && (
        <p className="text-[11px] text-muted mt-2 leading-relaxed">
          O realce deriva diretamente da análise MorphGNT do SBLGNT. Em «Verbos», distingue a espinha dorsal
          indicativa da narrativa dos modos subordinados; em «Casos», permite seguir sujeito (nominativo),
          objeto direto (acusativo) e relações genitivais/dativas sem perder a ordem grega.
        </p>
      )}
    </div>
  );
}

export function HighlightSelect({
  value,
  onChange,
  className = '',
}: {
  value: HighlightFilter;
  onChange: (f: HighlightFilter) => void;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center gap-1 ${className}`} role="group" aria-label="Realce exegético">
      <span className="text-[10px] font-bold uppercase tracking-wider text-muted mr-1">Realce</span>
      {HIGHLIGHT_FILTER_OPTIONS.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            title={opt.hint}
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`min-h-8 rounded-lg px-2.5 text-[11px] font-semibold border transition-colors ${
              active
                ? 'border-burgundy/50 bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                : 'border-line bg-card text-muted hover:text-fg hover:border-line-strong'
            }`}
          >
            {opt.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
