import { useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  GameFeedback,
  GameHud,
  GameOptionButton,
  playAnswerFeedback,
  useGameKeyboard,
  useGreekScaleMultiplier,
} from '../components/game/GameUi';
import { Card, Pill, PrimaryButton, SecondaryButton } from '../components/ui/primitives';
import { GREEK_ALPHABET } from '../data/courseData';
import { SCRIPTIO_CONTINUA_ROUNDS } from '../data/expandedGamesData';
import {
  buildUncialOptions,
  evaluateScriptioContinua,
  toUncialScriptio,
  type ScriptioResult,
} from '../lib/expandedGamesLogic';
import { stripGreekDiacritics } from '../lib/greekPhonetics';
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
  paused,
  onDone,
}: {
  lower: string;
  roundIdx: number;
  paused: boolean;
  onDone: (points: number, mistake?: GameMistake) => void;
}) {
  const greekMult = useGreekScaleMultiplier();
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
    if (!pickedUpper || checked) return;
    setChecked(true);
    playAnswerFeedback(ok);
  };

  const advance = () => {
    if (!checked) return;
    onDone(
      ok ? 25 : 0,
      ok ? undefined : { topic: 'unciais', prompt: `Uncial de ${lower} (${target.name}) = ${target.upper}` },
    );
  };

  useGameKeyboard({
    optionCount: options.length,
    canPick: !checked && !paused,
    onPick: (i) => {
      void hapticsAdapter.selection();
      setPickedUpper(options[i]!.upper);
    },
    canAdvance: !paused && (checked || Boolean(pickedUpper)),
    onAdvance: () => (checked ? advance() : verify()),
    paused,
  });

  return (
    <div className="space-y-3.5">
      <div className="text-center space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
          Minúscula → Uncial (maiúscula)
        </p>
        <div
          lang="grc"
          className="font-greek font-bold text-fg leading-[1.2] py-1"
          style={{ fontSize: `${(4 * greekMult).toFixed(2)}rem` }}
        >
          {lower}
        </div>
        <p className="text-xs sm:text-sm text-muted">
          {isFinalSigma
            ? 'Sigma final (ς): qual é a sua maiúscula nos manuscritos unciais?'
            : 'Toque na uncial correspondente e prima Confirmar.'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {options.map((o, i) => {
          const isSel = pickedUpper === o.upper;
          let state: 'idle' | 'selected' | 'correct' | 'wrong' | 'dimmed' = isSel ? 'selected' : 'idle';
          if (checked) {
            if (o.isTarget) state = 'correct';
            else if (isSel) state = 'wrong';
            else state = 'dimmed';
          }
          return (
            <GameOptionButton
              key={o.upper}
              disabled={checked || paused}
              onClick={() => {
                void hapticsAdapter.selection();
                setPickedUpper(o.upper);
              }}
              state={state}
              keyIndex={i}
              greek
              fontRem={2.25}
              className="!font-bold !min-h-[4.5rem]"
              sublabel={checked ? o.name : undefined}
            >
              {o.upper}
            </GameOptionButton>
          );
        })}
      </div>

      {checked ? (
        <GameFeedback
          ok={ok}
          okTitle="Exato!"
          missTitle="Era"
          correctText={`${target.upper} (${target.name})`}
          correctIsGreek={false}
          speakText={target.name}
          pointsLabel={ok ? '+25 pts' : '0 pts'}
          explanation={
            isFinalSigma
              ? 'σ (dentro da palavra) e ς (no fim da palavra) são a mesma letra sigma: em unciais escrevem-se ambas Σ.'
              : `A minúscula ${target.lower} e a maiúscula ${target.upper} representam a letra ${target.name}.`
          }
          nextLabel="Continuar"
          onNext={advance}
        />
      ) : (
        <div className="flex justify-end">
          <PrimaryButton disabled={!pickedUpper || paused} onClick={verify} className="w-full sm:w-auto">
            Confirmar
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}

function ScriptioRound({
  seedIndex,
  paused,
  onDone,
}: {
  seedIndex: number;
  paused: boolean;
  onDone: (points: number, mistake?: GameMistake) => void;
}) {
  const greekMult = useGreekScaleMultiplier();
  const round = SCRIPTIO_CONTINUA_ROUNDS[seedIndex]!;
  const uncial = useMemo(() => toUncialScriptio(round.words), [round.words]);
  const wordLengths = useMemo(
    () => round.words.map((w) => stripGreekDiacritics(w).replace(/[^α-ωΑ-Ω]/g, '').length),
    [round.words],
  );
  const [breaks, setBreaks] = useState<number[]>([]);
  const [result, setResult] = useState<ScriptioResult | null>(null);

  const toggleBreak = (i: number) => {
    if (result || paused) return;
    void hapticsAdapter.selection();
    setBreaks((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  };

  const verify = () => {
    if (result) return;
    const res = evaluateScriptioContinua(wordLengths, breaks);
    setResult(res);
    playAnswerFeedback(res.isPerfect);
  };

  const advance = () => {
    if (!result) return;
    onDone(
      result.points,
      result.isPerfect
        ? undefined
        : { topic: 'unciais', prompt: `Scriptio continua ${round.ref}: ${round.words.join(' ')}` },
    );
  };

  useGameKeyboard({
    optionCount: 0,
    canPick: false,
    onPick: () => undefined,
    canAdvance: !paused && Boolean(result),
    onAdvance: advance,
    paused,
  });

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
    <div className="space-y-3.5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
          Papiro sem espaços · {round.ref}
        </p>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Toque <strong className="text-fg">entre duas letras</strong> para inserir/remover um corte de palavra e prima Ler manuscrito.
        </p>
      </div>

      <div className="rounded-2xl border border-gold/40 bg-parchment-card dark:bg-navy px-2.5 py-3.5 sm:p-4 overflow-x-auto thin-scrollbar">
        <div
          lang="grc"
          className="flex flex-wrap items-center justify-center gap-y-1 font-greek font-bold select-none"
          style={{ fontSize: `${(1.45 * greekMult).toFixed(2)}rem` }}
        >
          {Array.from(uncial).map((ch, i) => {
            const isChosen = breaks.includes(i);
            const isTrue = trueSet.has(i);
            let sepCls = 'text-muted/35 hover:text-burgundy hover:bg-burgundy/10 dark:hover:text-gold dark:hover:bg-gold/10';
            if (!result && isChosen) sepCls = 'text-burgundy dark:text-gold bg-burgundy/10 dark:bg-gold/15';
            if (result) {
              if (isTrue && isChosen) sepCls = 'text-success bg-success/10';
              else if (isTrue && !isChosen) sepCls = 'text-gold-deep dark:text-gold bg-gold/15';
              else if (!isTrue && isChosen) sepCls = 'text-danger bg-danger/10';
            }
            return (
              <span key={i} className="inline-flex items-center">
                <span className={`px-0.5 ${result && isTrue ? 'text-success dark:text-emerald-300' : 'text-fg'}`}>
                  {ch}
                </span>
                {i < uncial.length - 1 && (
                  <button
                    type="button"
                    disabled={Boolean(result) || paused}
                    onClick={() => toggleBreak(i)}
                    aria-label={`Separar após ${ch} (posição ${i + 1})`}
                    aria-pressed={isChosen}
                    className={`mx-[1px] inline-flex h-11 w-3.5 sm:w-4 items-center justify-center rounded-md text-lg leading-none transition-colors ${sepCls}`}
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
        <GameFeedback
          ok={result.isPerfect}
          okTitle="Leitura perfeita de copista!"
          missTitle={`${result.hits}/${result.totalBreaks} cortes certos · ${result.falseBreaks} a mais`}
          speakText={round.words.join(' ')}
          pointsLabel={`+${result.points} pts`}
          explanation={
            <div className="space-y-1">
              <p lang="grc" className="font-greek text-lg font-semibold text-fg dark:text-parchment">
                {round.words.join(' ')}
              </p>
              <p>«{round.translationPt}»</p>
              <p className="text-xs opacity-90">{round.notePt}</p>
            </div>
          }
          nextLabel="Continuar"
          onNext={advance}
        />
      )}

      {!result && (
        <div className="flex justify-between gap-2">
          <SecondaryButton disabled={breaks.length === 0 || paused} onClick={() => setBreaks([])}>
            <RotateCcw className="h-4 w-4" /> Limpar
          </SecondaryButton>
          <PrimaryButton onClick={verify} disabled={paused}>Ler manuscrito</PrimaryButton>
        </div>
      )}
    </div>
  );
}

export default function UncialCircuitGame({ onFinish, paused = false }: GameComponentProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const finishedRef = useRef(false);
  const round = SESSION_ROUNDS[roundIdx]!;

  const handleDone = (points: number, mistake?: GameMistake) => {
    if (finishedRef.current) return;
    if (mistake) mistakesRef.current.push(mistake);
    const nextScore = score + points;
    if (roundIdx + 1 >= SESSION_ROUNDS.length) {
      finishedRef.current = true;
      onFinish(nextScore, mistakesRef.current);
      return;
    }
    setScore(nextScore);
    setRoundIdx((i) => i + 1);
  };

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <Pill tone="burgundy">
            Etapa {roundIdx + 1}/{SESSION_ROUNDS.length} · {round.kind === 'uncial' ? 'Unciais' : 'Scriptio Continua'}
          </Pill>
        }
        current={roundIdx}
        total={SESSION_ROUNDS.length}
        score={score}
      />
      <Card className="p-4 sm:p-5">
        {round.kind === 'uncial' ? (
          <UncialRound key={roundIdx} lower={round.lower} roundIdx={roundIdx} paused={paused} onDone={handleDone} />
        ) : (
          <ScriptioRound key={roundIdx} seedIndex={round.seedIndex} paused={paused} onDone={handleDone} />
        )}
      </Card>
    </div>
  );
}
