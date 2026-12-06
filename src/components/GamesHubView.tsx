import React, { useEffect, useMemo, useState } from 'react';
import { Award, Check, RotateCcw, Sparkles } from 'lucide-react';
import {
  MEMORY_PARADIGM_PAIRS,
  ROOT_DETECTIVE_ROUNDS,
  WORD_ORDER_ROUNDS,
  WORD_SEARCH_ROUNDS,
} from '../data/gamesData';
import {
  checkWordOrder,
  checkWordSearchSelection,
  createMemoryDeck,
  createShuffledTokens,
  evaluateRootSelection,
  generateMorphWordSearch,
  type GridCoord,
  type MemoryCardItem,
} from '../lib/greekGamesLogic';
import { playGameSfx } from '../lib/greekAudio';
import { InternalLink, navigateTo } from '../lib/router';
import type { GameStatRecord } from '../db/koineDb';
import { TransliterationBlitz } from './games/TransliterationBlitz';

type GameId = 'word_search' | 'word_order' | 'memory' | 'blitz' | 'roots';

interface GamesHubViewProps {
  initialGameId?: GameId;
  gameStats: Record<string, GameStatRecord>;
  onRecordScore: (gameId: string, score: number) => Promise<void>;
}

const GAME_CARDS: Array<{
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
}> = [
  {
    id: 'word_search',
    title: 'Caça-Palavras Morfológico',
    subtitle: 'Flexão Verbal & Nominal',
    description: 'Receba uma descrição gramatical (ex.: Aoristo de λύω) e encontre a forma flexionada exata na grade.',
  },
  {
    id: 'word_order',
    title: 'Ordem de Palavras (SBLGNT)',
    subtitle: 'Sintaxe & Ênfase Koiné',
    description: 'Reconstrua versículos embaralhados na ordem exata do texto crítico observando os casos.',
  },
  {
    id: 'memory',
    title: 'Memória de Paradigmas',
    subtitle: 'Associação Morfológica',
    description: 'Combine palavras gregas flexionadas com sua análise morfológica completa ou tradução.',
  },
  {
    id: 'blitz',
    title: 'Transliteração Relâmpago',
    subtitle: 'Leitura Rápida Arcade',
    description: 'Digite a transliteração exata das palavras gregas que descem pela tela antes que cheguem à base.',
  },
  {
    id: 'roots',
    title: 'Detetive de Raízes',
    subtitle: 'Etimologia do Novo Testamento',
    description: 'Dada uma raiz grega (ex.: γραφ-, πιστ-, σω-), conecte todas as palavras derivadas dela no NT.',
  },
];

