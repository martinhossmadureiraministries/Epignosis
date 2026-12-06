import { useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import { ROOT_DETECTIVE_ROUNDS } from '../data/gamesData';
import { evaluateRootSelection } from '../lib/greekGamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import type { GameComponentProps, GameMistake } from './types';

export default function RootsGame({ onFinish, paused = false }: GameComponentProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<ReturnType<typeof evaluateRootSelection> | null>(null);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);

  const round = ROOT_DETECTIVE_ROUNDS[roundIdx]!;
  const valid = round.candidates.filter((c) => c.isDerivative).map((c) => c.greek);

  const toggle = (greek: string) => {
    if (result || paused) return;
    void hapticsAdapter.selection();
    setSelected((prev) => (prev.includes(greek) ? prev.filter((g) => g !== greek) : [...prev, greek]));
  };

  const verify = () => {
    if (selected.length === 0) return;
    const res = evaluateRootSelection(selected, valid);
    setResult(res);
    const delta = res.hits.length * 20 - res.falsePositives.length * 15 - res.missed.length * 5;
    setScore((s) => Math.max(0, s + delta));
    if (res.isPerfect) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
      mistakesRef.current.push({
        prompt: `Raiz ${round.root}: derivados = ${valid.join(', ')}`,
      });
    }
  };

  const next = () => {
    if (roundIdx + 1 >= ROOT_DETECTIVE_ROUNDS.length) {
      onFinish(score, mistakesRef.current);
      return;
    }
    setRoundIdx((i) => i + 1);
    setSelected([]);
    setResult(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Pill tone="burgundy">
          Família {roundIdx + 1}/{ROOT_DETECTIVE_ROUNDS.length}
        </Pill>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={ROOT_DETECTIVE_ROUNDS.length} />

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            Raiz grega · "{round.meaning}"
          </p>
          <h2 className="font-greek text-4xl font-bold text-fg mt-1">{round.root}</h2>
          <p className="text-sm text-muted mt-1">
            Selecione <strong>todos</strong> os vocábulos que derivam desta raiz (+20 cada acerto, −15 por falso cognato).
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {round.candidates.map((c) => {
            const isSel = selected.includes(c.greek);
            let cls = 'border-line bg-card text-fg hover:border-burgundy/50 dark:hover:border-gold/60';
            if (!result && isSel) {
              cls = 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy';
            } else if (result) {
              if (c.isDerivative && isSel) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
              else if (c.isDerivative && !isSel) cls = 'border-dashed border-success/60 bg-card text-success dark:text-emerald-300';
              else if (!c.isDerivative && isSel) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
              else cls = 'border-line bg-card opacity-50 text-muted';
            }
            return (
              <button
                key={c.greek}
                type="button"
                disabled={Boolean(result) || paused}
                aria-pressed={isSel}
                onClick={() => toggle(c.greek)}
                className={`min-h-[84px] rounded-xl border-2 p-3 text-center transition-colors ${cls}`}
              >
                <span className="block font-greek text-2xl font-bold leading-snug">{c.greek}</span>
                <span className="block text-xs mt-1 opacity-85">{c.gloss}</span>
              </button>
            );
          })}
        </div>

        {result && (
          <div
            className={`rounded-xl border p-4 text-sm space-y-1.5 ${
              result.isPerfect
                ? 'border-success/30 bg-success-soft text-success dark:bg-emerald-950/40 dark:text-emerald-100'
                : 'border-gold/40 bg-gold/15 text-fg'
            }`}
          >
            <p className="font-bold inline-flex items-center gap-1.5">
              {result.isPerfect ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              {result.isPerfect
                ? 'Família completa! +' + result.hits.length * 20 + ' pts'
                : `${result.hits.length}/${valid.length} derivados encontrados.`}
            </p>
            <p>
              <strong>Derivados de {round.root}:</strong>{' '}
              <span className="font-greek text-base">{valid.join(' · ')}</span>
            </p>
            {result.falsePositives.length > 0 && (
              <p>
                <strong>Não derivam desta raiz:</strong>{' '}
                <span className="font-greek text-base">{result.falsePositives.join(' · ')}</span>
              </p>
            )}
          </div>
        )}

        <div className="flex justify-end">
          {!result ? (
            <PrimaryButton onClick={verify} disabled={selected.length === 0 || paused}>
              Verificar família ({selected.length})
            </PrimaryButton>
          ) : (
            <PrimaryButton onClick={next}>
              {roundIdx + 1 >= ROOT_DETECTIVE_ROUNDS.length ? 'Concluir partida' : 'Próxima raiz →'}
            </PrimaryButton>
          )}
        </div>
      </div>
    </div>
  );
}
