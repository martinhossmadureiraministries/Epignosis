import { useMemo, useRef, useState } from 'react';
import { Check, Lightbulb, X } from 'lucide-react';
import { WORD_SEARCH_ROUNDS } from '../data/gamesData';
import {
  areCoordsStraightLine,
  checkWordSearchSelection,
  generateMorphWordSearch,
  type GridCoord,
} from '../lib/greekGamesLogic';
import { stripGreekDiacritics } from '../lib/greekPhonetics';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import type { GameComponentProps, GameMistake } from './types';

function buildLineBetween(a: GridCoord, b: GridCoord): GridCoord[] | null {
  const dr = b.row - a.row;
  const dc = b.col - a.col;
  if (dr === 0 && dc === 0) return [a];
  if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  const sr = Math.sign(dr);
  const sc = Math.sign(dc);
  return Array.from({ length: steps + 1 }, (_, i) => ({ row: a.row + i * sr, col: a.col + i * sc }));
}

export default function WordSearchGame({ onFinish, paused = false }: GameComponentProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selected, setSelected] = useState<GridCoord[]>([]);
  const [status, setStatus] = useState<'playing' | 'correct' | 'wrong'>('playing');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);

  const seed = WORD_SEARCH_ROUNDS[roundIdx % WORD_SEARCH_ROUNDS.length]!;
  const puzzle = useMemo(
    () =>
      generateMorphWordSearch(
        seed.id,
        seed.prompt,
        seed.hint,
        seed.targetWord,
        seed.lemma,
        seed.seed + Math.floor(roundIdx / WORD_SEARCH_ROUNDS.length) * 97,
        8,
      ),
    [seed, roundIdx],
  );

  const targetPlain = stripGreekDiacritics(seed.targetWord);

  const isSelected = (r: number, c: number) =>
    selected.some((p) => p.row === r && p.col === c);
  const isSolution = (r: number, c: number) =>
    status === 'correct' && puzzle.solutionCoords.some((p) => p.row === r && p.col === c);

  const evaluateSelection = (coords: GridCoord[]) => {
    setSelected(coords);
    if (coords.length !== Array.from(targetPlain).length) return;
    if (checkWordSearchSelection(puzzle.grid, coords, seed.targetWord)) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
      const gained = showHint ? 20 : 30;
      setScore((s) => s + gained);
      setStatus('correct');
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
      mistakesRef.current.push({ prompt: `${seed.targetWord} (${seed.prompt})` });
      setScore((s) => Math.max(0, s - 10));
      setStatus('wrong');
    }
  };

  const handleCellTap = (r: number, c: number) => {
    if (paused || status !== 'playing') return;
    void hapticsAdapter.selection();
    const cell = { row: r, col: c };

    if (selected.length === 0) {
      setSelected([cell]);
      return;
    }

    const first = selected[0]!;
    if (first.row === r && first.col === c) {
      setSelected([]);
      return;
    }

    // Se tocar na última célula já selecionada, recua uma letra
    const last = selected[selected.length - 1]!;
    if (last.row === r && last.col === c) {
      setSelected((prev) => prev.slice(0, -1));
      return;
    }

    // Se for adjacente e mantiver linha reta, avança letra a letra
    if (areCoordsStraightLine([...selected, cell])) {
      evaluateSelection([...selected, cell]);
      return;
    }

    // Caso contrário, tenta traçar a reta completa entre a primeira célula e esta
    const line = buildLineBetween(first, cell);
    if (line) {
      evaluateSelection(line);
    } else {
      setSelected([cell]);
    }
  };

  const nextRound = () => {
    if (roundIdx + 1 >= WORD_SEARCH_ROUNDS.length) {
      onFinish(score, mistakesRef.current);
      return;
    }
    setRoundIdx((i) => i + 1);
    setSelected([]);
    setStatus('playing');
    setShowHint(false);
  };

  const revealAndContinue = () => {
    setSelected(puzzle.solutionCoords);
    setStatus('correct');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Pill tone="burgundy">
          Ronda {roundIdx + 1}/{WORD_SEARCH_ROUNDS.length}
        </Pill>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={WORD_SEARCH_ROUNDS.length} label="Progresso das rondas" />

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
          {seed.lemma} · Análise pedida
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-fg">{seed.prompt}</h2>
        <p className="text-xs text-muted">
          Toque na 1ª letra e depois na última letra da palavra (ou avance célula a célula em linha reta).{' '}
          <span className="font-mono">{Array.from(targetPlain).length} letras</span>, sem acentos.
        </p>

        {showHint && (
          <div className="rounded-xl bg-gold/15 border border-gold/40 p-3 text-sm text-fg">
            <strong>Dica:</strong> {seed.hint}
          </div>
        )}

        {/* Grelha 8x8 responsiva com alvos >=40px em ecrãs de 360px+ */}
        <div className="mx-auto w-full max-w-[380px] pt-2">
          <div className="grid grid-cols-8 gap-1">
            {puzzle.grid.map((row, r) =>
              row.map((letter, c) => {
                const sel = isSelected(r, c);
                const sol = isSolution(r, c);
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={paused || status === 'correct'}
                    onClick={() => handleCellTap(r, c)}
                    aria-label={`Letra ${letter}, linha ${r + 1}, coluna ${c + 1}`}
                    aria-pressed={sel}
                    className={`aspect-square min-h-9 min-w-9 rounded-lg border font-greek text-lg sm:text-xl font-bold transition-colors select-none ${
                      sol
                        ? 'border-success bg-success text-white dark:bg-emerald-600'
                        : sel
                          ? status === 'wrong'
                            ? 'border-danger bg-danger text-white'
                            : 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                          : 'border-line bg-parchment-card dark:bg-navy text-fg hover:border-gold'
                    }`}
                  >
                    {letter}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="font-greek text-xl tracking-[0.2em] text-fg min-h-7">
            {selected.map((p) => puzzle.grid[p.row]![p.col]).join('') || '—'}
          </span>
          <div className="flex flex-wrap gap-2">
            {status === 'playing' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  disabled={showHint}
                  className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-line px-3 text-xs font-semibold text-muted disabled:opacity-50"
                >
                  <Lightbulb className="h-4 w-4" /> Dica (-10 pts)
                </button>
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="tap-target inline-flex items-center rounded-xl border border-line px-3 text-xs font-semibold text-fg"
                >
                  Limpar
                </button>
              </>
            )}
          </div>
        </div>

        {status === 'wrong' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/30 bg-danger-soft dark:bg-red-950/40 p-3">
            <p className="text-sm text-danger dark:text-red-200 inline-flex items-center gap-2">
              <X className="h-4 w-4 shrink-0" /> Não é a forma pedida. Tente outra linha ou revele.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelected([]);
                  setStatus('playing');
                }}
                className="tap-target rounded-lg border border-line bg-card px-3 text-xs font-semibold"
              >
                Tentar de novo
              </button>
              <button
                type="button"
                onClick={revealAndContinue}
                className="tap-target rounded-lg bg-burgundy text-parchment px-3 text-xs font-semibold"
              >
                Revelar resposta
              </button>
            </div>
          </div>
        )}

        {status === 'correct' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/30 bg-success-soft dark:bg-emerald-950/40 p-3">
            <div className="text-sm text-success dark:text-emerald-200">
              <p className="font-semibold inline-flex items-center gap-1.5">
                <Check className="h-4 w-4" />{' '}
                {selected === puzzle.solutionCoords || checkWordSearchSelection(puzzle.grid, selected, seed.targetWord)
                  ? 'Exato!'
                  : 'Resposta:'}{' '}
                <span className="font-greek text-lg">{seed.targetWord}</span>
              </p>
              <p className="text-xs mt-0.5 opacity-90">{seed.hint}</p>
            </div>
            <PrimaryButton onClick={nextRound} className="px-4 min-h-11">
              {roundIdx + 1 >= WORD_SEARCH_ROUNDS.length ? 'Concluir' : 'Próxima ronda →'}
            </PrimaryButton>
          </div>
        )}
      </div>
    </div>
  );
}
