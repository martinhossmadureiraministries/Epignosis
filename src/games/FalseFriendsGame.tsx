import { useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';
import { Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import { FALSE_FRIENDS_ROUNDS } from '../data/expandedGamesData';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { useSessionSeed } from '../hooks/useSessionSeed';
import type { GameComponentProps, GameMistake } from './types';

const SESSION_SIZE = 8;

export default function FalseFriendsGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('a4');
  const rounds = useMemo(
    () => sampleDeterministic(FALSE_FRIENDS_ROUNDS, SESSION_SIZE, sessionSeed),
    [sessionSeed],
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);

  const round = rounds[roundIdx]!;
  const checked = picked !== null;
  const ok = picked === round.correctIndex;

  const choose = (idx: number) => {
    if (checked || paused) return;
    setPicked(idx);
    if (idx === round.correctIndex) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
  };

  const next = () => {
    if (picked === null) return;
    const delta = ok ? 35 : 0;
    if (!ok) {
      mistakesRef.current.push({
        ...(round.strongs ? { strongs: round.strongs } : {}),
        prompt: `Falso amigo ${round.lemma} (${round.ref}): ${round.options[round.correctIndex]}`,
      });
    }
    const finalScore = score + delta;
    if (roundIdx + 1 >= rounds.length) {
      onFinish(finalScore, mistakesRef.current);
      return;
    }
    setScore(finalScore);
    setRoundIdx((i) => i + 1);
    setPicked(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Pill tone="burgundy">
          Armadilha {roundIdx + 1}/{rounds.length} · {round.ref}
        </Pill>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={rounds.length} />

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-4">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            <AlertTriangle className="h-3.5 w-3.5" /> Exegese sem atalhos
          </p>
          <h2 className="font-greek text-3xl font-bold text-fg">{round.lemma}</h2>
          <p className="text-base font-medium text-fg leading-relaxed">{round.prompt}</p>
        </div>

        <div className="space-y-2.5">
          {round.options.map((opt, idx) => {
            const isSel = picked === idx;
            const isCorrect = round.correctIndex === idx;
            let cls = 'border-line bg-card text-fg hover:border-burgundy/50 dark:hover:border-gold/60';
            if (checked) {
              if (isCorrect) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
              else if (isSel) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
              else cls = 'border-line bg-card opacity-50 text-muted';
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={checked || paused}
                onClick={() => choose(idx)}
                className={`w-full rounded-xl border-2 p-3.5 text-left text-sm font-medium leading-relaxed transition-colors ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {checked && (
          <div
            className={`rounded-xl border p-4 text-sm space-y-1.5 ${
              ok
                ? 'border-success/30 bg-success-soft text-success dark:bg-emerald-950/40 dark:text-emerald-100'
                : 'border-gold/40 bg-gold/15 text-fg'
            }`}
          >
            <p className="font-bold inline-flex items-center gap-1.5">
              {ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              {ok ? 'Desviou da armadilha! +35 pts' : 'Armadilha clássica — leia a nota exegética:'}
            </p>
            <p className="text-fg/90 dark:text-parchment/90 leading-relaxed">{round.explanation}</p>
          </div>
        )}

        <div className="flex justify-end">
          <PrimaryButton disabled={!checked} onClick={next}>
            {roundIdx + 1 >= rounds.length ? 'Terminar' : 'Próxima armadilha'}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
