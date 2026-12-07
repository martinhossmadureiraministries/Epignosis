import { prioritizeRematch } from '../../lib/phase13GamesLogic';
export { prioritizeRematch };
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, CheckCircle2, Flame, Volume2, XCircle } from 'lucide-react';
import { GreekRichText } from '../GreekRichText';
import { Pill, PrimaryButton, ProgressBar } from '../ui/primitives';
import { useSettings } from '../../contexts/SettingsContext';
import { audioService } from '../../native/audio';
import { hapticsAdapter } from '../../native/haptics';
import { ttsAdapter } from '../../native/tts';

const GREEK_SCALE_MULT: Record<string, number> = {
  compact: 0.92,
  normal: 1,
  large: 1.12,
  xlarge: 1.24,
};

export function useGreekScaleMultiplier(): number {
  const { settings } = useSettings();
  return GREEK_SCALE_MULT[settings.readerFontScale] ?? 1;
}

/** Barra de estado compacta e uniforme para todos os jogos por rondas. */
export function GameHud({
  roundLabel,
  current,
  total,
  score,
  streak = 0,
  extra,
  tone = 'burgundy',
}: {
  roundLabel: ReactNode;
  current: number;
  total: number;
  score: number;
  streak?: number;
  extra?: ReactNode;
  tone?: 'gold' | 'burgundy' | 'success';
}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 min-h-8">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0 text-xs sm:text-sm">
          {roundLabel}
          {extra}
        </div>
        <div className="flex items-center gap-2.5 text-xs sm:text-sm ml-auto">
          <span className="inline-flex items-baseline gap-1.5 text-muted">
            <span className="text-[11px] font-medium uppercase tracking-wider">Pontos</span>
            <strong
              key={score}
              className="font-mono text-lg sm:text-xl text-fg tabular-nums animate-score-bump inline-block"
              aria-live="polite"
            >
              {score}
            </strong>
          </span>
          {streak >= 2 && (
            <Pill tone="gold" className="!px-2 !py-0">
              <Flame className="h-3 w-3" /> {streak}×
            </Pill>
          )}
        </div>
      </div>
      <ProgressBar value={current} max={total} tone={tone} />
    </div>
  );
}

export type OptionVisualState = 'idle' | 'selected' | 'correct' | 'wrong' | 'dimmed';

const OPTION_STATE_CLASS: Record<OptionVisualState, string> = {
  idle:
    'border-line/90 bg-card text-fg shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-burgundy/45 hover:bg-burgundy/[0.03] hover:shadow-sm active:scale-[0.985] dark:hover:border-gold/50 dark:hover:bg-gold/[0.05]',
  selected:
    'border-burgundy bg-burgundy/[0.07] text-burgundy ring-2 ring-burgundy/25 dark:border-gold dark:bg-gold/10 dark:text-gold dark:ring-gold/25',
  correct:
    'border-success bg-success-soft/80 text-success dark:bg-emerald-900/45 dark:text-emerald-100 ring-2 ring-success/25 shadow-[0_0_0_1px_rgba(46,91,62,0.15)]',
  wrong:
    'border-danger bg-danger-soft/85 text-danger dark:bg-red-950/50 dark:text-red-200 animate-shake',
  dimmed: 'border-line/50 bg-card/45 text-muted opacity-50 shadow-none',
};

/**
 * Botão de opção uniforme (≥ 52 px, estados claros, suporte a escala grega).
 * O indicador de tecla (1–4) usa data-key + CSS ::after para não poluir textContent nem leitores de ecrã.
 */
