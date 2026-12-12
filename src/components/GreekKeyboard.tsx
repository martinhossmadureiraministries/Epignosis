import { useMemo, useState } from 'react';
import { ArrowUp, CornerDownLeft, Delete, Space } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import {
  applyPolytonicMarks,
  normalizeFinalSigma,
  type PolytonicMarks,
} from '../lib/greekOrthography';
import { hapticsAdapter } from '../native/haptics';

type MarkKey = keyof PolytonicMarks;

const ROWS: string[][] = [
  ['ε', 'ρ', 'τ', 'υ', 'θ', 'ι', 'ο', 'π'],
  ['α', 'σ', 'δ', 'φ', 'γ', 'η', 'ξ', 'κ', 'λ'],
  ['ζ', 'χ', 'ψ', 'ω', 'β', 'ν', 'μ'],
];

const PUNCTUATION = [',', '.', ';', '·'];

const MARK_BUTTONS: Array<{
  key: MarkKey;
  value: NonNullable<PolytonicMarks[MarkKey]>;
  glyph: string;
  label: string;
}> = [
  { key: 'breathing', value: 'smooth', glyph: '᾿', label: 'Espírito suave' },
  { key: 'breathing', value: 'rough', glyph: '῾', label: 'Espírito áspero' },
  { key: 'accent', value: 'acute', glyph: '´', label: 'Acento agudo' },
  { key: 'accent', value: 'grave', glyph: '`', label: 'Acento grave' },
  { key: 'accent', value: 'circumflex', glyph: '῀', label: 'Acento circunflexo' },
  { key: 'iotaSubscript', value: true, glyph: '¸', label: 'Iota subscrito' },
  { key: 'diaeresis', value: true, glyph: '¨', label: 'Trema (diérese)' },
];

const LETTER_NAMES: Record<string, string> = {
  α: 'alfa', β: 'beta', γ: 'gama', δ: 'delta', ε: 'épsilon', ζ: 'zeta', η: 'eta', θ: 'teta',
  ι: 'iota', κ: 'capa', λ: 'lambda', μ: 'mi', ν: 'ni', ξ: 'csi', ο: 'ómicron', π: 'pi',
  ρ: 'rô', σ: 'sigma', ς: 'sigma final', τ: 'tau', υ: 'ípsilon', φ: 'fi', χ: 'qui', ψ: 'psi', ω: 'ómega',
};

interface ControlledProps {
  value: string;
  onChange: (next: string) => void;
  onEnter?: () => void;
  onLetter?: never;
  disabled?: boolean;
  enterLabel?: string;
  /** Oculta a barra de diacríticos (ex.: jogos onde acentos são opcionais). */
  hideMarks?: boolean;
  /** Reduz altura vertical das filas para caber acima da dobra no telemóvel. */
  compact?: boolean;
  /** Estados por letra base (ex.: Léxis: correct/present/absent). */
  letterStates?: Record<string, 'correct' | 'present' | 'absent'>;
}

interface LetterProps {
  onLetter: (composedNFC: string) => void;
  value?: never;
  onChange?: never;
  onEnter?: () => void;
  disabled?: boolean;
  enterLabel?: string;
  /** Oculta a barra de diacríticos (ex.: jogos onde acentos são opcionais). */
  hideMarks?: boolean;
  /** Reduz altura vertical das filas para caber acima da dobra no telemóvel. */
  compact?: boolean;
  /** Estados por letra base (ex.: Léxis: correct/present/absent). */
  letterStates?: Record<string, 'correct' | 'present' | 'absent'>;
}

export type GreekKeyboardProps = ControlledProps | LetterProps;

function toggleMark(marks: PolytonicMarks, key: MarkKey, value: NonNullable<PolytonicMarks[MarkKey]>): PolytonicMarks {
  const next: PolytonicMarks = { ...marks };
  if (key === 'iotaSubscript' || key === 'diaeresis') {
    next[key] = !next[key];
  } else if (next[key] === value) {
    next[key] = null;
  } else {
    (next as Record<string, unknown>)[key] = value;
  }
  return next;
}

