import { useMemo, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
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
import { Card, Pill, PrimaryButton, SecondaryButton } from '../components/ui/primitives';
import gamePackJson from '../data/generated/ntGamePack.json';
import { WORD_ORDER_ROUNDS, type WordOrderRoundSeed } from '../data/gamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { checkWordOrder, createShuffledTokens } from '../lib/greekGamesLogic';
import { hapticsAdapter } from '../native/haptics';
import type { GameComponentProps, GameMistake } from './types';

const EXTRA_ROUNDS: WordOrderRoundSeed[] = [
  {
    id: 'wo-4',
    ref: 'João 1:14 (Parte A)',
    translationPt: 'E o Verbo se fez carne',
    emphasisNote:
      'σὰρξ (predicado anartro) vem antes de ἐγένετο: o Verbo não deixou de ser o que era, mas entrou num novo modo de existência.',
    tokens: [
      { id: 'k1', greek: 'Καὶ', gloss: 'e', role: 'Conjunção' },
      { id: 'k2', greek: 'ὁ', gloss: 'o', role: 'Artigo Nom.' },
      { id: 'k3', greek: 'λόγος', gloss: 'Verbo', role: 'Sujeito Nom.' },
      { id: 'k4', greek: 'σὰρξ', gloss: 'carne', role: 'Predicativo Nom.' },
      { id: 'k5', greek: 'ἐγένετο', gloss: 'tornou-se', role: 'Aoristo Médio/Dep.' },
    ],
  },
  {
    id: 'wo-5',
    ref: 'João 1:1 (Parte C)',
    translationPt: 'e Deus era o Verbo / e o Verbo era Deus',
    emphasisNote:
      'θεός é predicado anartro anteposto e ὁ λόγος, com artigo, é sujeito. A força qualitativa é uma interpretação discutida: a posição e a regra de Colwell, por si só, não a provam.',
    tokens: [
      { id: 'c1', greek: 'καὶ', gloss: 'e', role: 'Conjunção' },
      { id: 'c2', greek: 'θεὸς', gloss: 'Deus', role: 'Predicativo Nom.' },
      { id: 'c3', greek: 'ἦν', gloss: 'era', role: 'Verbo Imperf.' },
      { id: 'c4', greek: 'ὁ', gloss: 'o', role: 'Artigo Nom.' },
      { id: 'c5', greek: 'λόγος', gloss: 'Verbo', role: 'Sujeito Nom.' },
    ],
  },
  {
    id: 'wo-6',
    ref: 'Efésios 2:8a',
    translationPt: 'Pois pela graça sois salvos, mediante a fé',
    emphasisNote:
      'Τῇ ... χάριτι (dativo de causa/esfera) abre em destaque; ἐστε σεσῳσμένοι é perfeito perifrástico.',
    tokens: [
      { id: 'e1', greek: 'Τῇ', gloss: 'pela', role: 'Artigo Dat.' },
      { id: 'e2', greek: 'γὰρ', gloss: 'pois', role: 'Pós-positiva' },
      { id: 'e3', greek: 'χάριτί', gloss: 'graça', role: 'Dativo Sg.' },
      { id: 'e4', greek: 'ἐστε', gloss: 'sois/estais', role: 'Presente 2ª Pl.' },
      { id: 'e5', greek: 'σεσῳσμένοι', gloss: 'salvos', role: 'Perf. Pass. Part.' },
    ],
  },
];

interface NtOrderToken {
  id: string;
  greek: string;
  gloss: string;
  role: string;
  strongs?: string;
}
type FullNtRound = Omit<WordOrderRoundSeed, 'tokens'> & { tokens: NtOrderToken[] };

const EXTRA_WITH_STRONGS: FullNtRound[] = EXTRA_ROUNDS.map((r) => ({
  ...r,
  tokens: r.tokens.map((t) => ({
    ...t,
    strongs:
      t.greek === 'λόγος' ? 'G3056' :
      t.greek === 'σὰρξ' ? 'G4561' :
      t.greek === 'ἐγένετο' ? 'G1096' :
      t.greek === 'θεὸς' ? 'G2316' :
      t.greek === 'χάριτί' ? 'G5485' :
      t.greek === 'σεσῳσμένοι' ? 'G4982' : undefined,
  })),
}));

const NT_CLAUSES = (gamePackJson as unknown as { clauses: FullNtRound[] }).clauses;
const ALL_ROUNDS: FullNtRound[] = [...WORD_ORDER_ROUNDS, ...EXTRA_WITH_STRONGS, ...NT_CLAUSES];
const SESSION_SIZE = 8;

const focusStrongsOf = (r: FullNtRound) =>
  r.tokens.find((t) => t.strongs && t.strongs !== 'G3588' && t.strongs !== 'G2532')?.strongs;

export default function WordOrderGame({ onFinish, paused = false }: GameComponentProps) {
  const greekMult = useGreekScaleMultiplier();
  const sessionSeed = useSessionSeed('word_order');
  const missedStrongs = useMemo(() => readRematchStrongs('word_order'), []);
  const { rounds, rematchCount } = useMemo(() => {
    const sampled = sampleDeterministic(ALL_ROUNDS, ALL_ROUNDS.length, sessionSeed);
    const prio = prioritizeRematch(sampled, missedStrongs, focusStrongsOf);
    return { rounds: prio.rounds.slice(0, SESSION_SIZE), rematchCount: Math.min(SESSION_SIZE, prio.rematchCount) };
  }, [sessionSeed, missedStrongs]);

  const [roundIdx, setRoundIdx] = useState(0);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [checked, setChecked] = useState<null | { isCorrect: boolean; correctPositions: number }>(null);
  const [firstTryCorrect, setFirstTryCorrect] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const roundMissedRef = useRef(false);
  const finishedRef = useRef(false);

  const round = rounds[roundIdx]!;
  const shuffled = useMemo(
    () => createShuffledTokens(round.tokens, 41 + roundIdx * 23 + sessionSeed),
    [round, roundIdx, sessionSeed],
  );

  const placedTokens = placedIds
    .map((id) => round.tokens.find((t) => t.id === id))
    .filter((t): t is FullNtRound['tokens'][number] => Boolean(t));
  const availableTokens = shuffled.filter((t) => !placedIds.includes(t.id));

  const place = (id: string) => {
    if (paused || checked?.isCorrect || finishedRef.current) return;
    void hapticsAdapter.selection();
    setPlacedIds((prev) => [...prev, id]);
    setChecked(null);
  };

  const unplace = (id: string) => {
    if (paused || checked?.isCorrect || finishedRef.current) return;
    void hapticsAdapter.selection();
    setPlacedIds((prev) => prev.filter((x) => x !== id));
    setChecked(null);
  };

  const verify = () => {
    if (placedIds.length !== round.tokens.length || checked?.isCorrect || finishedRef.current) return;
    const res = checkWordOrder(placedIds, round.tokens);
    setChecked(res);
    playAnswerFeedback(res.isCorrect);
    if (res.isCorrect) {
      const delta = firstTryCorrect ? 40 : 15;
      setLastDelta(delta);
      setScore((s) => s + delta);
    } else {
      setFirstTryCorrect(false);
      if (!roundMissedRef.current) {
        roundMissedRef.current = true;
        const firstStrongs = focusStrongsOf(round);
        mistakesRef.current.push({
          ...(firstStrongs ? { strongs: firstStrongs } : {}),
          topic: 'discurso',
          prompt: `Ordem grega ${round.ref}: ${round.tokens.map((t) => t.greek).join(' ')}`,
        });
      }
    }
  };

  const next = () => {
    if (!checked?.isCorrect || finishedRef.current) return;
    if (roundIdx + 1 >= rounds.length) {
      finishedRef.current = true;
      onFinish(score, mistakesRef.current);
      return;
    }
    setRoundIdx((i) => i + 1);
    setPlacedIds([]);
    setChecked(null);
    setFirstTryCorrect(true);
    setRevealed(false);
    roundMissedRef.current = false;
  };

  const showAnswer = () => {
    setPlacedIds(round.tokens.map((t) => t.id));
    setChecked({ isCorrect: true, correctPositions: round.tokens.length });
    setFirstTryCorrect(false);
    setRevealed(true);
    setLastDelta(0);
  };

  useGameKeyboard({
    optionCount: Math.min(9, availableTokens.length),
    canPick: !checked?.isCorrect && !paused,
    onPick: (i) => {
      const t = availableTokens[i];
      if (t) place(t.id);
    },
    canAdvance: !paused && (Boolean(checked?.isCorrect) || placedIds.length === round.tokens.length),
    onAdvance: () => (checked?.isCorrect ? next() : verify()),
    paused,
  });

  const fullGreek = round.tokens.map((t) => t.greek).join(' ');

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="gold">{round.ref} · {roundIdx + 1}/{rounds.length}</Pill>
            {rematchCount > 0 && <Pill tone="burgundy">Foco nos erros</Pill>}
          </>
        }
        current={roundIdx}
        total={rounds.length}
        score={score}
        tone="gold"
      />

      <p className="hidden md:block text-right text-[11px] text-muted -mb-1">
        <kbd className="kbd-hint">1</kbd>–<kbd className="kbd-hint">9</kbd> inserir palavra ·{' '}
        <kbd className="kbd-hint">Enter</kbd> verificar / avançar
      </p>

      <Card className="p-4 sm:p-5 space-y-3.5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Tradução de referência</p>
          <p className="font-display text-lg sm:text-xl font-semibold text-fg mt-0.5 leading-snug">
            «<GreekRichText text={round.translationPt} />»
          </p>
          <p className="text-xs text-muted mt-1">
            Toque pela ordem grega exata. Pós-positivas (<span lang="grc" className="font-greek">γάρ, δέ, ἄρα</span>) vão na 2.ª posição.
          </p>
        </div>

        <div
          aria-label="Frase reconstruída"
          className="min-h-[76px] rounded-xl border-2 border-dashed border-line bg-parchment-card dark:bg-navy p-2.5 flex flex-wrap gap-2 items-center"
        >
          {placedTokens.length === 0 ? (
            <span className="text-sm text-muted px-2">A sua cláusula grega aparecerá aqui…</span>
          ) : (
            placedTokens.map((t, idx) => {
              const correctSlot = checked ? round.tokens[idx]?.id === t.id : null;
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={paused || Boolean(checked?.isCorrect)}
                  onClick={() => unplace(t.id)}
                  title={`${t.gloss} · ${t.role} (tocar para retirar)`}
                  className={`min-h-11 rounded-lg border px-2.5 py-1 text-left transition-colors animate-pop-in ${
                    correctSlot === true
                      ? 'border-success bg-success-soft dark:bg-emerald-900/40'
                      : correctSlot === false
                        ? 'border-danger bg-danger-soft dark:bg-red-950/40'
                        : 'border-burgundy/40 bg-card dark:border-gold/40'
                  }`}
                >
                  <span
                    lang="grc"
                    className="block font-greek font-bold text-fg leading-snug"
                    style={{ fontSize: `${(1.25 * greekMult).toFixed(2)}rem` }}
                  >
                    {t.greek}
                  </span>
                  <span className="block text-[10px] text-muted">{t.role}</span>
                </button>
              );
            })
          )}
        </div>

        {availableTokens.length > 0 && (
          <div aria-label="Palavras disponíveis" className="flex flex-wrap gap-2">
            {availableTokens.map((t, i) => (
              <button
                key={t.id}
                type="button"
                disabled={paused || Boolean(checked?.isCorrect)}
                onClick={() => place(t.id)}
                data-key={!checked?.isCorrect && i < 9 ? i + 1 : undefined}
                className="game-option relative min-h-12 rounded-xl border-2 border-line bg-card-alt/60 dark:bg-navy-card px-3.5 py-1.5 hover:border-burgundy dark:hover:border-gold active:scale-95 transition-[border-color,transform]"
              >
                <span
                  lang="grc"
                  className="block font-greek font-bold text-fg leading-snug"
                  style={{ fontSize: `${(1.25 * greekMult).toFixed(2)}rem` }}
                >
                  {t.greek}
                </span>
                <span className="block text-[11px] text-muted">{t.gloss}</span>
              </button>
            ))}
          </div>
        )}

        {checked && !checked.isCorrect && (
          <div className="rounded-xl border border-danger/30 bg-danger-soft dark:bg-red-950/40 p-3 text-xs sm:text-sm text-danger dark:text-red-200 flex flex-wrap items-center justify-between gap-2 animate-pop-in">
            <span className="inline-flex items-center gap-2">
              <X className="h-4 w-4 shrink-0" />
              {checked.correctPositions}/{round.tokens.length} posições certas (a próxima vale 15 pts).
            </span>
            <button
              type="button"
              onClick={() => {
                setPlacedIds([]);
                setChecked(null);
              }}
              className="min-h-10 inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-xs font-semibold text-fg"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Recomeçar
            </button>
          </div>
        )}

        {checked?.isCorrect ? (
          <GameFeedback
            ok={firstTryCorrect && !revealed}
            okTitle="Ordem exata!"
            missTitle={revealed ? 'Ordem revelada' : 'Cláusula completa'}
            correctText={fullGreek}
            speakText={fullGreek}
            pointsLabel={`+${lastDelta} pts`}
            explanation={round.emphasisNote}
            nextLabel={roundIdx + 1 >= rounds.length ? 'Concluir partida' : 'Próxima cláusula'}
            onNext={next}
          />
        ) : (
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            {checked && (
              <SecondaryButton onClick={showAnswer} className="min-h-11 text-xs">
                Ver ordem correta
              </SecondaryButton>
            )}
            <PrimaryButton
              onClick={verify}
              disabled={placedIds.length !== round.tokens.length || paused}
              className="min-h-11 w-full sm:w-auto"
            >
              Verificar ordem ({placedIds.length}/{round.tokens.length})
            </PrimaryButton>
          </div>
        )}
      </Card>
    </div>
  );
}
