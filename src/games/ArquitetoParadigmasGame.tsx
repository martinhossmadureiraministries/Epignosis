import { Columns3, Flame, Volume2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { PARADIGM_ROUNDS } from '../data/phase12GamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { getParadigmAnswer, nextStreak, roundPoints, uniqueOptions } from '../lib/phase12GamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { ttsAdapter } from '../native/tts';
import type { GameComponentProps, GameMistake } from './types';

const SESSION_SIZE = 7;

export default function ArquitetoParadigmasGame({ onFinish, paused = false }: GameComponentProps) {
  const { settings } = useSettings();
  const sessionSeed = useSessionSeed('b3');
  const rounds = useMemo(
    () =>
      sampleDeterministic(PARADIGM_ROUNDS, SESSION_SIZE, sessionSeed).map((r, i) => {
        const answer = getParadigmAnswer(r);
        const opts = uniqueOptions(answer, r.distractors);
        return {
          ...r,
          answer,
          options: sampleDeterministic(opts, opts.length, sessionSeed + i * 23),
        };
      }),
    [sessionSeed],
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);

  const round = rounds[roundIdx]!;
  const checked = picked !== null;
  const ok = picked === round.answer;

  const choose = (opt: string) => {
    if (checked || paused) return;
    setPicked(opt);
    if (opt === round.answer) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
  };

  const next = () => {
    if (!checked) return;
    const finalScore = score + roundPoints(ok, streak, 40);
    if (!ok) {
      mistakesRef.current.push({
        strongs: round.strongs,
        topic: round.declension === '3ª Declinação' ? 'decl-3' : 'decl-12',
        prompt: `${round.noun} (${round.declension}): ${round.targetCase} ${round.targetNumber} → ${round.answer}`,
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
          <Pill tone="burgundy">Planta {roundIdx + 1}/{rounds.length}</Pill>
          <Pill tone="neutral">{round.declension}</Pill>
          {streak >= 2 && (
            <Pill tone="gold">
              <Flame className="h-3 w-3" /> {streak}
            </Pill>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={rounds.length} />

      <div className="rounded-2xl border border-line bg-card shadow-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold inline-flex items-center gap-1.5">
              <Columns3 className="h-3.5 w-3.5" /> Reconstrua a célula em falta
            </p>
            <div className="flex items-baseline gap-2.5 mt-1 flex-wrap">
              <h2 lang="grc" className="font-greek text-3xl font-bold text-fg">{round.noun}</h2>
              <span className="text-sm text-muted">«{round.gloss}» · {round.strongs}</span>
              <button
                type="button"
                aria-label={`Ouvir ${round.noun}`}
                onClick={() => void ttsAdapter.speak({ text: round.noun, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
                className="h-8 w-8 rounded-lg border border-line text-burgundy dark:text-gold inline-flex items-center justify-center"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-muted mt-0.5">{round.gender}</p>
          </div>
          <Pill tone="gold">Complete a pedra angular</Pill>
        </div>

        {/* Tabela do paradigma com célula-alvo */}
        <div className="overflow-x-auto thin-scrollbar -mx-1 px-1">
          <table className="w-full table-fixed border-separate border-spacing-1 text-center">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-muted font-bold">
                <th className="w-[27%] py-1 text-left px-1">Caso</th>
                <th className="w-[36.5%] py-1">Singular</th>
                <th className="w-[36.5%] py-1">Plural</th>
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
                        className={`rounded-xl px-1 py-1.5 sm:px-2 sm:py-2 font-greek text-lg sm:text-2xl border transition-colors break-words ${
                          isTarget
                            ? checked
                              ? ok
                                ? 'border-success bg-success-soft font-bold text-success dark:bg-emerald-900/40 dark:text-emerald-100'
                                : 'border-danger bg-danger-soft font-bold text-danger dark:bg-red-950/40 dark:text-red-200'
                              : 'border-dashed border-burgundy/60 dark:border-gold/70 bg-gold/10 font-bold text-burgundy dark:text-gold'
                            : 'border-line/60 bg-card-alt/25 text-fg'
                        }`}
                      >
                        {isTarget ? (checked ? round.answer : <span className="font-sans text-[11px] sm:text-xs font-bold">{cell.caseLabel} · {num === 'singular' ? 'sg.' : 'pl.'} ?</span>) : cell[num]}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {round.options.map((opt) => {
            const isSel = picked === opt;
            const isCorrect = opt === round.answer;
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
                className={`min-h-14 rounded-xl border-2 px-2.5 py-2 font-greek text-xl sm:text-2xl font-bold transition-colors ${cls}`}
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
            <p className="font-bold">{ok ? 'Paradigma sólido!' : 'Reveja a terminação:'}</p>
            <p className="leading-relaxed">{round.rule}</p>
            <div className="flex justify-end pt-1">
              <PrimaryButton onClick={next}>
                {roundIdx + 1 < rounds.length ? 'Próxima planta →' : 'Concluir paradigmas'}
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
