import { GreekRichText } from '../components/GreekRichText';
import { useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import {
  GameFeedback,
  GameHud,
  GameOptionButton,
  KeyboardHintBar,
  playAnswerFeedback,
  prioritizeRematch,
  readRematchStrongs,
  useGameKeyboard,
} from '../components/game/GameUi';
import { Card, Pill } from '../components/ui/primitives';
import { INTRUDER_ROUNDS, type IntruderForm } from '../data/expandedGamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { decodeMorphCode } from '../lib/morphGntParser';
import { audioService } from '../native/audio';
import type { GameComponentProps, GameMistake } from './types';

const SESSION_SIZE = 8;

export default function IntruderGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('b2');
  const missedStrongs = useMemo(() => readRematchStrongs('b2'), []);
  const { rounds, rematchCount } = useMemo(
    () =>
      prioritizeRematch(
        sampleDeterministic(INTRUDER_ROUNDS, SESSION_SIZE, sessionSeed),
        missedStrongs,
        (r) => r.strongsFocus,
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
  const shuffledForms = useMemo(
    () => sampleDeterministic(round.forms, 4, 733 + roundIdx * 91),
    [round, roundIdx],
  );
  const intruderSurface = round.forms[round.intruderIndex]!.surface;
  const checked = picked !== null;
  const ok = picked !== null && shuffledForms[picked]!.surface === intruderSurface;

  const choose = (idx: number) => {
    if (checked || paused || finishedRef.current) return;
    setPicked(idx);
    const isOk = shuffledForms[idx]!.surface === intruderSurface;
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
        ...(round.strongsFocus ? { strongs: round.strongsFocus } : {}),
        prompt: `Intruso (${round.criterion}): ${intruderSurface} — ${round.forms[round.intruderIndex]!.note}`,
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
    onPick: choose,
    canAdvance: checked && !paused,
    onAdvance: next,
    paused,
  });

  const analysisOf = (form: IntruderForm): string => {
    const posCode = form.morphCode.split('-')[0]!;
    return decodeMorphCode(posCode, form.morphCode);
  };

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="burgundy">Paradigma {roundIdx + 1}/{rounds.length}</Pill>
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
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            <Search className="h-3.5 w-3.5" /> Três partilham a análise; uma é intrusa
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-fg leading-snug">
            Qual forma <span className="underline decoration-gold decoration-2 underline-offset-4">não</span> pode ser:{' '}
            {round.criterion}?
          </h2>
          <p className="text-xs text-muted">Todas as formas ocorrem realmente no NT (SBLGNT).</p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
          {shuffledForms.map((form, idx) => {
            const isIntruder = form.surface === intruderSurface;
            let state: 'idle' | 'correct' | 'wrong' | 'dimmed' = 'idle';
            if (checked) {
              if (isIntruder) state = 'correct';
              else if (picked === idx) state = 'wrong';
              else state = 'dimmed';
            }
            return (
              <GameOptionButton
                key={form.surface}
                disabled={checked || paused}
                onClick={() => choose(idx)}
                state={state}
                keyIndex={idx}
                greek
                fontRem={1.85}
                className="!min-h-[5rem] !font-bold !px-2"
                sublabel={
                  <>
                    <span className="font-greek text-xs">{form.lemma}</span>
                    {checked && <span className="block font-mono text-[10px] mt-0.5">{form.morphCode}</span>}
                  </>
                }
              >
                {form.surface}
              </GameOptionButton>
            );
          })}
        </div>

        {checked && (
          <GameFeedback
            ok={ok}
            okTitle="Intruso capturado!"
            missTitle="O intruso era"
            correctText={intruderSurface}
            speakText={intruderSurface}
            pointsLabel={ok ? `+${lastDelta} pts` : '0 pts'}
            explanation={
              <div className="space-y-2">
                <p><GreekRichText text={round.explanation} /></p>
                <ul className="space-y-1 pt-1.5 border-t border-line/50 text-xs">
                  {round.forms.map((fm) => (
                    <li key={fm.surface}>
                      <span lang="grc" className="font-greek font-bold text-sm">{fm.surface}</span> — {analysisOf(fm)} (
                      <span lang="grc" className="font-greek">{fm.lemma}</span>)
                    </li>
                  ))}
                </ul>
              </div>
            }
            nextLabel={roundIdx + 1 >= rounds.length ? 'Terminar' : 'Próximo paradigma'}
            onNext={next}
          />
        )}
      </Card>
    </div>
  );
}
