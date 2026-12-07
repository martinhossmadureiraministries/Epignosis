import { useMemo, useRef, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import { INTRUDER_ROUNDS, type IntruderForm } from '../data/expandedGamesData';
import { decodeMorphCode } from '../lib/morphGntParser';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { useSessionSeed } from '../hooks/useSessionSeed';
import type { GameComponentProps, GameMistake } from './types';

const SESSION_SIZE = 8;

export default function IntruderGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('b2');
  const rounds = useMemo(
    () => sampleDeterministic(INTRUDER_ROUNDS, SESSION_SIZE, sessionSeed),
    [sessionSeed],
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);

  const round = rounds[roundIdx]!;
  const shuffledForms = useMemo(
    () => sampleDeterministic(round.forms, 4, 733 + roundIdx * 91),
    [round, roundIdx],
  );
  const intruderSurface = round.forms[round.intruderIndex]!.surface;
  const checked = picked !== null;
  const ok = picked !== null && shuffledForms[picked]!.surface === intruderSurface;

  const choose = (idx: number) => {
    if (checked || paused) return;
    setPicked(idx);
    if (shuffledForms[idx]!.surface === intruderSurface) {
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
        ...(round.strongsFocus ? { strongs: round.strongsFocus } : {}),
        prompt: `Intruso (${round.criterion}): ${intruderSurface} — ${round.forms[round.intruderIndex]!.note}`,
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

  const analysisOf = (form: IntruderForm): string => {
    const posCode = form.morphCode.split('-')[0]!;
    return decodeMorphCode(posCode, form.morphCode);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Pill tone="burgundy">
          Paradigma {roundIdx + 1}/{rounds.length}
        </Pill>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={rounds.length} />

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-4">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            <Search className="h-3.5 w-3.5" /> Três partilham a análise; uma é intrusa
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-fg leading-snug">
            Qual forma <span className="underline decoration-gold decoration-2 underline-offset-4">não</span> pode ser:{' '}
            {round.criterion}?
          </h2>
          <p className="text-xs text-muted">Todas as formas abaixo ocorrem realmente no Novo Testamento (SBLGNT).</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {shuffledForms.map((form, idx) => {
            const isIntruder = form.surface === intruderSurface;
            const isSel = picked === idx;
            let cls = 'border-line bg-card text-fg hover:border-burgundy/50 dark:hover:border-gold/60';
            if (checked) {
              if (isIntruder) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
              else if (isSel) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
              else cls = 'border-line bg-card opacity-65 text-fg';
            }
            return (
              <button
                key={form.surface}
                type="button"
                disabled={checked || paused}
                onClick={() => choose(idx)}
                className={`min-h-[92px] rounded-xl border-2 p-3 text-center transition-colors ${cls}`}
              >
                <span className="block font-greek text-3xl font-bold leading-snug">{form.surface}</span>
                <span className="block font-greek text-xs mt-1 opacity-75">{form.lemma}</span>
                {checked && (
                  <span className="block font-mono text-[10px] mt-1.5 opacity-85">{form.morphCode}</span>
                )}
              </button>
            );
          })}
        </div>

        {checked && (
          <div
            className={`rounded-xl border p-4 text-sm space-y-2 ${
              ok
                ? 'border-success/30 bg-success-soft text-success dark:bg-emerald-950/40 dark:text-emerald-100'
                : 'border-gold/40 bg-gold/15 text-fg'
            }`}
          >
            <p className="font-bold inline-flex items-center gap-1.5">
              {ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              {ok ? 'Intruso capturado! +35 pts' : `O intruso era ${intruderSurface}.`}
            </p>
            <p className="text-fg/90 dark:text-parchment/90 leading-relaxed">{round.explanation}</p>
            <ul className="space-y-1 pt-1 border-t border-line/50 text-xs text-fg/90 dark:text-parchment/90">
              {round.forms.map((fm) => (
                <li key={fm.surface}>
                  <span className="font-greek font-bold">{fm.surface}</span> — {analysisOf(fm)} ({fm.lemma})
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-end">
          <PrimaryButton disabled={!checked} onClick={next}>
            {roundIdx + 1 >= rounds.length ? 'Terminar' : 'Próximo paradigma'}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