function hasAnyMark(marks: PolytonicMarks): boolean {
  return Boolean(marks.breathing || marks.accent || marks.iotaSubscript || marks.diaeresis);
}

export function GreekKeyboard(props: GreekKeyboardProps) {
  const { settings } = useSettings();
  const showMarks = !props.hideMarks && settings.orthographyMode === 'polytonic';
  const [marks, setMarks] = useState<PolytonicMarks>({});
  const [upper, setUpper] = useState(false);
  const [previewBase, setPreviewBase] = useState<string>('α');

  const isControlled = typeof props.onChange === 'function';
  const pending = useMemo(() => {
    if (!hasAnyMark(marks)) return null;
    return applyPolytonicMarks(previewBase, marks);
  }, [marks, previewBase]);

  const commitChar = (raw: string) => {
    const composed = hasAnyMark(marks) ? applyPolytonicMarks(raw, marks) : raw;
    if (hasAnyMark(marks)) {
      setMarks({});
      setPreviewBase(raw.toLowerCase());
    }

    if (isControlled) {
      const current = props.value ?? '';
      props.onChange!(normalizeFinalSigma(current + composed));
    } else {
      props.onLetter(composed.normalize('NFC'));
    }
  };

  const handleLetter = (ch: string) => {
    void hapticsAdapter.tap();
    const out = upper ? ch.toUpperCase() : ch;
    commitChar(out);
    if (upper && !hasAnyMark(marks)) setUpper(false);
  };

  const handleBackspace = () => {
    void hapticsAdapter.tap();
    if (hasAnyMark(marks)) {
      setMarks({});
      return;
    }
    if (isControlled) {
      const chars = Array.from(props.value ?? '');
      chars.pop();
      props.onChange!(chars.join(''));
    }
  };

  const handleSpaceOrPunct = (sym: string) => {
    void hapticsAdapter.tap();
    setMarks({});
    if (isControlled) {
      props.onChange!(normalizeFinalSigma((props.value ?? '') + sym));
    } else {
      props.onLetter(sym);
    }
  };

  const keyBase =
    'tap-target inline-flex items-center justify-center rounded-lg border font-greek select-none transition-colors active:scale-95 disabled:opacity-40';

  return (
    <div
      className={`rounded-2xl border border-line bg-card-alt/70 dark:bg-navy-card select-none ${props.compact ? 'p-1.5 space-y-1' : 'p-2 sm:p-3 space-y-2'}`}
      role="group"
      aria-label="Teclado grego politónico"
    >
      {/* Barra de marcas politónicas (teclas mortas cumulativas) */}
      {showMarks && (
      <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-line">
        <div className="flex flex-wrap items-center gap-1">
          {MARK_BUTTONS.map((m) => {
            const active =
              m.key === 'iotaSubscript' || m.key === 'diaeresis'
                ? Boolean(marks[m.key])
                : marks[m.key] === m.value;
            return (
              <button
                key={`${m.key}-${String(m.value)}`}
                type="button"
                disabled={props.disabled}
                aria-pressed={active}
                aria-label={m.label}
                title={m.label}
                onClick={() => {
                  void hapticsAdapter.selection();
                  setMarks((prev) => toggleMark(prev, m.key, m.value));
                }}
                className={`h-10 min-w-10 px-2 rounded-lg border text-lg font-greek ${
                  active
                    ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                    : 'border-line bg-card text-fg hover:border-gold'
                }`}
              >
                {m.glyph}
              </button>
            );
          })}
        </div>
        <div
          aria-live="polite"
          className={`h-10 min-w-16 px-2.5 inline-flex items-center justify-center rounded-lg border text-sm ${
            pending
              ? 'border-gold bg-gold/15 text-fg font-greek text-lg'
              : 'border-transparent text-muted text-xs'
          }`}
        >
          {pending ? (
            <span>
              <span className="opacity-50 font-sans text-xs mr-1">{previewBase}+</span>
              {pending}
            </span>
          ) : (
            <span>{settings.orthographyMode === 'polytonic' ? 'Politónico' : 'Sem acentos'}</span>
          )}
        </div>
      </div>
      )}

      {/* Filas do alfabeto */}
      {ROWS.map((row, rIdx) => (
        <div
          key={rIdx}
          className="flex justify-center gap-1 sm:gap-1.5"
          style={{ paddingInline: rIdx === 1 ? '0px' : rIdx === 2 ? '12px' : '6px' }}
        >
          {rIdx === 2 && (
            <button
              type="button"
              disabled={props.disabled}
              onClick={() => {
                void hapticsAdapter.selection();
                setUpper((u) => !u);
              }}
              aria-pressed={upper}
              aria-label="Alternar maiúsculas unciais"
              className={`${keyBase} flex-1 max-w-12 h-10 sm:h-11 ${
                upper ? 'border-burgundy bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'border-line bg-card text-fg'
              }`}
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          )}
          {row.map((ch) => {
            const display = upper ? ch.toUpperCase() : ch;
            return (
              <button
                key={ch}
                type="button"
                disabled={props.disabled}
                onClick={() => handleLetter(ch)}
                aria-label={LETTER_NAMES[ch] ?? ch}
                className={`${keyBase} flex-1 min-w-0 max-w-12 h-10 sm:h-11 text-xl sm:text-2xl ${
                  props.letterStates?.[ch] === 'correct'
                    ? 'border-success bg-success text-white dark:bg-emerald-600'
                    : props.letterStates?.[ch] === 'present'
                      ? 'border-gold bg-gold text-navy'
                      : props.letterStates?.[ch] === 'absent'
                        ? 'border-line bg-black/10 text-muted/60 dark:bg-white/10'
                        : 'border-line bg-card text-fg hover:border-burgundy/60 hover:bg-burgundy/5 dark:hover:border-gold/60 dark:hover:bg-white/5'
                }`}
              >
                {display}
              </button>
            );
          })}
          {rIdx === 2 && (
            <button
              type="button"
              disabled={props.disabled || (!isControlled && !hasAnyMark(marks))}
              onClick={handleBackspace}
              aria-label="Apagar"
              className={`${keyBase} flex-1 max-w-12 h-10 sm:h-11 border-line bg-card text-fg hover:border-danger/60`}
            >
              <Delete className="h-4 w-4" />
            </button>
          )}
        </div>
      ))}

      {/* Linha utilitária: sigma final explícito, pontuação grega, espaço e Enter */}
      <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
        <button
          type="button"
          disabled={props.disabled}
          onClick={() => handleLetter('ς')}
          aria-label="Sigma final"
          className={`${keyBase} w-11 h-10 border-line bg-card text-fg text-xl`}
        >
          ς
        </button>
        {PUNCTUATION.map((p) => (
          <button
            key={p}
            type="button"
            disabled={props.disabled}
            onClick={() => handleSpaceOrPunct(p)}
            aria-label={p === ';' ? 'Ponto de interrogação grego' : p === '·' ? 'Ponto alto grego' : `Pontuação ${p}`}
            className={`${keyBase} w-9 h-10 border-line bg-card text-fg text-lg`}
          >
            {p}
          </button>
        ))}
        {isControlled && (
          <button
            type="button"
            disabled={props.disabled}
            onClick={() => handleSpaceOrPunct(' ')}
            aria-label="Espaço"
            className={`${keyBase} flex-1 max-w-32 h-10 border-line bg-card text-muted`}
          >
            <Space className="h-4 w-4" />
          </button>
        )}
        {props.onEnter && (
          <button
            type="button"
            disabled={props.disabled}
            onClick={() => {
              void hapticsAdapter.tap();
              if (isControlled) props.onChange!(normalizeFinalSigma(props.value ?? ''));
              props.onEnter?.();
            }}
            aria-label={props.enterLabel ?? 'Confirmar'}
            className="tap-target inline-flex items-center justify-center gap-1 rounded-lg bg-burgundy text-parchment dark:bg-gold dark:text-navy px-3 h-10 text-xs font-sans font-bold"
          >
            <CornerDownLeft className="h-4 w-4" />
            {props.enterLabel && <span className="hidden sm:inline">{props.enterLabel}</span>}
          </button>
        )}
      </div>
    </div>
  );
}
