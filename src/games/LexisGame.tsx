import { useMemo, useRef, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { GreekRichText } from '../components/GreekRichText';
import { GreekKeyboard } from '../components/GreekKeyboard';
import {
  GameFeedback,
  GameHud,
  readRematchStrongs,
  useGameKeyboard,
  useGreekScaleMultiplier,
} from '../components/game/GameUi';
import { Card, Pill } from '../components/ui/primitives';
import { CURATED_LEXICON } from '../data/curatedLexicon';
import type { LexiconEntry } from '../data/lexiconData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import {
  evaluateLexisGuess,
  mergeLexisKeyboardStates,
  normalizeLexisLetters,
  sampleDeterministic,
  scoreLexisWin,
  type LexisLetterState,
} from '../lib/expandedGamesLogic';
import { classifyFrequencyTier, getTierLabel } from '../lib/sm2';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import type { GameComponentProps, GameMistake } from './types';

const MAX_TRIES = 6;
const ROUND_LENGTHS = [4, 5, 6] as const;

const SINGLE_LEMMAS = CURATED_LEXICON.filter(
  (e) =>
    !e.lemma.includes(',') &&
    !e.lemma.includes('/') &&
    !['Artigo', 'Partícula'].includes(e.pos) &&
    e.glossPt.length > 1,
);

const VALID_BY_LENGTH = new Map<number, Map<string, LexiconEntry>>();
for (const e of SINGLE_LEMMAS) {
  const w = normalizeLexisLetters(e.lemma);
  if (w.length < 3 || w.length > 7) continue;
  if (!VALID_BY_LENGTH.has(w.length)) VALID_BY_LENGTH.set(w.length, new Map());
  if (!VALID_BY_LENGTH.get(w.length)!.has(w)) VALID_BY_LENGTH.get(w.length)!.set(w, e);
}

function pickTargets(seed: number, missedStrongs: readonly string[]): { targets: LexiconEntry[]; rematchCount: number } {
  const missed = new Set(missedStrongs);
  const targets = ROUND_LENGTHS.map((len, i) => {
    const pool = [...(VALID_BY_LENGTH.get(len)?.values() ?? [])].filter(
      (e) => e.freqNT >= 15 && e.freqNT <= 2500,
    );
    const missedPool = pool.filter((e) => missed.has(e.strongs));
    const pick =
      (missedPool.length > 0 ? sampleDeterministic(missedPool, 1, seed + i * 97)[0] : undefined) ??
      sampleDeterministic(pool, 1, seed + i * 997)[0] ??
      CURATED_LEXICON.find((e) => e.strongs === 'G3056')!;
    return pick;
  });
  return { targets, rematchCount: targets.filter((t) => missed.has(t.strongs)).length };
}

interface Row {
  guess: string;
  states: LexisLetterState[];
}

const TILE_CLS: Record<LexisLetterState, string> = {
  correct: 'border-success bg-success text-white dark:bg-emerald-600',
  present: 'border-gold bg-gold text-navy',
  absent: 'border-line bg-black/10 text-muted dark:bg-white/10 dark:text-on-dark-muted',
};