export function GameOptionButton({
  children,
  onClick,
  state = 'idle',
  disabled = false,
  keyIndex,
  greek = false,
  fontRem,
  sublabel,
  className = '',
  ariaLabel,
}: {
  children: ReactNode;
  onClick: () => void;
  state?: OptionVisualState;
  disabled?: boolean;
  keyIndex?: number;
  greek?: boolean;
  fontRem?: number;
  sublabel?: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const mult = useGreekScaleMultiplier();
  const sizeStyle =
    greek && fontRem ? { fontSize: `${Number((fontRem * mult).toFixed(3))}rem` } : undefined;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      data-key={keyIndex !== undefined && !disabled ? keyIndex + 1 : undefined}
      aria-keyshortcuts={keyIndex !== undefined ? String(keyIndex + 1) : undefined}
      aria-label={ariaLabel}
      lang={greek ? 'grc' : undefined}
      style={sizeStyle}
      className={`game-option relative min-h-[3.25rem] w-full rounded-xl border-2 px-3 py-2.5 text-center font-semibold transition-[background-color,border-color,box-shadow,transform,opacity] duration-150 disabled:cursor-default ${
        greek ? `font-greek ${fontRem ? '' : 'text-2xl sm:text-3xl'}` : 'text-sm sm:text-[15px] leading-snug'
      } ${OPTION_STATE_CLASS[state]} ${className}`}
    >
      <span className="block break-words">{children}</span>
      {sublabel ? <span className="mt-0.5 block text-[11px] font-sans font-normal text-muted">{sublabel}</span> : null}
      {(state === 'correct' || state === 'wrong') && (
        <span className="pointer-events-none absolute right-2 top-2 opacity-80" aria-hidden="true">
          {state === 'correct' ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
        </span>
      )}
    </button>
  );
}

/** Painel de feedback pós-resposta com áudio da forma correta, explicação rica e avanço por Enter. */
export function GameFeedback({
  ok,
  okTitle = 'Exato!',
  missTitle = 'Forma correta:',
  correctText,
  correctIsGreek = true,
  speakText,
  pointsLabel,
  explanation,
  extra,
  nextLabel = 'Próximo →',
  onNext,
}: {
  ok: boolean;
  okTitle?: string;
  missTitle?: string;
  correctText?: string;
  correctIsGreek?: boolean;
  speakText?: string;
  pointsLabel?: string;
  explanation?: ReactNode;
  extra?: ReactNode;
  nextLabel?: string;
  onNext: () => void;
}) {
  const { settings } = useSettings();
  const spoken = speakText ?? (correctIsGreek ? correctText : undefined);
  return (
    <div
      role="status"
      className={`rounded-xl border p-3.5 sm:p-4 text-sm space-y-2.5 animate-pop-in ${
        ok
          ? 'border-success/35 bg-success-soft/65 text-fg dark:border-emerald-700/50 dark:bg-emerald-950/35 dark:text-emerald-50'
          : 'border-gold/50 bg-gold/[0.10] text-fg dark:border-gold/35 dark:bg-gold/[0.08]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          {ok ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-success dark:text-emerald-300 mt-0.5" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0 text-gold-deep dark:text-gold mt-0.5" />
          )}
          <div className="min-w-0 font-bold leading-snug">
            {ok ? (
              <span className="text-success dark:text-emerald-200">{okTitle}</span>
            ) : (
              <span>
                {missTitle}{' '}
                {correctText && (
                  <span lang={correctIsGreek ? 'grc' : undefined} className={correctIsGreek ? 'font-greek text-lg' : ''}>
                    {correctText}
                  </span>
                )}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {pointsLabel && (
            <span
              className={`text-xs font-mono font-bold tabular-nums ${
                ok ? 'text-success dark:text-emerald-300' : 'text-muted'
              }`}
            >
              {pointsLabel}
            </span>
          )}
          {spoken && (
            <button
              type="button"
              onClick={() =>
                void ttsAdapter.speak({ text: spoken, lang: 'el-GR', fallbackSystem: settings.pronunciation })
              }
              aria-label={`Ouvir ${spoken}`}
              title="Ouvir pronúncia"
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-line/70 bg-card/70 text-burgundy hover:bg-card dark:text-gold transition-colors"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {explanation && (
        <div className="text-[13px] sm:text-sm leading-relaxed text-fg/90">
          {typeof explanation === 'string' ? <GreekRichText text={explanation} /> : explanation}
        </div>
      )}
      {extra}

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="hidden md:inline text-[11px] text-muted">
          Prima <kbd className="kbd-hint">Enter</kbd> para avançar
        </span>
        <PrimaryButton onClick={onNext} className="ml-auto min-h-11 px-4 text-xs sm:text-sm">
          {nextLabel}
          {!nextLabel.includes('→') && <ArrowRight className="h-4 w-4" />}
        </PrimaryButton>
      </div>
    </div>
  );
}

/**
 * Atalhos de desktop para jogos de escolha múltipla:
 * - 1..9 (ou A..I) escolhem a opção quando ainda não respondeu;
 * - Enter avança no painel de feedback (sem duplicar clique se um botão/link já estiver focado);
 * - nunca interfere com inputs/textareas nem modificadores (Ctrl/Cmd/Alt).
 */
export function useGameKeyboard({
  optionCount,
  onPick,
  canPick,
  onAdvance,
  canAdvance,
  paused = false,
}: {
  optionCount: number;
  onPick: (index: number) => void;
  canPick: boolean;
  onAdvance?: () => void;
  canAdvance?: boolean;
  paused?: boolean;
}) {
  const latest = useRef({ optionCount, onPick, canPick, onAdvance, canAdvance, paused });
  useEffect(() => {
    latest.current = { optionCount, onPick, canPick, onAdvance, canAdvance, paused };
  });

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const s = latest.current;
      if (s.paused || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;

      if (event.key === 'Enter' && s.canAdvance && s.onAdvance) {
        if (tag === 'button' || tag === 'a') return;
        event.preventDefault();
        s.onAdvance();
        return;
      }
      if (!s.canPick || event.key.length !== 1) return;
      const lower = event.key.toLowerCase();
      let idx = -1;
      if (lower >= '1' && lower <= '9') idx = Number(lower) - 1;
      else if (lower >= 'a' && lower <= 'i') idx = lower.charCodeAt(0) - 97;
      if (idx >= 0 && idx < s.optionCount) {
        event.preventDefault();
        s.onPick(idx);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
}

/** Dispara som + háptica uniformes para acerto/erro nos jogos. */
export function playAnswerFeedback(ok: boolean): void {
  audioService.sfx(ok ? 'hit' : 'miss');
  void (ok ? hapticsAdapter.success() : hapticsAdapter.error());
}

const rematchKey = (gameId: string) => `epignosis:rematch:${gameId}`;

/** Guardado pelo GameRunnerPage no fim da partida para priorizar erros na próxima ronda. */
export function saveRematchStrongs(gameId: string, strongs: Array<string | undefined>): number {
  if (typeof sessionStorage === 'undefined') return 0;
  const unique = [...new Set(strongs.filter((s): s is string => Boolean(s && s !== 'G0000')))].slice(0, 12);
  try {
    if (unique.length) sessionStorage.setItem(rematchKey(gameId), JSON.stringify(unique));
    else sessionStorage.removeItem(rematchKey(gameId));
  } catch {
    return 0;
  }
  return unique.length;
}

export function readRematchStrongs(gameId: string): string[] {
  if (typeof sessionStorage === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(rematchKey(gameId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string').slice(0, 12) : [];
  } catch {
    return [];
  }
}

/** Selo discreto mostrado no desktop: explica os atalhos sem poluir o mobile. */
export function KeyboardHintBar({ advanceKey = true }: { advanceKey?: boolean }) {
  return (
    <p className="hidden md:flex items-center justify-end gap-2 text-[11px] text-muted -mb-1">
      <span>Atalhos:</span>
      <kbd className="kbd-hint">1</kbd>–<kbd className="kbd-hint">4</kbd>
      <span>escolher</span>
      {advanceKey && (
        <>
          <span>·</span>
          <kbd className="kbd-hint">Enter</kbd>
          <span>avançar</span>
        </>
      )}
    </p>
  );
}

/** Seleção de opções com feedback já tratado (som, háptica e pontos) — reduz código repetido nos jogos. */
export function useRoundScore(basePoints: number) {
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const addCorrect = useMemo(
    () => (bonusPerStreak = 5, maxBonus = 20) => {
      const bonus = Math.min(maxBonus, streak * bonusPerStreak);
      const delta = basePoints + bonus;
      setScore((s) => s + delta);
      setStreak((k) => k + 1);
      return delta;
    },
    [basePoints, streak],
  );
  const resetStreak = () => setStreak(0);
  return { score, setScore, streak, addCorrect, resetStreak };
}
