import { useMemo, useRef, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { Pill, PrimaryButton, ProgressBar, SecondaryButton } from '../components/ui/primitives';
import { GREEK_ALPHABET } from '../data/courseData';
import { SCRIPTIO_CONTINUA_ROUNDS } from '../data/expandedGamesData';
import {
  buildUncialOptions,
  evaluateScriptioContinua,
  toUncialScriptio,
  type ScriptioResult,
} from '../lib/expandedGamesLogic';
import { stripGreekDiacritics } from '../lib/greekPhonetics';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import type { GameComponentProps, GameMistake } from './types';

type Round =
  | { kind: 'uncial'; lower: string }
  | { kind: 'scriptio'; seedIndex: number };

const SESSION_ROUNDS: Round[] = [
  { kind: 'uncial', lower: 'η' },
  { kind: 'scriptio', seedIndex: 0 },
  { kind: 'uncial', lower: 'λ' },
  { kind: 'scriptio', seedIndex: 1 },
  { kind: 'uncial', lower: 'ξ' },
  { kind: 'scriptio', seedIndex: 2 },
  { kind: 'uncial', lower: 'ς' },
  { kind: 'scriptio', seedIndex: 3 },
];

function UncialRound({
  lower,
  roundIdx,
  onDone,
}: {
  lower: string;
  roundIdx: number;
  onDone: (points: number, mistake?: GameMistake) => void;
}) {
  const options = useMemo(
    () => buildUncialOptions(lower, GREEK_ALPHABET, 101 + roundIdx * 37),
    [lower, roundIdx],
  );
  const [pickedUpper, setPickedUpper] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const target = options.find((o) => o.isTarget)!;
  const isFinalSigma = lower === 'ς';
  const ok = pickedUpper === target.upper;

  const verify = () => {
    if (!pickedUpper) return;
    setChecked(true);
    if (ok) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-center space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
          Minúscula → Uncial (maiúscula)
        </p>
        <div className="font-greek text-7xl font-bold text-fg leading-none py-2">{lower}</div>
        <p className="text-sm text-muted">
          {isFinalSigma
            ? 'Sigma final (ς): qual é a sua maiúscula nos manuscritos unciais?'
            : 'Toque na letra maiúscula (uncial) que corresponde a esta minúscula.'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {options.map((o) => {
          const isSel = pickedUpper === o.upper;
          let cls = 'border-line bg-card text-fg hover:border-burgundy/50 dark:hover:border-gold/60';
          if (!checked && isSel) {
            cls = 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy';
          } else if (checked) {
            if (o.isTarget) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
            else if (isSel) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
            else cls = 'border-line bg-card opacity-45 text-muted';
          }
          return (
            <button
              key={o.upper}
              type="button"
              disabled={checked}
              aria-pressed={isSel}
              onClick={() => {
                void hapticsAdapter.selection();
                setPickedUpper(o.upper);
              }}
              className={`min-h-[96px] rounded-2xl border-2 p-3 transition-colors ${cls}`}
            >
              <span className="block font-greek text-4xl font-bold">{o.upper}</span>
              {checked && <span className="block text-xs mt-1 font-semibold">{o.name}</span>}
            </button>
          );
        })}
      </div>

      {checked && (
        <div
          className={`rounded-xl border p-4 text-sm space-y-1 ${
            ok
              ? 'border-success/30 bg-success-soft text-success dark:bg-emerald-950/40 dark:text-emerald-100'
              : 'border-gold/40 bg-gold/15 text-fg'
          }`}
        >
          <p className="font-bold inline-flex items-center gap-1.5">
            {ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
            {ok ? 'Exato! +25 pts' : `Era ${target.upper} (${target.name}).`}
          </p>
          <p className="font-greek text-lg">
            {target.upper} · {target.lower}
            {isFinalSigma ? ' · ς' : ''}
          </p>
          <p className="text-xs opacity-90">
            {isFinalSigma
              ? 'σ (dentro da palavra) e ς (no fim da palavra) são a mesma letra sigma: em maiúsculas escrevem-se ambas Σ.'
              : `A minúscula ${target.lower} e a maiúscula ${target.upper} representam a letra ${target.name}.`}
          </p>
        </div>
      )}

      <div className="flex justify-end gap-2">
        {!checked ? (
          <PrimaryButton disabled={!pickedUpper} onClick={verify}>
            Confirmar
          </PrimaryButton>
        ) : (
          <PrimaryButton
            onClick={() =>
              onDone(
                ok ? 25 : 0,
                ok ? undefined : { prompt: `Uncial de ${lower} (${target.name}) = ${target.upper}` },
              )
            }
          >
            Continuar
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}

function ScriptioRound({
  seedIndex,
  onDone,
}: {
  seedIndex: number;
  onDone: (points: number, mistake?: GameMistake) => void;
}) {
  const round = SCRIPTIO_CONTINUA_ROUNDS[seedIndex]!;
  const uncial = useMemo(() => toUncialScriptio(round.words), [round.words]);
  const wordLengths = useMemo(
    () => round.words.map((w) => stripGreekDiacritics(w).replace(/[^α-ωΑ-Ω]/g, '').length),
    [round.words],
  );
  const [breaks, setBreaks] = useState<number[]>([]);
  const [result, setResult] = useState<ScriptioResult | null>(null);

  const toggleBreak = (i: number) => {
    if (result) return;
    void hapticsAdapter.selection();
    setBreaks((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  };

  const verify = () => {
    const res = evaluateScriptioContinua(wordLengths, breaks);
    setResult(res);
    if (res.isPerfect) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
  };

  const trueSet = new Set<number>(
    result
      ? (() => {
          let acc = 0;
          const arr: number[] = [];
          for (let i = 0; i < wordLengths.length - 1; i++) {
            acc += wordLengths[i]!;
            arr.push(acc - 1);
          }
          return arr;
        })()
      : [],
  );

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
          Papiro sem espaços · {round.ref}
        </p>
        <p className="text-sm text-muted mt-1">
          Nos manuscritos antigos escrevia-se em <em>scriptio continua</em> (sem espaços nem acentos).
          Toque <strong>entre duas letras</strong> para separar as palavras.
        </p>
      </div>

      <div className="rounded-2xl border border-gold/40 bg-parchment-card dark:bg-navy p-4">
        <div className="flex flex-wrap items-end justify-center gap-y-3 font-greek text-2xl sm:text-3xl font-bold tracking-wider select-none">
          {Array.from(uncial).map((ch, i) => {
            const isChosen = breaks.includes(i);
            const isTrue = trueSet.has(i);
            let sepCls = 'text-muted/40 hover:text-burgundy dark:hover:text-gold';
            if (!result && isChosen) sepCls = 'text-burgundy dark:text-gold';
            if (result) {
              if (isTrue && isChosen) sepCls = 'text-success';
              else if (isTrue && !isChosen) sepCls = 'text-gold-deep dark:text-gold';
              else if (!isTrue && isChosen) sepCls = 'text-danger';
            }
            return (
              <span key={i} className="inline-flex items-center">
                <span
                  className={`px-0.5 ${
                    result && isTrue ? 'text-success dark:text-emerald-300' : 'text-fg'
                  }`}
                >
                  {ch}
                </span>
                {i < uncial.length - 1 && (
                  <button
                    type="button"
                    disabled={Boolean(result)}
                    onClick={() => toggleBreak(i)}
                    aria-label={`Separar após ${ch} (posição ${i + 1})`}
                    aria-pressed={isChosen}
                    className={`mx-0.5 inline-flex h-10 w-4 items-center justify-center rounded text-xl leading-none ${sepCls}`}
                  >
                    {isChosen || (result && isTrue) ? '│' : '·'}
                  </button>
                )}
              </span>
            );
          })}
        </div>
      </div>

      {result && (
        <div
          className={`rounded-xl border p-4 text-sm space-y-2 ${
            result.isPerfect
              ? 'border-success/30 bg-success-soft text-success dark:bg-emerald-950/40 dark:text-emerald-100'
              : 'border-gold/40 bg-gold/15 text-fg'
          }`}
        >
          <p className="font-bold">
            {result.isPerfect
              ? `Leitura perfeita de copista! +${result.points} pts`
              : `${result.hits}/${result.totalBreaks} cortes certos · ${result.falseBreaks} corte(s) a mais · +${result.points} pts`}
          </p>
          <p className="font-greek text-xl font-semibold text-fg dark:text-parchment">{round.words.join(' ')}</p>
          <p className="text-fg/90 dark:text-parchment/90">“{round.translationPt}”</p>
          <p className="text-xs opacity-90">{round.notePt}</p>
        </div>
      )}

      <div className="flex justify-between gap-2">
        <SecondaryButton disabled={Boolean(result) || breaks.length === 0} onClick={() => setBreaks([])}>
          <RotateCcw className="h-4 w-4" /> Limpar
        </SecondaryButton>
        {!result ? (
          <PrimaryButton onClick={verify}>Ler manuscrito</PrimaryButton>
        ) : (
          <PrimaryButton
            onClick={() =>
              onDone(
                result.points,
                result.isPerfect
                  ? undefined
                  : { prompt: `Scriptio continua ${round.ref}: ${round.words.join(' ')}` },
              )
            }
          >
            Continuar
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}

export default function UncialCircuitGame({ onFinish, paused = false }: GameComponentProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const round = SESSION_ROUNDS[roundIdx]!;

  const handleDone = (points: number, mistake?: GameMistake) => {
    if (mistake) mistakesRef.current.push(mistake);
    const nextScore = score + points;
    if (roundIdx + 1 >= SESSION_ROUNDS.length) {
      onFinish(nextScore, mistakesRef.current);
      return;
    }
    setScore(nextScore);
    setRoundIdx((i) => i + 1);
  };

  return (
    <div className={`space-y-4 ${paused ? 'pointer-events-none opacity-60' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Pill tone="burgundy">
          Etapa {roundIdx + 1}/{SESSION_ROUNDS.length} · {round.kind === 'uncial' ? 'Unciais' : 'Scriptio Continua'}
        </Pill>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={SESSION_ROUNDS.length} />

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
        {round.kind === 'uncial' ? (
          <UncialRound key={roundIdx} lower={round.lower} roundIdx={roundIdx} onDone={handleDone} />
        ) : (
          <ScriptioRound key={roundIdx} seedIndex={round.seedIndex} onDone={handleDone} />
        )}
      </div>
    </div>
  );
}
