import { useMemo, useRef, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { Pill, PrimaryButton, ProgressBar, SecondaryButton } from '../components/ui/primitives';
import { WORD_ORDER_ROUNDS, type WordOrderRoundSeed } from '../data/gamesData';
import gamePackJson from '../data/generated/ntGamePack.json';
import { checkWordOrder, createShuffledTokens } from '../lib/greekGamesLogic';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { useSessionSeed } from '../hooks/useSessionSeed';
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
      'θεός (sem artigo) antecede ἦν: predicado qualitativo (Regra de Colwell); ὁ λόγος, com artigo, é o sujeito.',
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

const NT_CLAUSES = (gamePackJson as unknown as { clauses: FullNtRound[] }).clauses;
const ALL_ROUNDS: FullNtRound[] = [...WORD_ORDER_ROUNDS, ...EXTRA_ROUNDS, ...NT_CLAUSES];
const SESSION_SIZE = 8;

export default function WordOrderGame({ onFinish, paused = false }: GameComponentProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [checked, setChecked] = useState<null | { isCorrect: boolean; correctPositions: number }>(null);
  const [firstTryCorrect, setFirstTryCorrect] = useState(true);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);

  // Cada partida sorteia 8 cláusulas entre os 22 trechos (João, Evangelhos, Atos, Paulo, Católicas, Apocalipse)
  const sessionSeed = useSessionSeed('word_order');
  const sessionRounds = useMemo(
    () => sampleDeterministic(ALL_ROUNDS, SESSION_SIZE, sessionSeed),
    [sessionSeed],
  );
  const round = sessionRounds[roundIdx]!;
  const shuffled = useMemo(
    () => createShuffledTokens(round.tokens, 41 + roundIdx * 23),
    [round, roundIdx],
  );

  const placedTokens = placedIds
    .map((id) => round.tokens.find((t) => t.id === id))
    .filter((t): t is (typeof round.tokens)[number] => Boolean(t));
  const availableTokens = shuffled.filter((t) => !placedIds.includes(t.id));

  const place = (id: string) => {
    if (paused || checked?.isCorrect) return;
    void hapticsAdapter.selection();
    setPlacedIds((prev) => [...prev, id]);
    setChecked(null);
  };

  const unplace = (id: string) => {
    if (paused || checked?.isCorrect) return;
    void hapticsAdapter.selection();
    setPlacedIds((prev) => prev.filter((x) => x !== id));
    setChecked(null);
  };

  const verify = () => {
    if (placedIds.length !== round.tokens.length) return;
    const res = checkWordOrder(placedIds, round.tokens);
    setChecked(res);
    if (res.isCorrect) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
      if (firstTryCorrect) setScore((s) => s + 40);
      else setScore((s) => s + 15);
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
      setFirstTryCorrect(false);
      const firstStrongs = round.tokens.find((t) => t.strongs && t.strongs !== 'G3588')?.strongs;
      mistakesRef.current.push({
        ...(firstStrongs ? { strongs: firstStrongs } : {}),
        prompt: `${round.ref}: ${round.tokens.map((t) => t.greek).join(' ')}`,
      });
    }
  };

  const next = () => {
    if (roundIdx + 1 >= sessionRounds.length) {
      onFinish(score, mistakesRef.current);
      return;
    }
    setRoundIdx((i) => i + 1);
    setPlacedIds([]);
    setChecked(null);
    setFirstTryCorrect(true);
  };

  const showAnswer = () => {
    setPlacedIds(round.tokens.map((t) => t.id));
    setChecked({ isCorrect: true, correctPositions: round.tokens.length });
    setFirstTryCorrect(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Pill tone="gold">
          {round.ref} · {roundIdx + 1}/{sessionRounds.length}
        </Pill>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg tabular-nums text-fg">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={sessionRounds.length} />

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-4">
        <div>
          <p className="text-xs text-muted">Tradução de referência</p>
          <p className="font-display text-xl font-semibold text-fg mt-0.5">“{round.translationPt}”</p>
          <p className="text-xs text-muted mt-1">
            Toque nas palavras pela ordem exata do texto grego. Pós-positivas (γάρ, δέ, ἄρα) ocupam a 2ª posição.
          </p>
        </div>

        {/* Zona de construção */}
        <div
          aria-label="Frase reconstruída"
          className="min-h-[84px] rounded-xl border-2 border-dashed border-line bg-parchment-card dark:bg-navy p-2.5 flex flex-wrap gap-2 items-center"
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
                  title={`${t.gloss} · ${t.role}`}
                  className={`min-h-11 rounded-lg border px-3 py-1.5 text-left transition-colors ${
                    correctSlot === true
                      ? 'border-success bg-success-soft dark:bg-emerald-900/40'
                      : correctSlot === false
                        ? 'border-danger bg-danger-soft dark:bg-red-950/40'
                        : 'border-burgundy/40 bg-card dark:border-gold/40'
                  }`}
                >
                  <span className="block font-greek text-xl font-bold text-fg leading-snug">{t.greek}</span>
                  <span className="block text-[10px] text-muted">{t.role}</span>
                </button>
              );
            })
          )}
        </div>

        {/* Banco de palavras */}
        <div aria-label="Palavras disponíveis" className="flex flex-wrap gap-2">
          {availableTokens.map((t) => (
            <button
              key={t.id}
              type="button"
              disabled={paused}
              onClick={() => place(t.id)}
              className="min-h-12 rounded-xl border border-line bg-card-alt/60 dark:bg-navy-card px-4 py-1.5 hover:border-burgundy dark:hover:border-gold active:scale-95 transition-all"
            >
              <span className="block font-greek text-xl font-bold text-fg leading-snug">{t.greek}</span>
              <span className="block text-[11px] text-muted">{t.gloss}</span>
            </button>
          ))}
        </div>

        {checked && !checked.isCorrect && (
          <div className="rounded-xl border border-danger/30 bg-danger-soft dark:bg-red-950/40 p-3 text-sm text-danger dark:text-red-200 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <X className="h-4 w-4" />
              {checked.correctPositions}/{round.tokens.length} posições corretas. Verde = certo; vermelho = fora do lugar.
            </span>
            <button
              type="button"
              onClick={() => {
                setPlacedIds([]);
                setChecked(null);
              }}
              className="tap-target inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-xs font-semibold text-fg"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Recomeçar cláusula
            </button>
          </div>
        )}

        {checked?.isCorrect && (
          <div className="rounded-xl border border-success/30 bg-success-soft dark:bg-emerald-950/40 p-4 space-y-2">
            <p className="text-sm font-bold text-success dark:text-emerald-200 inline-flex items-center gap-1.5">
              <Check className="h-4 w-4" /> {firstTryCorrect ? '+40 pontos · Ordem exata!' : 'Cláusula completa (+15 pts)'}
            </p>
            <p className="font-greek text-xl text-fg">{round.tokens.map((t) => t.greek).join(' ')}.</p>
            <p className="text-sm text-fg/90">
              <strong>Nota exegética:</strong> {round.emphasisNote}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          {!checked?.isCorrect ? (
            <>
              {checked && (
                <SecondaryButton onClick={showAnswer} className="min-h-11 text-xs">
                  Ver ordem correta
                </SecondaryButton>
              )}
              <PrimaryButton
                onClick={verify}
                disabled={placedIds.length !== round.tokens.length || paused}
                className="min-h-11"
              >
                Verificar ordem ({placedIds.length}/{round.tokens.length})
              </PrimaryButton>
            </>
          ) : (
            <PrimaryButton onClick={next} className="min-h-11">
              {roundIdx + 1 >= sessionRounds.length ? 'Concluir partida' : 'Próxima cláusula →'}
            </PrimaryButton>
          )}
        </div>
      </div>
    </div>
  );
}
