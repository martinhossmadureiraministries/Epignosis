import { useMemo, useRef, useState } from 'react';
import { Delete, CornerDownLeft, Lightbulb } from 'lucide-react';
import { GreekKeyboard } from '../components/GreekKeyboard';
import { Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import { CURATED_LEXICON } from '../data/curatedLexicon';
import type { LexiconEntry } from '../data/lexiconData';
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
import { useSessionSeed } from '../hooks/useSessionSeed';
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

function pickTargets(seed: number): LexiconEntry[] {
  return ROUND_LENGTHS.map((len, i) => {
    const pool = [...(VALID_BY_LENGTH.get(len)?.values() ?? [])].filter(
      (e) => e.freqNT >= 15 && e.freqNT <= 2500,
    );
    return sampleDeterministic(pool, 1, seed + i * 997)[0] ?? CURATED_LEXICON.find((e) => e.strongs === 'G3056')!;
  });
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
  const targets = useMemo(() => pickTargets(sessionSeed), [sessionSeed]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [current, setCurrent] = useState('');
  const [keyboardStates, setKeyboardStates] = useState<Record<string, LexisLetterState>>({});
  const [message, setMessage] = useState('');
  const [roundSolved, setRoundSolved] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);

  const target = targets[roundIdx]!;
  const targetBase = normalizeLexisLetters(target.lemma);
  const len = targetBase.length;
  const validMap = VALID_BY_LENGTH.get(len)!;
  const locked = roundSolved !== null || paused;
  const currentBase = normalizeLexisLetters(current);

  const submit = () => {
    if (locked) return;
    if (currentBase.length !== len) {
      setMessage(`A palavra precisa de ${len} letras.`);
      void hapticsAdapter.error();
      return;
    }
    const guessedEntry = validMap.get(currentBase);
    if (!guessedEntry && currentBase !== targetBase) {
      setMessage('Fora da lista de lemas curados do NT. Tente um vocábulo real (ex.: λόγος, θεός, πίστις…).');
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
      setScore((s) => s + pts);
      setRoundSolved(true);
      setMessage(`Excelente! +${pts} pts em ${nextRows.length}/${MAX_TRIES} tentativas.`);
      audioService.sfx('win');
      void hapticsAdapter.success();
    } else if (nextRows.length >= MAX_TRIES) {
      setRoundSolved(false);
      setMessage(`Era ${target.lemma} (${target.glossPt}).`);
      mistakesRef.current.push({
        strongs: target.strongs,
        prompt: `Léxis ${target.lemma} = ${target.glossPt}`,
      });
      audioService.sfx('miss');
      void hapticsAdapter.error();
    } else {
      void hapticsAdapter.selection();
    }
  };

  const nextRound = () => {
    if (roundIdx + 1 >= targets.length) {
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

  const emptyRows = Math.max(0, MAX_TRIES - rows.length - (roundSolved === null ? 1 : 0));
  const showGlossHint = rows.length >= 3 && roundSolved === null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Pill tone="gold">
          Manuscrito {roundIdx + 1}/{targets.length} · {len} letras
        </Pill>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx + (roundSolved === null ? 0 : 1)} max={targets.length} />

      <div className="rounded-2xl border border-line bg-card p-4 space-y-4">
        <div className="text-center space-y-1">
          <p className="text-xs text-muted">
            Pista morfológica: <strong className="text-fg">{target.pos}</strong> ·{' '}
            {getTierLabel(classifyFrequencyTier(target.freqNT))}
          </p>
          {showGlossHint && roundSolved === null && (
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy dark:text-gold">
              <Lightbulb className="h-4 w-4" /> Glosa: {target.glossPt}
            </p>
          )}
          <p className="text-[11px] text-muted">Acentos e espíritos são opcionais; σ e ς equivalem-se.</p>
        </div>

        <div className="flex flex-col items-center gap-1.5" role="grid" aria-label="Grelha Léxis">
          {rows.map((r, ri) => (
            <div key={ri} className="flex gap-1.5" role="row">
              {Array.from(r.guess).map((ch, ci) => (
                <span
                  key={ci}
                  className={`flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-lg border-2 font-greek text-2xl font-bold uppercase ${TILE_CLS[r.states[ci]!]}`}
                >
                  {ch === 'σ' && ci === r.guess.length - 1 ? 'ς' : ch}
                </span>
              ))}
            </div>
          ))}

          {roundSolved === null && (
            <div className="flex gap-1.5" role="row">
              {Array.from({ length: len }).map((_, ci) => {
                const ch = currentBase[ci];
                return (
                  <span
                    key={ci}
                    className={`flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-lg border-2 font-greek text-2xl font-bold ${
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
            <div key={`empty-${ri}`} className="flex gap-1.5" role="row">
              {Array.from({ length: len }).map((_, ci) => (
                <span key={ci} className="h-11 w-11 sm:h-12 sm:w-12 rounded-lg border-2 border-line/60 bg-transparent" />
              ))}
            </div>
          ))}
        </div>

        {message && (
          <p
            className={`text-center text-sm font-semibold ${
              roundSolved === true
                ? 'text-success'
                : roundSolved === false
                  ? 'text-burgundy dark:text-gold'
                  : 'text-muted'
            }`}
            role="status"
          >
            {message}
          </p>
        )}

        {roundSolved !== null && (
          <div className="rounded-xl border border-line bg-parchment-card dark:bg-navy p-3.5 text-sm space-y-1">
            <p className="font-greek text-2xl font-bold text-fg">
              {target.lemma} <span className="font-sans text-xs font-normal text-muted">{target.transliteration}</span>
            </p>
            <p className="font-semibold text-fg">{target.glossPt}</p>
            <p className="text-xs text-muted leading-relaxed">{target.definitionPt}</p>
            <p className="text-xs text-muted">
              {target.freqNT}× no NT · ex.: <span className="font-greek">{target.exampleGreek}</span> ({target.exampleRef})
            </p>
          </div>
        )}

        {roundSolved !== null ? (
          <div className="flex justify-end">
            <PrimaryButton onClick={nextRound}>
              {roundIdx + 1 >= targets.length ? 'Terminar partida' : 'Próximo manuscrito'}
            </PrimaryButton>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Indicador rápido das letras já testadas */}
            <div className="flex flex-wrap justify-center gap-1">
              {Object.entries(keyboardStates)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([ch, st]) => (
                  <span
                    key={ch}
                    className={`rounded px-1.5 py-0.5 font-greek text-xs font-bold uppercase border ${TILE_CLS[st]}`}
                  >
                    {ch}
                  </span>
                ))}
            </div>
            <GreekKeyboard value={current} onChange={setCurrent} onEnter={submit} disabled={locked} />
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setCurrent((c) => Array.from(c.normalize('NFD')).slice(0, -1).join('').normalize('NFC'))}
                disabled={!current || locked}
                className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-line px-3 text-xs font-semibold text-muted"
              >
                <Delete className="h-4 w-4" /> Apagar
              </button>
              <PrimaryButton onClick={submit} disabled={locked}>
                <CornerDownLeft className="h-4 w-4" /> Testar palavra
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