export default function LexisGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('c1');
  const greekMult = useGreekScaleMultiplier();
  const missedStrongs = useMemo(() => readRematchStrongs('c1'), []);
  const { targets, rematchCount } = useMemo(() => pickTargets(sessionSeed, missedStrongs), [sessionSeed, missedStrongs]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [current, setCurrent] = useState('');
  const [keyboardStates, setKeyboardStates] = useState<Record<string, LexisLetterState>>({});
  const [message, setMessage] = useState('');
  const [roundSolved, setRoundSolved] = useState<boolean | null>(null);
  const [lastPts, setLastPts] = useState(0);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const finishedRef = useRef(false);

  const target = targets[roundIdx]!;
  const targetBase = normalizeLexisLetters(target.lemma);
  const len = targetBase.length;
  const validMap = VALID_BY_LENGTH.get(len)!;
  const locked = roundSolved !== null || paused;
  const currentBase = normalizeLexisLetters(current);

  const submit = () => {
    if (locked || finishedRef.current) return;
    if (currentBase.length !== len) {
      setMessage(`A palavra precisa de ${len} letras.`);
      void hapticsAdapter.error();
      return;
    }
    const guessedEntry = validMap.get(currentBase);
    if (!guessedEntry && currentBase !== targetBase) {
      setMessage('Fora dos lemas curados do NT. Tente um vocábulo real (ex.: λόγος, θεός, πίστις…).');
      void hapticsAdapter.error();
      return;
    }

    const states = evaluateLexisGuess(targetBase, currentBase);
    const nextRows = [...rows, { guess: currentBase, states }];
    setRows(nextRows);
    setKeyboardStates((prev) => mergeLexisKeyboardStates(prev, currentBase, states));
    setCurrent('');
    setMessage('');

    if (currentBase === targetBase) {
      const pts = scoreLexisWin(nextRows.length, Boolean(guessedEntry));
      setLastPts(pts);
      setScore((s) => s + pts);
      setRoundSolved(true);
      audioService.sfx('win');
      void hapticsAdapter.success();
    } else if (nextRows.length >= MAX_TRIES) {
      setLastPts(0);
      setRoundSolved(false);
      mistakesRef.current.push({
        strongs: target.strongs,
        topic: 'lexico',
        prompt: `Léxis ${target.lemma} = ${target.glossPt}`,
      });
      audioService.sfx('miss');
      void hapticsAdapter.error();
    } else {
      void hapticsAdapter.selection();
    }
  };

  const nextRound = () => {
    if (roundSolved === null || finishedRef.current) return;
    if (roundIdx + 1 >= targets.length) {
      finishedRef.current = true;
      onFinish(score, mistakesRef.current);
      return;
    }
    setRoundIdx((i) => i + 1);
    setRows([]);
    setCurrent('');
    setKeyboardStates({});
    setRoundSolved(null);
    setMessage('');
  };

  useGameKeyboard({
    optionCount: 0,
    canPick: false,
    onPick: () => undefined,
    canAdvance: roundSolved !== null && !paused,
    onAdvance: nextRound,
    paused,
  });

  const emptyRows = Math.max(0, MAX_TRIES - rows.length - (roundSolved === null ? 1 : 0));
  const showGlossHint = rows.length >= 3 && roundSolved === null;
  const tileFont = `${(1.25 * greekMult).toFixed(2)}rem`;

  return (
    <div className="space-y-3 max-w-xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="gold">Manuscrito {roundIdx + 1}/{targets.length} · {len} letras</Pill>
            {rematchCount > 0 && <Pill tone="burgundy">Foco nos erros</Pill>}
          </>
        }
        current={roundIdx + (roundSolved === null ? 0 : 1)}
        total={targets.length}
        score={score}
        tone="gold"
      />

      <Card className="p-3 sm:p-4 space-y-2.5">
        <div className="text-center space-y-0.5">
          <p className="text-xs text-muted">
            Pista: <strong className="text-fg">{target.pos}</strong> · {getTierLabel(classifyFrequencyTier(target.freqNT))}
          </p>
          {showGlossHint && (
            <p className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy dark:text-gold">
              <Lightbulb className="h-3.5 w-3.5" /> Glosa: {target.glossPt}
            </p>
          )}
        </div>

        <div className="flex flex-col items-center gap-1" role="grid" aria-label="Grelha Léxis">
          {rows.map((r, ri) => (
            <div key={ri} className="flex gap-1" role="row">
              {Array.from(r.guess).map((ch, ci) => (
                <span
                  key={ci}
                  style={{ fontSize: tileFont }}
                  className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-lg border-2 font-greek font-bold uppercase animate-pop-in ${TILE_CLS[r.states[ci]!]}`}
                >
                  {ch === 'σ' && ci === r.guess.length - 1 ? 'ς' : ch}
                </span>
              ))}
            </div>
          ))}

          {roundSolved === null && (
            <div className="flex gap-1" role="row">
              {Array.from({ length: len }).map((_, ci) => {
                const ch = currentBase[ci];
                return (
                  <span
                    key={ci}
                    style={{ fontSize: tileFont }}
                    className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-lg border-2 font-greek font-bold ${
                      ch ? 'border-burgundy/70 dark:border-gold/70 text-fg' : 'border-dashed border-line text-muted'
                    }`}
                  >
                    {ch ? (ch === 'σ' && ci === len - 1 ? 'ς' : ch).toUpperCase() : ''}
                  </span>
                );
              })}
            </div>
          )}

          {Array.from({ length: emptyRows }).map((_, ri) => (
            <div key={`empty-${ri}`} className="flex gap-1" role="row">
              {Array.from({ length: len }).map((_, ci) => (
                <span key={ci} className="h-9 w-9 sm:h-11 sm:w-11 rounded-lg border-2 border-line/50 bg-transparent" />
              ))}
            </div>
          ))}
        </div>

        {message && (
          <p className="text-center text-xs font-semibold text-burgundy dark:text-gold" role="status">
            <GreekRichText text={message} />
          </p>
        )}

        {roundSolved !== null ? (
          <GameFeedback
            ok={roundSolved}
            okTitle={`Excelente! ${rows.length}/${MAX_TRIES} tentativas`}
            missTitle="Era"
            correctText={`${target.lemma} (${target.glossPt})`}
            correctIsGreek={false}
            speakText={target.lemma}
            pointsLabel={roundSolved ? `+${lastPts} pts` : '0 pts'}
            explanation={
              <div className="space-y-1">
                <p>
                  <span lang="grc" className="font-greek text-xl font-bold">{target.lemma}</span>{' '}
                  <span className="italic text-muted">({target.transliteration})</span> — {target.glossPt}
                </p>
                <p className="text-xs"><GreekRichText text={target.definitionPt} /></p>
                <p className="text-xs text-muted">
                  {target.freqNT}× no NT · {target.exampleRef}:{' '}
                  <span lang="grc" className="font-greek text-fg">{target.exampleGreek}</span>
                </p>
              </div>
            }
            nextLabel={roundIdx + 1 >= targets.length ? 'Terminar partida' : 'Próximo manuscrito'}
            onNext={nextRound}
          />
        ) : (
          <GreekKeyboard
            value={current}
            onChange={setCurrent}
            onEnter={submit}
            disabled={locked}
            enterLabel="Testar"
            hideMarks
            compact
            letterStates={keyboardStates}
          />
        )}
      </Card>
    </div>
  );
}
