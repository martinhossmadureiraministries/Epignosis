import { Columns3, Volume2 } from 'lucide-react';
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
import { PARADIGM_ROUNDS } from '../data/phase12GamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { getParadigmAnswer, roundPoints, uniqueOptions } from '../lib/phase12GamesLogic';
import { audioService } from '../native/audio';
import { ttsAdapter } from '../native/tts';
import type { GameComponentProps, GameMistake } from './types';

const SESSION_SIZE = 7;

export default function ArquitetoParadigmasGame({ onFinish, paused = false }: GameComponentProps) {
  const { settings } = useSettings();
  const greekMult = useGreekScaleMultiplier();
  const sessionSeed = useSessionSeed('b3');
  const missedStrongs = useMemo(() => readRematchStrongs('b3'), []);
  const { rounds, rematchCount } = useMemo(() => {
    const sampled = sampleDeterministic(PARADIGM_ROUNDS, PARADIGM_ROUNDS.length, sessionSeed).map((r, i) => {
      const answer = getParadigmAnswer(r);
      const opts = uniqueOptions(answer, r.distractors);
      return {
        ...r,
        answer,
        options: sampleDeterministic(opts, opts.length, sessionSeed + i * 23),
      };
    });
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
  const ok = picked === round.answer;

  const choose = (opt: string) => {
    if (checked || paused || finishedRef.current) return;
    setPicked(opt);
    const isOk = opt === round.answer;
    playAnswerFeedback(isOk);
    if (isOk) {
      const delta = roundPoints(true, streak, 40);
      setLastDelta(delta);
      setScore((s) => s + delta);
      setStreak((k) => k + 1);
    } else {
      setLastDelta(0);
      setStreak(0);
      mistakesRef.current.push({
        strongs: round.strongs,
        topic: round.declension === '3ª Declinação' ? 'decl-3' : 'decl-12',
        prompt: `${round.noun} (${round.declension}): ${round.targetCase} ${round.targetNumber} → ${round.answer}`,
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
            <Pill tone="burgundy">Planta {roundIdx + 1}/{rounds.length}</Pill>
            <span className="hidden sm:inline"><Pill tone="neutral">{round.declension}</Pill></span>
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
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold inline-flex items-center gap-1.5">
            <Columns3 className="h-3.5 w-3.5" /> Reconstrua a célula em falta
          </p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <h2 lang="grc" className="font-greek font-bold text-fg" style={{ fontSize: `${(1.85 * greekMult).toFixed(2)}rem` }}>
              {round.noun}
            </h2>
            <span className="text-xs text-muted">«{round.gloss}» · {round.strongs} · {round.gender}</span>
            <button
              type="button"
              aria-label={`Ouvir ${round.noun}`}
              onClick={() => void ttsAdapter.speak({ text: round.noun, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
              className="h-9 w-9 rounded-lg border border-line text-burgundy dark:text-gold inline-flex items-center justify-center"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto thin-scrollbar -mx-1 px-1">
          <table className="w-full table-fixed border-separate border-spacing-1 text-center">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-muted font-bold">
                <th className="w-[24%] py-1 text-left px-1">Caso</th>
                <th className="w-[38%] py-1">Singular</th>
                <th className="w-[38%] py-1">Plural</th>
              </tr>
            </thead>
            <tbody>
              {round.table.map((cell) => (
                <tr key={cell.caseCode}>
                  <th scope="row" className="text-left text-[11px] sm:text-xs font-semibold text-muted px-1 py-1">
                    {cell.caseLabel}
                  </th>
                  {(['singular', 'plural'] as const).map((num) => {
                    const isTarget = cell.caseCode === round.targetCase && num === round.targetNumber;
                    return (
                      <td
                        key={num}
                        style={{ fontSize: `${(1.3 * greekMult).toFixed(2)}rem` }}
                        className={`rounded-xl px-1 py-1.5 sm:px-2 font-greek border transition-colors break-words leading-snug ${
                          isTarget
                            ? checked
                              ? ok
                                ? 'border-success bg-success-soft font-bold text-success dark:bg-emerald-900/40 dark:text-emerald-100'
                                : 'border-danger bg-danger-soft font-bold text-danger dark:bg-red-950/40 dark:text-red-200'
                              : 'border-dashed border-burgundy/60 dark:border-gold/70 bg-gold/10 font-bold text-burgundy dark:text-gold'
                            : 'border-line/60 bg-card-alt/25 text-fg'
                        }`}
                      >
                        {isTarget ? (
                          checked ? (
                            round.answer
                          ) : (
                            <span className="font-sans text-[10px] sm:text-xs font-bold">
                              {cell.caseLabel} · {num === 'singular' ? 'sg.' : 'pl.'} ?
                            </span>
                          )
                        ) : (
                          cell[num]
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {round.options.map((opt, i) => {
            let state: 'idle' | 'correct' | 'wrong' | 'dimmed' = 'idle';
            if (checked) {
              if (opt === round.answer) state = 'correct';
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
                fontRem={1.5}
                className="!font-bold !min-h-[3.25rem] !px-2"
              >
                {opt}
              </GameOptionButton>
            );
          })}
        </div>

        {checked && (
          <GameFeedback
            ok={ok}
            okTitle="Paradigma sólido!"
            missTitle="Reveja a terminação:"
            correctText={round.answer}
            speakText={round.answer}
            pointsLabel={ok ? `+${lastDelta} pts` : '0 pts'}
            explanation={round.rule}
            nextLabel={roundIdx + 1 < rounds.length ? 'Próxima planta' : 'Concluir paradigmas'}
            onNext={next}
          />
        )}
      </Card>
    </div>
  );
}
