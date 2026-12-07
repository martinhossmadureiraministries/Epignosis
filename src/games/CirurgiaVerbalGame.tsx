import { ArrowRight, Flame, Stethoscope, Volume2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { VERBAL_SURGERY_ROUNDS } from '../data/phase12GamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { nextStreak, roundPoints, uniqueOptions } from '../lib/phase12GamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { ttsAdapter } from '../native/tts';
import type { GameComponentProps, GameMistake } from './types';

const SESSION_SIZE = 8;

export default function CirurgiaVerbalGame({ onFinish, paused = false }: GameComponentProps) {
  const { settings } = useSettings();
  const sessionSeed = useSessionSeed('b1');
  const rounds = useMemo(
    () =>
      sampleDeterministic(VERBAL_SURGERY_ROUNDS, SESSION_SIZE, sessionSeed).map((r, i) => ({
        ...r,
        options: sampleDeterministic(uniqueOptions(r.correct, r.distractors), 4, sessionSeed + i * 17),
      })),
    [sessionSeed],
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);

  const round = rounds[roundIdx]!;
  const checked = picked !== null;
  const ok = picked === round.correct;

  const choose = (opt: string) => {
    if (checked || paused) return;
    setPicked(opt);
    if (opt === round.correct) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
  };

  const next = () => {
    if (!checked) return;
    const finalScore = score + roundPoints(ok, streak, 35);
    if (!ok) {
      mistakesRef.current.push({
        strongs: round.strongs,
        prompt: `${round.lemma}: ${round.operation} → ${round.correct}`,
      });
    }
    if (roundIdx + 1 >= rounds.length) {
      onFinish(finalScore, mistakesRef.current);
      return;
    }
    setScore(finalScore);
    setStreak(nextStreak(ok, streak));
    setRoundIdx((i) => i + 1);
    setPicked(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Pill tone="burgundy">Operação {roundIdx + 1}/{rounds.length}</Pill>
          {streak >= 2 && (
            <Pill tone="gold">
              <Flame className="h-3 w-3" /> {streak} seguidas
            </Pill>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={rounds.length} />

      <div className="rounded-2xl border border-line bg-card shadow-card p-4 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
          <Stethoscope className="h-4 w-4" /> Mesa de cirurgia morfológica · {round.strongs}
        </div>

        {/* Antes → Operação → Resultado */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl border border-line bg-card-alt/25 p-4">
          <div className="text-center sm:text-left">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Forma-base</p>
            <div className="flex items-center justify-center sm:justify-start gap-2 mt-0.5">
              <span lang="grc" className="font-greek text-3xl font-bold text-fg">{round.baseForm}</span>
              <button
                type="button"
                aria-label={`Ouvir ${round.baseForm}`}
                onClick={() => void ttsAdapter.speak({ text: round.baseForm, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
                className="h-8 w-8 rounded-lg text-muted hover:text-burgundy dark:hover:text-gold inline-flex items-center justify-center"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
            <p className="text-[11px] text-muted mt-0.5">{round.baseLabel}</p>
          </div>
          <ArrowRight className="h-5 w-5 text-burgundy dark:text-gold mx-auto rotate-90 sm:rotate-0 shrink-0" />
          <div className="text-center sm:text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">Operação exigida</p>
            <p className="text-sm font-bold text-fg mt-1 leading-snug">{round.targetLabel}</p>
            <p className="text-[11px] text-muted mt-0.5">de <span className="font-greek">{round.lemma}</span></p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {round.options.map((opt) => {
            const isSel = picked === opt;
            const isCorrect = opt === round.correct;
            let cls = 'border-line bg-elevated/50 text-fg hover:border-burgundy/50 dark:hover:border-gold/60';
            if (checked) {
              if (isCorrect) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
              else if (isSel) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
              else cls = 'border-line bg-card opacity-45 text-muted';
            }
            return (
              <button
                key={opt}
                type="button"
                disabled={checked || paused}
                onClick={() => choose(opt)}
                className={`min-h-16 rounded-xl border-2 px-3 py-2.5 font-greek text-2xl sm:text-3xl font-bold transition-colors ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {checked && (
          <div
            className={`rounded-xl border p-4 text-sm space-y-2 animate-pop-in ${
              ok
                ? 'border-success/30 bg-success-soft/70 text-fg dark:bg-emerald-950/35 dark:text-emerald-100'
                : 'border-gold/45 bg-gold/10 text-fg'
            }`}
          >
            <p className="font-bold">
              {ok ? 'Cirurgia precisa!' : <>Forma correta: <span className="font-greek text-lg">{round.correct}</span></>}
            </p>
            <p className="leading-relaxed">{round.scalpelNote}</p>
            <div className="flex justify-end pt-1">
              <PrimaryButton onClick={next}>
                {roundIdx + 1 < rounds.length ? 'Próxima operação →' : 'Fechar mesa de cirurgia'}
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
