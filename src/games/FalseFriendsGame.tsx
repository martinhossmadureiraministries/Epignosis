import { useMemo, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { GreekRichText } from '../components/GreekRichText';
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
import { Card, Pill } from '../components/ui/primitives';
import { FALSE_FRIENDS_ROUNDS } from '../data/expandedGamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { audioService } from '../native/audio';
import type { GameComponentProps, GameMistake } from './types';

const SESSION_SIZE = 8;

export default function FalseFriendsGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('a4');
  const greekMult = useGreekScaleMultiplier();
  const missedStrongs = useMemo(() => readRematchStrongs('a4'), []);
  const { rounds, rematchCount } = useMemo(
    () =>
      prioritizeRematch(
        sampleDeterministic(FALSE_FRIENDS_ROUNDS, FALSE_FRIENDS_ROUNDS.length, sessionSeed).slice(0, SESSION_SIZE),
        missedStrongs,
        (r) => r.strongs,
      ),
    [sessionSeed, missedStrongs],
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const finishedRef = useRef(false);

  const round = rounds[roundIdx]!;
  const checked = picked !== null;
  const ok = picked === round.correctIndex;

  const choose = (idx: number) => {
    if (checked || paused || finishedRef.current) return;
    setPicked(idx);
    const isOk = idx === round.correctIndex;
    playAnswerFeedback(isOk);
    if (isOk) {
      const delta = 35 + Math.min(15, streak * 5);
      setLastDelta(delta);
      setScore((s) => s + delta);
      setStreak((k) => k + 1);
    } else {
      setLastDelta(0);
      setStreak(0);
      mistakesRef.current.push({
        ...(round.strongs ? { strongs: round.strongs } : {}),
        topic: 'lexico',
        prompt: `Falso amigo ${round.lemma} (${round.ref}): ${round.options[round.correctIndex]}`,
      });
    }
  };

  const next = () => {
    if (!checked || finishedRef.current) return;
    if (roundIdx + 1 >= rounds.length) {
      finishedRef.current = true;
      audioService.sfx('win');
      onFinish(score, mistakesRef.current);
      return;
    }
    setRoundIdx((i) => i + 1);
    setPicked(null);
  };

  useGameKeyboard({
    optionCount: round.options.length,
    canPick: !checked && !paused,
    onPick: choose,
    canAdvance: checked && !paused,
    onAdvance: next,
    paused,
  });

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="burgundy">
              Armadilha {roundIdx + 1}/{rounds.length} · {round.ref}
            </Pill>
            {rematchCount > 0 && <Pill tone="gold">Foco nos erros</Pill>}
          </>
        }
        current={roundIdx}
        total={rounds.length}
        score={score}
        streak={streak}
      />

      <KeyboardHintBar />

      <Card className="p-4 sm:p-5 space-y-3.5">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            <AlertTriangle className="h-3.5 w-3.5" /> Exegese sem atalhos
          </p>
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h2 lang="grc" className="font-greek font-bold text-fg" style={{ fontSize: `${(2 * greekMult).toFixed(2)}rem` }}>
              {round.lemma}
            </h2>
            {round.strongs && <span className="font-mono text-[11px] text-muted">{round.strongs}</span>}
          </div>
          <p className="text-[15px] font-medium text-fg leading-relaxed">
            <GreekRichText text={round.prompt} />
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {round.options.map((opt, idx) => {
            let state: 'idle' | 'correct' | 'wrong' | 'dimmed' = 'idle';
            if (checked) {
              if (round.correctIndex === idx) state = 'correct';
              else if (picked === idx) state = 'wrong';
              else state = 'dimmed';
            }
            return (
              <GameOptionButton
                key={idx}
                disabled={checked || paused}
                onClick={() => choose(idx)}
                state={state}
                keyIndex={idx}
                className="!text-left !px-3.5"
              >
                <GreekRichText text={opt} />
              </GameOptionButton>
            );
          })}
        </div>

        {checked && (
          <GameFeedback
            ok={ok}
            okTitle="Desviou da armadilha!"
            missTitle="Armadilha clássica — sentido exato:"
            correctText={round.options[round.correctIndex]}
            correctIsGreek={false}
            speakText={round.lemma}
            pointsLabel={ok ? `+${lastDelta} pts` : '0 pts'}
            explanation={round.explanation}
            nextLabel={roundIdx + 1 >= rounds.length ? 'Terminar' : 'Próxima armadilha'}
            onNext={next}
          />
        )}
      </Card>
    </div>
  );
}
