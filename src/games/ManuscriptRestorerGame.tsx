import { useMemo, useRef, useState } from 'react';
import { Check, FileText, X } from 'lucide-react';
import { Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import gamePackJson from '../data/generated/ntGamePack.json';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { useSessionSeed } from '../hooks/useSessionSeed';
import type { GameComponentProps, GameMistake } from './types';

interface LacunaRound {
  id: string;
  ref: string;
  verseId: string;
  syntaxTag: string;
  explanationPt: string;
  strongs: string;
  contextBefore: string[];
  contextAfter: string[];
  correct: string;
  distractors: [string, string, string];
  parsingLabel: string;
  fullGreek: string;
}

const ALL_LACUNAE = (gamePackJson as unknown as { lacunae: LacunaRound[] }).lacunae;
const SESSION_SIZE = 10;

export default function ManuscriptRestorerGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('d1');
  const rounds = useMemo(
    () => sampleDeterministic(ALL_LACUNAE, SESSION_SIZE, sessionSeed),
    [sessionSeed],
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);

  const round = rounds[roundIdx]!;
  const options = useMemo(
    () => sampleDeterministic([round.correct, ...round.distractors], 4, 211 + roundIdx * 53),
    [round, roundIdx],
  );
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
    if (picked === null) return;
    const delta = ok ? 35 : 0;
    if (!ok) {
      mistakesRef.current.push({
        strongs: round.strongs,
        prompt: `Lacuna ${round.ref}: ${round.correct} (${round.parsingLabel})`,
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

  const lacunaLabel = checked ? (ok ? round.correct : picked) : '···';
  const hasLeadingGap = round.contextBefore.length === 0;
  const hasTrailingGap = round.contextAfter.length === 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Pill tone="gold">
          Papiro {roundIdx + 1}/{rounds.length} · {round.ref}
        </Pill>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={rounds.length} />

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            <FileText className="h-3.5 w-3.5" /> {round.syntaxTag}
          </p>
          <p className="text-sm text-muted mt-1">
            Uma fibra do papiro desfez-se e apagou uma palavra. Restaure a forma exata exigida pela concordância e regência.
          </p>
        </div>

        {/* Fragmento de papiro */}
        <div className="relative rounded-2xl border border-gold/45 bg-gradient-to-br from-amber-50 to-yellow-100/70 dark:from-navy dark:to-[#1a0e14] p-5 sm:p-6 shadow-inner">
          {!hasLeadingGap && (
            <span className="absolute left-2 top-2 font-greek text-muted/40 text-lg select-none">…</span>
          )}
          <p dir="ltr" className="font-greek text-2xl sm:text-3xl leading-relaxed text-center text-fg dark:text-parchment">
            {round.contextBefore.join(' ')}{' '}
            <span
              className={`inline-block min-w-[3.2ch] rounded-md border-b-4 px-1.5 text-center font-bold ${
                !checked
                  ? 'border-burgundy/60 bg-burgundy/10 text-burgundy/70 dark:border-gold/60 dark:bg-gold/10 dark:text-gold/80'
                  : ok
                    ? 'border-success bg-success/15 text-success dark:text-emerald-300'
                    : 'border-danger bg-danger/15 text-danger line-through dark:text-red-300'
              }`}
            >
              {lacunaLabel}
            </span>{' '}
            {round.contextAfter.join(' ')}
            {!hasLeadingGap || !hasTrailingGap ? <span className="text-muted/50"> …</span> : null}
          </p>
          {checked && !ok && (
            <p className="text-center mt-3 text-sm font-semibold text-success dark:text-emerald-300">
              Forma restaurada: <span className="font-greek text-lg">{round.correct}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {options.map((opt) => {
            const isSel = picked === opt;
            const isCorrect = opt === round.correct;
            let cls = 'border-line bg-card text-fg hover:border-burgundy/50 dark:hover:border-gold/60';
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
                className={`min-h-[64px] rounded-xl border-2 p-2.5 font-greek text-2xl font-bold transition-colors ${cls}`}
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
              {ok ? 'Lacuna restaurada com precisão! +35 pts' : 'Veja a regra de concordância/regência:'}
            </p>
            <p>
              <strong>
                <span className="font-greek text-base">{round.correct}</span>
              </strong>{' '}
              · {round.parsingLabel}
            </p>
            <p className="text-fg/90 dark:text-parchment/90 leading-relaxed">{round.explanationPt}</p>
            <p className="pt-1 border-t border-line/50 text-xs text-muted">
              <strong>{round.ref}:</strong> <span className="font-greek text-sm text-fg dark:text-parchment">{round.fullGreek}</span>
            </p>
          </div>
        )}

        <div className="flex justify-end">
          <PrimaryButton disabled={!checked} onClick={next}>
            {roundIdx + 1 >= rounds.length ? 'Terminar restauro' : 'Próximo fragmento'}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
