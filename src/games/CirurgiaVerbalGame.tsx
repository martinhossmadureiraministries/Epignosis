import { ArrowRight, Stethoscope, Volume2 } from 'lucide-react';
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
import { Card, Pill } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { VERBAL_SURGERY_ROUNDS } from '../data/phase12GamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { roundPoints, uniqueOptions } from '../lib/phase12GamesLogic';
import { audioService } from '../native/audio';
import { ttsAdapter } from '../native/tts';
import type { GameComponentProps, GameMistake } from './types';

const SESSION_SIZE = 8;

export default function CirurgiaVerbalGame({ onFinish, paused = false }: GameComponentProps) {
  const { settings } = useSettings();
  const greekMult = useGreekScaleMultiplier();
  const sessionSeed = useSessionSeed('b1');
  const missedStrongs = useMemo(() => readRematchStrongs('b1'), []);
  const { rounds, rematchCount } = useMemo(() => {
    const sampled = sampleDeterministic(VERBAL_SURGERY_ROUNDS, VERBAL_SURGERY_ROUNDS.length, sessionSeed).map(
      (r, i) => ({
        ...r,
        options: sampleDeterministic(uniqueOptions(r.correct, r.distractors), 4, sessionSeed + i * 17),
      }),
    );
    const prio = prioritizeRematch(sampled, missedStrongs, (r) => r.strongs);
    return { rounds: prio.rounds.slice(0, SESSION_SIZE), rematchCount: Math.min(SESSION_SIZE, prio.rematchCount) };
  }, [sessionSeed, missedStrongs]);

  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const finishedRef = useRef(false);

  const round = rounds[roundIdx]!;
  const checked = picked !== null;
  const ok = picked === round.correct;

  const choose = (opt: string) => {
    if (checked || paused || finishedRef.current) return;
    setPicked(opt);
    const isOk = opt === round.correct;
    playAnswerFeedback(isOk);
    if (isOk) {
      const delta = roundPoints(true, streak, 35);
      setLastDelta(delta);
      setScore((s) => s + delta);
      setStreak((k) => k + 1);
    } else {
      setLastDelta(0);
      setStreak(0);
      mistakesRef.current.push({
        strongs: round.strongs,
        prompt: `${round.lemma}: ${round.operation} → ${round.correct}`,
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
    optionCount: 4,
    canPick: !checked && !paused,
    onPick: (i) => choose(round.options[i]!),
    canAdvance: checked && !paused,
    onAdvance: next,
    paused,
  });

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="burgundy">Operação {roundIdx + 1}/{rounds.length}</Pill>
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
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
          <Stethoscope className="h-4 w-4" /> Mesa de cirurgia morfológica · {round.strongs}
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 rounded-2xl border border-line bg-card-alt/25 p-3 sm:p-4">
          <div className="text-center sm:text-left min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Forma-base</p>
            <div className="flex items-center justify-center sm:justify-start gap-1 mt-0.5">
              <span lang="grc" className="font-greek font-bold text-fg break-words" style={{ fontSize: `${(1.75 * greekMult).toFixed(2)}rem` }}>
                {round.baseForm}
              </span>
              <button
                type="button"
                aria-label={`Ouvir ${round.baseForm}`}
                onClick={() => void ttsAdapter.speak({ text: round.baseForm, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
                className="h-9 w-9 shrink-0 rounded-lg text-muted hover:text-burgundy dark:hover:text-gold inline-flex items-center justify-center"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
            <p className="text-[11px] text-muted mt-0.5 leading-tight">{round.baseLabel}</p>
          </div>
          <ArrowRight className="h-5 w-5 text-burgundy dark:text-gold mx-auto shrink-0" />
          <div className="text-center sm:text-right min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">Operação exigida</p>
            <p className="text-[13px] sm:text-sm font-bold text-fg mt-1 leading-snug">{round.targetLabel}</p>
            <p className="text-[11px] text-muted mt-0.5">
              de <span lang="grc" className="font-greek">{round.lemma}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
          {round.options.map((opt, i) => {
            let state: 'idle' | 'correct' | 'wrong' | 'dimmed' = 'idle';
            if (checked) {
              if (opt === round.correct) state = 'correct';
              else if (picked === opt) state = 'wrong';
              else state = 'dimmed';
            }
            return (
              <GameOptionButton
                key={opt}
                disabled={checked || paused}
                onClick={() => choose(opt)}
                state={state}
                keyIndex={i}
                greek
                fontRem={1.75}
                className="!font-bold !min-h-[3.75rem] !px-2"
              >
                {opt}
              </GameOptionButton>
            );
          })}
        </div>

        {checked && (
          <GameFeedback
            ok={ok}
            okTitle="Cirurgia precisa!"
            missTitle="Forma correta:"
            correctText={round.correct}
            speakText={round.correct}
            pointsLabel={ok ? `+${lastDelta} pts` : '0 pts'}
            explanation={round.scalpelNote}
            nextLabel={roundIdx + 1 < rounds.length ? 'Próxima operação' : 'Fechar mesa de cirurgia'}
            onNext={next}
          />
        )}
      </Card>
    </div>
  );
}
