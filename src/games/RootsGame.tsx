import { useMemo, useRef, useState } from 'react';
import {
  GameFeedback,
  GameHud,
  GameOptionButton,
  KeyboardHintBar,
  playAnswerFeedback,
  prioritizeRematch,
  readRematchStrongs,
  useGameKeyboard,
  useGreekScaleMultiplier,
} from '../components/game/GameUi';
import { Card, Pill, PrimaryButton } from '../components/ui/primitives';
import { ROOT_DETECTIVE_ROUNDS } from '../data/gamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { evaluateRootSelection } from '../lib/greekGamesLogic';
import { hapticsAdapter } from '../native/haptics';
import type { GameComponentProps, GameMistake } from './types';

export default function RootsGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('roots');
  const greekMult = useGreekScaleMultiplier();
  const missedStrongs = useMemo(() => readRematchStrongs('roots'), []);
  const { rounds, rematchCount } = useMemo(
    () =>
      prioritizeRematch(
        sampleDeterministic(ROOT_DETECTIVE_ROUNDS, ROOT_DETECTIVE_ROUNDS.length, sessionSeed).map((r, i) => ({
          ...r,
          candidates: sampleDeterministic(r.candidates, r.candidates.length, sessionSeed + i * 53),
        })),
        missedStrongs,
        (r) => r.strongsFocus,
      ),
    [sessionSeed, missedStrongs],
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<ReturnType<typeof evaluateRootSelection> | null>(null);
  const [lastDelta, setLastDelta] = useState(0);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const finishedRef = useRef(false);

  const round = rounds[roundIdx]!;
  const valid = round.candidates.filter((c) => c.isDerivative).map((c) => c.greek);

  const toggle = (greek: string) => {
    if (result || paused || finishedRef.current) return;
    void hapticsAdapter.selection();
    setSelected((prev) => (prev.includes(greek) ? prev.filter((g) => g !== greek) : [...prev, greek]));
  };

  const verify = () => {
    if (selected.length === 0 || result || finishedRef.current) return;
    const res = evaluateRootSelection(selected, valid);
    setResult(res);
    const delta = Math.max(0, res.hits.length * 20 - res.falsePositives.length * 15 - res.missed.length * 5);
    setLastDelta(delta);
    setScore((s) => s + delta);
    playAnswerFeedback(res.isPerfect);
    if (!res.isPerfect) {
      mistakesRef.current.push({
        strongs: round.strongsFocus,
        topic: 'lexico',
        prompt: `Família da raiz ${round.root}: derivados = ${valid.join(', ')}`,
      });
    }
  };

  const next = () => {
    if (!result || finishedRef.current) return;
    if (roundIdx + 1 >= rounds.length) {
      finishedRef.current = true;
      onFinish(score, mistakesRef.current);
      return;
    }
    setRoundIdx((i) => i + 1);
    setSelected([]);
    setResult(null);
  };

  useGameKeyboard({
    optionCount: round.candidates.length,
    canPick: !result && !paused,
    onPick: (i) => toggle(round.candidates[i]!.greek),
    canAdvance: !paused && (Boolean(result) || selected.length > 0),
    onAdvance: () => (result ? next() : verify()),
    paused,
  });

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="burgundy">
              Família {roundIdx + 1}/{rounds.length}
            </Pill>
            {rematchCount > 0 && <Pill tone="gold">Foco nos erros</Pill>}
          </>
        }
        current={roundIdx}
        total={rounds.length}
        score={score}
      />

      <div className="hidden md:flex justify-end">
        <KeyboardHintBar />
      </div>

      <Card className="p-4 sm:p-5 space-y-3.5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            Raiz grega · «{round.meaning}»
          </p>
          <h2 lang="grc" className="font-greek font-bold text-fg mt-0.5" style={{ fontSize: `${(2.25 * greekMult).toFixed(2)}rem` }}>
            {round.root}
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Selecione <strong className="text-fg">todos</strong> os derivados (+20 cada, −15 por falso cognato) e prima Verificar.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {round.candidates.map((c, idx) => {
            const isSel = selected.includes(c.greek);
            let state: 'idle' | 'selected' | 'correct' | 'wrong' | 'dimmed' = isSel ? 'selected' : 'idle';
            let badge: string | undefined;
            if (result) {
              if (c.isDerivative && isSel) state = 'correct';
              else if (c.isDerivative && !isSel) {
                state = 'idle';
                badge = 'Ficou de fora';
              } else if (!c.isDerivative && isSel) state = 'wrong';
              else state = 'dimmed';
            }
            return (
              <div key={c.greek} className="relative">
                <GameOptionButton
                  disabled={Boolean(result) || paused}
                  onClick={() => toggle(c.greek)}
                  state={state}
                  keyIndex={idx}
                  greek
                  fontRem={1.45}
                  ariaLabel={`${c.greek}, ${c.gloss}${isSel ? ', selecionada' : ''}`}
                  className={`!min-h-[4.75rem] !px-2 ${badge ? '!border-dashed !border-success/70 !text-success dark:!text-emerald-300' : ''}`}
                  sublabel={<span className="font-sans">{c.gloss}</span>}
                >
                  {c.greek}
                </GameOptionButton>
                {badge && (
                  <span className="mt-0.5 block text-center text-[10px] font-bold text-success dark:text-emerald-300">
                    {badge}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {result ? (
          <GameFeedback
            ok={result.isPerfect}
            okTitle={`Família completa! ${result.hits.length}/${valid.length}`}
            missTitle={`${result.hits.length}/${valid.length} derivados encontrados`}
            speakText={valid.join(', ')}
            pointsLabel={`+${lastDelta} pts`}
            explanation={
              <div className="space-y-1">
                <p>
                  <strong>Derivados de <span className="font-greek">{round.root}</span>:</strong>{' '}
                  <span lang="grc" className="font-greek text-base">{valid.join(' · ')}</span>
                </p>
                {result.falsePositives.length > 0 && (
                  <p>
                    <strong>Não derivam desta raiz:</strong>{' '}
                    <span lang="grc" className="font-greek text-base">{result.falsePositives.join(' · ')}</span>
                  </p>
                )}
              </div>
            }
            nextLabel={roundIdx + 1 >= rounds.length ? 'Concluir partida' : 'Próxima raiz'}
            onNext={next}
          />
        ) : (
          <div className="flex justify-end pt-1">
            <PrimaryButton onClick={verify} disabled={selected.length === 0 || paused} className="w-full sm:w-auto">
              Verificar família ({selected.length})
            </PrimaryButton>
          </div>
        )}
      </Card>
    </div>
  );
}
