import { useMemo, useRef, useState } from 'react';
import { Check, Volume2, X } from 'lucide-react';
import { Pill, PrimaryButton, ProgressBar, SecondaryButton } from '../components/ui/primitives';
import {
  DIPHTHONG_CATEGORY_LABELS,
  DIPHTHONG_TRAIL_ROUNDS,
  type DiphthongCategory,
} from '../data/expandedGamesData';
import { sampleDeterministic, splitWordAroundCluster } from '../lib/expandedGamesLogic';
import { audioService } from '../native/audio';
import { ttsAdapter } from '../native/tts';
import { hapticsAdapter } from '../native/haptics';
import { useSettings } from '../contexts/SettingsContext';
import { useSessionSeed } from '../hooks/useSessionSeed';
import type { GameComponentProps, GameMistake } from './types';

const CATEGORIES: DiphthongCategory[] = ['proprio', 'improprio', 'dierese'];
const SESSION_SIZE = 10;

export default function DiphthongTrailGame({ onFinish, paused = false }: GameComponentProps) {
  const { settings } = useSettings();
  const sessionSeed = useSessionSeed('a3');
  const rounds = useMemo(
    () => sampleDeterministic(DIPHTHONG_TRAIL_ROUNDS, SESSION_SIZE, sessionSeed),
    [sessionSeed],
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<DiphthongCategory | null>(null);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);

  const round = rounds[roundIdx]!;
  const parts = splitWordAroundCluster(round.word, round.cluster)!;
  const checked = picked !== null;
  const ok = picked === round.category;

  const choose = (cat: DiphthongCategory) => {
    if (checked || paused) return;
    setPicked(cat);
    if (cat === round.category) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
  };

  const next = () => {
    if (picked === null) return;
    const delta = ok ? 30 : 0;
    if (!ok) {
      mistakesRef.current.push({
        prompt: `${round.word} (${round.cluster}) = ${DIPHTHONG_CATEGORY_LABELS[round.category].title}`,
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
        <Pill tone="gold">
          Paragem {roundIdx + 1}/{rounds.length} · {round.ref}
        </Pill>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={rounds.length} />

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-4">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            Classifique o grupo vocálico em destaque
          </p>
          <div className="flex items-center justify-center gap-3">
            <p className="font-greek text-5xl font-bold text-fg leading-tight">
              {parts.before}
              <span className="rounded-lg bg-gold/25 px-1 text-burgundy dark:text-gold underline decoration-2 underline-offset-8">
                {parts.marked}
              </span>
              {parts.after}
            </p>
            <button
              type="button"
              aria-label={`Ouvir ${round.word}`}
              onClick={() => void ttsAdapter.speak({ text: round.word, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
              className="tap-target rounded-full border border-line p-2 text-muted hover:text-burgundy dark:hover:text-gold"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>
          <p className="text-xs text-muted">
            “{round.gloss}” · divisão silábica: <span className="font-greek text-sm">{round.erasmianSyllables}</span>
          </p>
        </div>

        <div className="space-y-2.5">
          {CATEGORIES.map((cat) => {
            const isSel = picked === cat;
            const isCorrect = round.category === cat;
            let cls = 'border-line bg-card text-fg hover:border-burgundy/50 dark:hover:border-gold/60';
            if (!checked && isSel) cls = 'border-burgundy bg-burgundy/10 dark:border-gold dark:bg-gold/10';
            if (checked) {
              if (isCorrect) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
              else if (isSel) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
              else cls = 'border-line bg-card opacity-55 text-muted';
            }
            return (
              <button
                key={cat}
                type="button"
                disabled={checked || paused}
                onClick={() => choose(cat)}
                className={`w-full rounded-xl border-2 p-3.5 text-left transition-colors ${cls}`}
              >
                <span className="block text-sm font-bold">{DIPHTHONG_CATEGORY_LABELS[cat].title}</span>
                <span className="block text-xs mt-0.5 opacity-85">{DIPHTHONG_CATEGORY_LABELS[cat].hint}</span>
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
              {ok ? 'Certíssimo! +30 pts' : `Resposta: ${DIPHTHONG_CATEGORY_LABELS[round.category].title}`}
            </p>
            <p className="text-fg/90 dark:text-parchment/90">{round.explanation}</p>
          </div>
        )}

        <div className="flex justify-end gap-2">
          {checked && (
            <SecondaryButton
              onClick={() => void ttsAdapter.speak({ text: round.word, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
            >
              Ouvir de novo
            </SecondaryButton>
          )}
          <PrimaryButton disabled={!checked} onClick={next}>
            {roundIdx + 1 >= rounds.length ? 'Terminar' : 'Próxima paragem'}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
