import { useEffect, useMemo, useRef, useState } from 'react';
import { Lightbulb, RotateCcw, X } from 'lucide-react';
import { GreekRichText } from '../components/GreekRichText';
import {
  GameFeedback,
  GameHud,
  playAnswerFeedback,
  prioritizeRematch,
  readRematchStrongs,
  useGameKeyboard,
  useGreekScaleMultiplier,
} from '../components/game/GameUi';
import { Card, Pill, SecondaryButton } from '../components/ui/primitives';
import { WORD_SEARCH_ROUNDS } from '../data/gamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import {
  areCoordsStraightLine,
  checkWordSearchSelection,
  generateMorphWordSearch,
  type GridCoord,
} from '../lib/greekGamesLogic';
import { stripGreekDiacritics } from '../lib/greekPhonetics';
import { hapticsAdapter } from '../native/haptics';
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
  const sessionSeed = useSessionSeed('word_search');
  const greekMult = useGreekScaleMultiplier();
  const missedStrongs = useMemo(() => readRematchStrongs('word_search'), []);
  const { rounds, rematchCount } = useMemo(
    () =>
      prioritizeRematch(
        sampleDeterministic(WORD_SEARCH_ROUNDS, WORD_SEARCH_ROUNDS.length, sessionSeed),
        missedStrongs,
        (r) => r.strongs,
      ),
    [sessionSeed, missedStrongs],
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [selected, setSelected] = useState<GridCoord[]>([]);
  const [status, setStatus] = useState<'playing' | 'correct' | 'wrong'>('playing');
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const [roundMissed, setRoundMissed] = useState(false);
  const finishedRef = useRef(false);

  const seed = rounds[roundIdx]!;
  const puzzle = useMemo(
    () =>
      generateMorphWordSearch(
        seed.id,
        seed.prompt,
        seed.hint,
        seed.targetWord,
        seed.lemma,
        seed.seed + sessionSeed,
        8,
      ),
    [seed, sessionSeed],
  );

  const targetPlain = stripGreekDiacritics(seed.targetWord);
  const isSelected = (r: number, c: number) => selected.some((p) => p.row === r && p.col === c);
  const isSolution = (r: number, c: number) =>
    status === 'correct' && puzzle.solutionCoords.some((p) => p.row === r && p.col === c);

  const evaluateSelection = (coords: GridCoord[]) => {
    setSelected(coords);
    if (coords.length !== Array.from(targetPlain).length) return;
    if (checkWordSearchSelection(puzzle.grid, coords, seed.targetWord)) {
      const gained = roundMissed ? 15 : showHint ? 20 : 30;
      setLastDelta(gained);
      setScore((s) => s + gained);
      setStatus('correct');
      playAnswerFeedback(true);
    } else {
      playAnswerFeedback(false);
      if (!roundMissed) {
        setRoundMissed(true);
        mistakesRef.current.push({
          strongs: seed.strongs,
          prompt: `${seed.targetWord} (${seed.prompt})`,
        });
      }
      setLastDelta(-10);
      setScore((s) => Math.max(0, s - 10));
      setStatus('wrong');
    }
  };

  const handleCellTap = (r: number, c: number) => {
    if (paused || status === 'correct' || finishedRef.current) return;
    void hapticsAdapter.selection();
    if (status === 'wrong') setStatus('playing');
    const cell = { row: r, col: c };

    if (selected.length === 0 || status === 'wrong') {
      setSelected([cell]);
      return;
    }
    const first = selected[0]!;
    if (first.row === r && first.col === c) {
      setSelected([]);
      return;
    }
    const last = selected[selected.length - 1]!;
    if (last.row === r && last.col === c) {
      setSelected((prev) => prev.slice(0, -1));
      return;
    }
    if (areCoordsStraightLine([...selected, cell])) {
      evaluateSelection([...selected, cell]);
      return;
    }
    const line = buildLineBetween(first, cell);
    if (line) evaluateSelection(line);
    else setSelected([cell]);
  };

  const nextRound = () => {
    if (status !== 'correct' || finishedRef.current) return;
    if (roundIdx + 1 >= rounds.length) {
      finishedRef.current = true;
      onFinish(score, mistakesRef.current);
      return;
    }
    setRoundIdx((i) => i + 1);
    setSelected([]);
    setStatus('playing');
    setRevealed(false);
    setShowHint(false);
    setRoundMissed(false);
  };

  const revealAndContinue = () => {
    setRevealed(true);
    setLastDelta(0);
    setSelected(puzzle.solutionCoords);
    setStatus('correct');
  };

  useGameKeyboard({
    optionCount: 0,
    canPick: false,
    onPick: () => undefined,
    canAdvance: status === 'correct' && !paused,
    onAdvance: nextRound,
    paused,
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || e.key === 'Escape') {
        if (!paused) setSelected([]);
        return;
      }
      if (!paused && e.key.toLowerCase() === 'h' && status === 'playing') setShowHint(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, status]);

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="burgundy">Ronda {roundIdx + 1}/{rounds.length}</Pill>
            {rematchCount > 0 && <Pill tone="gold">Foco nos erros</Pill>}
          </>
        }
        current={roundIdx}
        total={rounds.length}
        score={score}
      />

      <Card className="p-4 sm:p-5 space-y-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            <span lang="grc" className="font-greek text-sm normal-case">{seed.lemma}</span> · Análise pedida
          </p>
          <h2 className="font-display text-lg sm:text-xl font-bold text-fg leading-snug mt-0.5">
            <GreekRichText text={seed.prompt} />
          </h2>
          <p className="text-xs text-muted mt-1">
            Toque na 1.ª e na última letra (ou avance em linha reta).{' '}
            <span className="font-mono">{Array.from(targetPlain).length} letras</span>, sem acentos.
          </p>
        </div>

        {showHint && status === 'playing' && (
          <div className="rounded-xl bg-gold/15 border border-gold/40 px-3 py-2 text-xs sm:text-sm text-fg animate-fade-in">
            <strong>Dica:</strong> <GreekRichText text={seed.hint} />
          </div>
        )}

        <div className="mx-auto w-full max-w-[352px]">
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
                    style={{ fontSize: `${(1.15 * greekMult).toFixed(2)}rem` }}
                    className={`aspect-square min-h-0 min-w-0 w-full rounded-lg border font-greek font-bold transition-colors select-none ${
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

        {status !== 'correct' && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span lang="grc" className="font-greek text-xl tracking-[0.18em] text-fg min-h-7">
              {selected.map((p) => puzzle.grid[p.row]![p.col]).join('') || '—'}
            </span>
            <div className="flex flex-wrap gap-2">
              {status === 'playing' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    disabled={showHint}
                    className="min-h-11 inline-flex items-center gap-1.5 rounded-xl border border-line px-3 text-xs font-semibold text-muted disabled:opacity-50"
                  >
                    <Lightbulb className="h-4 w-4" /> Dica <span className="opacity-70">(máx. 20 pts)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelected([])}
                    className="min-h-11 inline-flex items-center rounded-xl border border-line px-3 text-xs font-semibold text-fg"
                  >
                    Limpar
                  </button>
                </>
              ) : (
                <>
                  <SecondaryButton
                    onClick={() => {
                      setSelected([]);
                      setStatus('playing');
                    }}
                    className="!min-h-11 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Tentar de novo
                  </SecondaryButton>
                  <button
                    type="button"
                    onClick={revealAndContinue}
                    className="min-h-11 rounded-xl bg-burgundy text-parchment dark:bg-gold dark:text-navy px-3 text-xs font-bold"
                  >
                    Revelar resposta
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {status === 'wrong' && (
          <p className="text-xs text-danger dark:text-red-200 inline-flex items-center gap-1.5 animate-pop-in">
            <X className="h-4 w-4 shrink-0" /> Não é a forma pedida (−10 pts). Toque numa nova 1.ª letra ou revele.
          </p>
        )}

        {status === 'correct' && (
          <GameFeedback
            ok={!revealed && !roundMissed}
            okTitle="Exato!"
            missTitle={revealed ? 'Forma revelada:' : 'Forma correta:'}
            correctText={seed.targetWord}
            speakText={seed.targetWord}
            pointsLabel={revealed ? '0 pts' : `${lastDelta >= 0 ? '+' : ''}${lastDelta} pts`}
            explanation={seed.hint}
            nextLabel={roundIdx + 1 >= rounds.length ? 'Concluir' : 'Próxima ronda'}
            onNext={nextRound}
          />
        )}
      </Card>
    </div>
  );
}