export const GamesHubView: React.FC<GamesHubViewProps> = ({
  initialGameId,
  gameStats,
  onRecordScore,
}) => {
  const [activeGame, setActiveGame] = useState<GameId>(initialGameId ?? 'word_search');

  useEffect(() => {
    if (initialGameId) {
      setActiveGame(initialGameId);
    }
  }, [initialGameId]);

  // 1. Word Search State
  const [wsIdx, setWsIdx] = useState(0);
  const wsSeed = WORD_SEARCH_ROUNDS[wsIdx];
  const wsPuzzle = useMemo(
    () =>
      generateMorphWordSearch(
        wsSeed.id,
        wsSeed.prompt,
        wsSeed.hint,
        wsSeed.targetWord,
        wsSeed.lemma,
        wsSeed.seed,
        8
      ),
    [wsSeed]
  );
  const [wsSelected, setWsSelected] = useState<GridCoord[]>([]);
  const [wsStatus, setWsStatus] = useState<'idle' | 'won' | 'wrong'>('idle');
  const [wsShowHint, setWsShowHint] = useState(false);

  // 2. Word Order State
  const [woIdx, setWoIdx] = useState(0);
  const woRound = WORD_ORDER_ROUNDS[woIdx];
  const woShuffled = useMemo(
    () => createShuffledTokens(woRound.tokens, 31 + woIdx * 17),
    [woRound, woIdx]
  );
  const [woPlacedIds, setWoPlacedIds] = useState<string[]>([]);
  const [woResult, setWoResult] = useState<{
    checked: boolean;
    isCorrect: boolean;
    correctPositions: number;
  }>({ checked: false, isCorrect: false, correctPositions: 0 });

  // 3. Memory State
  const [memDeck, setMemDeck] = useState<MemoryCardItem[]>(() =>
    createMemoryDeck(MEMORY_PARADIGM_PAIRS, 23)
  );
  const [memFlipped, setMemFlipped] = useState<string[]>([]);
  const [memMatched, setMemMatched] = useState<string[]>([]);
  const [memMoves, setMemMoves] = useState(0);

  // 5. Root Detective State
  const [rdIdx, setRdIdx] = useState(0);
  const rdRound = ROOT_DETECTIVE_ROUNDS[rdIdx];
  const [rdSelected, setRdSelected] = useState<string[]>([]);
  const [rdResult, setRdResult] = useState<ReturnType<typeof evaluateRootSelection> | null>(null);

  const toggleWsCell = (row: number, col: number) => {
    if (wsStatus === 'won') return;
    const existsIdx = wsSelected.findIndex((c) => c.row === row && c.col === col);
    let next: GridCoord[];
    if (existsIdx !== -1) {
      next = wsSelected.filter((_, idx) => idx !== existsIdx);
    } else {
      next = [...wsSelected, { row, col }];
    }
    setWsSelected(next);
    setWsStatus('idle');

    if (checkWordSearchSelection(wsPuzzle.grid, next, wsPuzzle.targetWord)) {
      playGameSfx('win');
      setWsStatus('won');
      onRecordScore('word_search', 100);
    }
  };

  const handleWoPick = (id: string) => {
    if (woPlacedIds.includes(id)) return;
    setWoPlacedIds((prev) => [...prev, id]);
    setWoResult({ checked: false, isCorrect: false, correctPositions: 0 });
  };

  const handleWoVerify = async () => {
    const res = checkWordOrder(woPlacedIds, woRound.tokens);
    setWoResult({ checked: true, ...res });
    if (res.isCorrect) {
      playGameSfx('win');
      await onRecordScore('word_order', 100);
    } else {
      playGameSfx('miss');
    }
  };

  const handleMemCardClick = async (card: MemoryCardItem) => {
    if (memMatched.includes(card.pairId) || memFlipped.includes(card.uid)) return;
    if (memFlipped.length >= 2) return;

    const nextFlipped = [...memFlipped, card.uid];
    setMemFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMemMoves((m) => m + 1);
      const first = memDeck.find((c) => c.uid === nextFlipped[0]);
      const second = memDeck.find((c) => c.uid === nextFlipped[1]);
      if (first && second && first.pairId === second.pairId) {
        playGameSfx('hit');
        const nextMatched = [...memMatched, first.pairId];
        setMemMatched(nextMatched);
        setMemFlipped([]);
        if (nextMatched.length === MEMORY_PARADIGM_PAIRS.length) {
          playGameSfx('win');
          const score = Math.max(40, 140 - memMoves * 5);
          await onRecordScore('memory', score);
        }
      } else {
        playGameSfx('miss');
        setTimeout(() => setMemFlipped([]), 650);
      }
    }
  };

  const handleRdSubmit = async () => {
    const valid = rdRound.candidates.filter((c) => c.isDerivative).map((c) => c.greek);
    const ev = evaluateRootSelection(rdSelected, valid);
    setRdResult(ev);
    if (ev.isPerfect) {
      playGameSfx('win');
      await onRecordScore('roots', 100);
    } else {
      playGameSfx('miss');
      await onRecordScore('roots', Math.max(20, ev.hits.length * 20));
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E5E0D8] dark:border-slate-800 pb-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#B45309] dark:text-amber-400">
            Fixação Ativa & Gamificação
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#1C1917] dark:text-white mt-1">
            Jogos de Morfologia & Sintaxe
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#57534E] dark:text-slate-400 font-mono">
          <Award className="h-4 w-4 text-[#B45309] dark:text-amber-400" />
          <span>
            Recorde atual ({GAME_CARDS.find((g) => g.id === activeGame)?.title}):{' '}
            <strong>{gameStats[activeGame]?.bestScore ?? 0} pts</strong>
          </span>
        </div>
      </div>

      {/* 5 Game Selector Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {GAME_CARDS.map((g) => {
          const isSelected = activeGame === g.id;
          return (
            <InternalLink
              key={g.id}
              href={`/jogos/${g.id}`}
              onClick={() => setActiveGame(g.id)}
              className={`block text-left rounded-xl border p-4 transition-colors ${
                isSelected
                  ? 'border-[#1D4E89] bg-[#EEF4FB] dark:bg-blue-950/30 dark:border-blue-500'
                  : 'border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#1D4E89]/60'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-[#57534E] dark:text-slate-400">
                <span>{g.subtitle}</span>
                <span className="font-mono">{gameStats[g.id]?.bestScore ?? 0}p</span>
              </div>
              <p className="mt-1 font-display text-lg font-bold text-[#1C1917] dark:text-white">
                {g.title}
              </p>
            </InternalLink>
          );
        })}
      </div>

      {/* 1. Caça-Palavras Morfológico */}
      {activeGame === 'word_search' && (
        <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D8] dark:border-slate-800 pb-4">
            <div>
              <span className="text-xs text-[#57534E] dark:text-slate-400">
                Desafio {wsIdx + 1} de {WORD_SEARCH_ROUNDS.length} · Lema: {wsSeed.lemma}
              </span>
              <h2 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white mt-0.5">
                {wsPuzzle.prompt}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWsShowHint((h) => !h)}
                className="rounded-lg border border-[#E5E0D8] dark:border-slate-700 px-3 py-2 text-xs font-semibold text-[#1C1917] dark:text-slate-200 hover:bg-[#FAF8F4] dark:hover:bg-slate-800"
              >
                {wsShowHint ? 'Ocultar Dica' : 'Mostrar Dica'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setWsSelected([]);
                  setWsStatus('idle');
                }}
                className="rounded-lg border border-[#E5E0D8] dark:border-slate-700 px-3 py-2 text-xs font-semibold text-[#1C1917] dark:text-slate-200 hover:bg-[#FAF8F4] dark:hover:bg-slate-800"
              >
                Limpar Seleção
              </button>
            </div>
          </div>

          {wsShowHint && (
            <p className="mt-3 text-xs text-[#B45309] dark:text-amber-400 font-medium">
              Dica morfológica: {wsPuzzle.hint} (alvo: {wsPuzzle.targetWord})
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div
              className="lg:col-span-7 grid grid-cols-8 gap-1.5 max-w-md"
              data-testid="word-search-grid"
            >
              {wsPuzzle.grid.map((rowArr, rIdx) =>
                rowArr.map((letter, cIdx) => {
                  const isSel = wsSelected.some((c) => c.row === rIdx && c.col === cIdx);
                  return (
                    <button
                      key={`${rIdx}-${cIdx}`}
                      type="button"
                      onClick={() => toggleWsCell(rIdx, cIdx)}
                      aria-label={`Letra ${letter} linha ${rIdx + 1} coluna ${cIdx + 1}`}
                      className={`min-h-[44px] min-w-[40px] rounded-lg border font-greek text-lg font-bold transition-colors ${
                        isSel
                          ? wsStatus === 'won'
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-[#1D4E89] bg-[#1D4E89] text-white'
                          : 'border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950 text-[#1C1917] dark:text-slate-100 hover:border-[#1D4E89]'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-5 rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/60 p-4 space-y-3">
              <div className="text-xs text-[#57534E] dark:text-slate-400">
                Letras selecionadas na ordem:
              </div>
              <div className="font-greek text-2xl font-bold text-[#1D4E89] dark:text-blue-300 min-h-[36px]">
                {wsSelected.map((c) => wsPuzzle.grid[c.row][c.col]).join('') || '—'}
              </div>

              {wsStatus === 'won' ? (
                <div className="rounded-lg border border-emerald-700/30 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-sm text-emerald-900 dark:text-emerald-200">
                  <div className="flex items-center gap-2 font-bold">
                    <Check className="h-4 w-4" />
                    Forma exata encontrada: {wsPuzzle.targetWord}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setWsIdx((i) => (i + 1) % WORD_SEARCH_ROUNDS.length);
                      setWsSelected([]);
                      setWsStatus('idle');
                      setWsShowHint(false);
                    }}
                    className="mt-3 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Próximo Desafio
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#57534E] dark:text-slate-400 leading-relaxed">
                  Toque nas letras em sequência (horizontal, vertical ou diagonal) para formar a palavra flexionada correta.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 2. Quebra-Cabeça de Ordem de Palavras */}
      {activeGame === 'word_order' && (
        <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] dark:border-slate-800 pb-4">
            <div>
              <span className="text-xs text-[#57534E] dark:text-slate-400">
                {woRound.ref} · “{woRound.translationPt}”
              </span>
              <h2 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white mt-0.5">
                Monte o versículo na ordem exata do texto crítico SBLGNT
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setWoPlacedIds([]);
                setWoResult({ checked: false, isCorrect: false, correctPositions: 0 });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] dark:border-slate-700 px-3 py-2 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpar
            </button>
          </div>

          {/* Assembled Drop Zone */}
          <div className="rounded-lg border border-dashed border-[#C7BEB0] dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-950 p-4 min-h-[84px] flex flex-wrap items-center gap-2">
            {woPlacedIds.length === 0 && (
              <span className="text-xs text-[#78716C]">
                Clique nos cartões abaixo para posicionar as palavras em ordem...
              </span>
            )}
            {woPlacedIds.map((id, pos) => {
              const tok = woRound.tokens.find((t) => t.id === id)!;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() =>
                    setWoPlacedIds((prev) => prev.filter((item) => item !== id))
                  }
                  className="rounded-lg border border-[#1D4E89] bg-[#1D4E89] text-white px-3.5 py-2 text-left"
                >
                  <div className="font-greek text-lg font-bold">
                    {pos + 1}. {tok.greek}
                  </div>
                  <div className="text-[11px] text-blue-100">{tok.role}</div>
                </button>
              );
            })}
          </div>

          {/* Shuffled Word Pool */}
          <div className="flex flex-wrap gap-2.5">
            {woShuffled.map((tok) => {
              const isUsed = woPlacedIds.includes(tok.id);
              return (
                <button
                  key={tok.id}
                  type="button"
                  disabled={isUsed}
                  onClick={() => handleWoPick(tok.id)}
                  className={`rounded-lg border px-4 py-2.5 text-left transition-colors ${
                    isUsed
                      ? 'opacity-35 border-[#E5E0D8] dark:border-slate-800 cursor-not-allowed'
                      : 'border-[#D8D1C5] dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#1D4E89]'
                  }`}
                >
                  <div className="font-greek text-xl font-bold text-[#1C1917] dark:text-white">
                    {tok.greek}
                  </div>
                  <div className="text-xs text-[#57534E] dark:text-slate-400">
                    {tok.gloss} · {tok.role}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="button"
              disabled={woPlacedIds.length !== woRound.tokens.length}
              onClick={handleWoVerify}
              className="rounded-lg bg-[#1D4E89] disabled:opacity-40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163C6A]"
            >
              Verificar Ordem SBLGNT
            </button>

            {woResult.checked && (
              <div className="text-sm">
                {woResult.isCorrect ? (
                  <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <span>Ordem exata! {woRound.emphasisNote}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setWoIdx((i) => (i + 1) % WORD_ORDER_ROUNDS.length);
                        setWoPlacedIds([]);
                        setWoResult({ checked: false, isCorrect: false, correctPositions: 0 });
                      }}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs text-white"
                    >
                      Próximo Versículo
                    </button>
                  </div>
                ) : (
                  <span className="text-amber-700 dark:text-amber-400 font-semibold">
                    {woResult.correctPositions}/{woRound.tokens.length} posições corretas. Ajuste e tente novamente.
                  </span>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. Jogo da Memória de Paradigmas */}
      {activeGame === 'memory' && (
        <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white">
                Jogo da Memória de Paradigmas
              </h2>
              <p className="text-xs text-[#57534E] dark:text-slate-400">
                Combine cada palavra grega flexionada com a sua análise morfológica exata.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span>
                Pares: {memMatched.length}/{MEMORY_PARADIGM_PAIRS.length}
              </span>
              <span>Tentativas: {memMoves}</span>
              <button
                type="button"
                onClick={() => {
                  setMemDeck(createMemoryDeck(MEMORY_PARADIGM_PAIRS, Date.now() % 9999));
                  setMemFlipped([]);
                  setMemMatched([]);
                  setMemMoves(0);
                }}
                className="rounded-lg border border-[#E5E0D8] dark:border-slate-700 px-3 py-1.5 font-sans font-semibold"
              >
                Embaralhar
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {memDeck.map((card) => {
              const isMatched = memMatched.includes(card.pairId);
              const isFlipped = memFlipped.includes(card.uid) || isMatched;
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleMemCardClick(card)}
                  className={`min-h-[92px] rounded-xl border p-3 text-center transition-colors flex flex-col items-center justify-center ${
                    isMatched
                      ? 'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                      : isFlipped
                        ? 'border-[#1D4E89] bg-[#EEF4FB] dark:bg-blue-950/40 text-[#1C1917] dark:text-white'
                        : 'border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950 hover:border-[#1D4E89]'
                  }`}
                >
                  {isFlipped ? (
                    <>
                      <span
                        className={
                          card.kind === 'greek'
                            ? 'font-greek text-xl font-bold'
                            : 'text-xs font-semibold leading-snug'
                        }
                      >
                        {card.label}
                      </span>
                      {card.sublabel && (
                        <span className="mt-1 text-[11px] text-[#57534E] dark:text-slate-400">
                          {card.sublabel}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="font-display text-lg font-bold text-[#A8A29E]">ΚΩ</span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Desafio de Transliteração Relâmpago */}
      {activeGame === 'blitz' && (
        <TransliterationBlitz
          onFinishScore={(score) => onRecordScore('blitz', score)}
          onExit={() => navigateTo('/jogos/word_search')}
        />
      )}

      {/* 5. Detetive de Raízes (Etimologia) */}
      {activeGame === 'roots' && (
        <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] dark:border-slate-800 pb-4">
            <div>
              <span className="text-xs text-[#57534E] dark:text-slate-400">
                Caso {rdIdx + 1} de {ROOT_DETECTIVE_ROUNDS.length}
              </span>
              <h2 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white mt-0.5">
                Raiz Alvo: <span className="font-greek text-[#1D4E89] dark:text-blue-300">{rdRound.root}</span> ({rdRound.meaning})
              </h2>
            </div>
            <Sparkles className="h-5 w-5 text-[#B45309] dark:text-amber-400" />
          </div>

          <p className="text-sm text-[#44403C] dark:text-slate-300">
            Selecione todas as palavras do Novo Testamento derivadas diretamente da raiz{' '}
            <strong className="font-greek">{rdRound.root}</strong>:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {rdRound.candidates.map((cand) => {
              const isPicked = rdSelected.includes(cand.greek);
              return (
                <button
                  key={cand.greek}
                  type="button"
                  onClick={() => {
                    setRdResult(null);
                    setRdSelected((prev) =>
                      prev.includes(cand.greek)
                        ? prev.filter((x) => x !== cand.greek)
                        : [...prev, cand.greek]
                    );
                  }}
                  className={`rounded-lg border p-3.5 text-left transition-colors ${
                    isPicked
                      ? 'border-[#1D4E89] bg-[#EEF4FB] dark:bg-blue-950/40 dark:border-blue-400'
                      : 'border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950 hover:border-[#1D4E89]'
                  }`}
                >
                  <div className="font-greek text-xl font-bold text-[#1C1917] dark:text-white">
                    {cand.greek}
                  </div>
                  <div className="text-xs text-[#57534E] dark:text-slate-400 mt-0.5">
                    {cand.gloss}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={handleRdSubmit}
              className="rounded-lg bg-[#1D4E89] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163C6A]"
            >
              Verificar Derivadas
            </button>

            {rdResult && (
              <div className="text-sm">
                {rdResult.isPerfect ? (
                  <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <span>Perfeito! Todas as {rdResult.hits.length} derivadas identificadas.</span>
                    <button
                      type="button"
                      onClick={() => {
                        setRdIdx((i) => (i + 1) % ROOT_DETECTIVE_ROUNDS.length);
                        setRdSelected([]);
                        setRdResult(null);
                      }}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs text-white"
                    >
                      Próxima Raiz
                    </button>
                  </div>
                ) : (
                  <span className="text-amber-700 dark:text-amber-400 font-medium">
                    Acertos: {rdResult.hits.length} · Erros: {rdResult.falsePositives.length} · Faltaram:{' '}
                    {rdResult.missed.length}
                  </span>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
