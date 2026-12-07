import { useEffect, useRef, useState } from 'react';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { Check } from 'lucide-react';
import { Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import { MEMORY_PARADIGM_PAIRS } from '../data/gamesData';
import { CURATED_LEXICON } from '../data/curatedLexicon';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { createMemoryDeck, type MemoryCardItem, type MemoryPairSeed } from '../lib/greekGamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import type { GameComponentProps, GameMistake } from './types';

type MemoryMode = 'analysis' | 'gloss';

const GLOSS_POOL = CURATED_LEXICON.filter(
  (e) =>
    !e.lemma.includes(',') &&
    !['Artigo', 'Pronome', 'Partícula', 'Preposição', 'Conjunção'].includes(e.pos) &&
    e.freqNT >= 30 &&
    e.glossPt.split(/[,;/]/)[0]!.trim().length <= 22,
);

function buildGlossPairs(seed: number): MemoryPairSeed[] {
  return sampleDeterministic(GLOSS_POOL, 6, seed).map((e) => ({
    pairId: e.strongs,
    greek: e.lemma,
    analysis: e.glossPt.split(/[,;/]/)[0]!.trim(),
    gloss: `${e.freqNT}× no NT`,
  }));
}

export default function MemoryGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('memory');
  const [mode, setMode] = useState<MemoryMode>('analysis');
  const seedBumpRef = useRef(0);
  const [pairs, setPairs] = useState<MemoryPairSeed[]>(() => MEMORY_PARADIGM_PAIRS);
  const [deck, setDeck] = useState<MemoryCardItem[]>(() => createMemoryDeck(MEMORY_PARADIGM_PAIRS, 23));
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [finished, setFinished] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const lockRef = useRef(false);
  const mistakesRef = useRef<GameMistake[]>([]);
  const missedPairsRef = useRef<Set<string>>(new Set());

  const clearPendingTimeout = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  // Limpa timeout pendente ao desmontar (corrige setState pós-unmount do monólito antigo)
  useEffect(() => {
    return () => {
      clearPendingTimeout();
      lockRef.current = false;
    };
  }, []);

  const resetDeck = (nextMode: MemoryMode, bump: number) => {
    clearPendingTimeout();
    lockRef.current = false;
    mistakesRef.current = [];
    missedPairsRef.current = new Set();
    const nextPairs = nextMode === 'analysis' ? MEMORY_PARADIGM_PAIRS : buildGlossPairs(sessionSeed + bump * 17);
    setPairs(nextPairs);
    setDeck(createMemoryDeck(nextPairs, 23 + bump * 31));
    setFlippedUids([]);
    setMatchedPairIds(new Set());
    setMoves(0);
    setFinished(false);
  };

  const changeMode = (nextMode: MemoryMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    seedBumpRef.current += 1;
    resetDeck(nextMode, seedBumpRef.current);
  };

  const handleFlip = (card: MemoryCardItem) => {
    if (paused || lockRef.current || finished) return;
    if (matchedPairIds.has(card.pairId) || flippedUids.includes(card.uid)) return;

    void hapticsAdapter.selection();
    if (flippedUids.length === 0) {
      setFlippedUids([card.uid]);
      return;
    }

    const firstCard = deck.find((c) => c.uid === flippedUids[0]!);
    if (!firstCard) {
      setFlippedUids([card.uid]);
      return;
    }

    setMoves((m) => m + 1);
    setFlippedUids([firstCard.uid, card.uid]);

    if (firstCard.pairId === card.pairId && firstCard.kind !== card.kind) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
      const nextMatched = new Set(matchedPairIds);
      nextMatched.add(card.pairId);
      setMatchedPairIds(nextMatched);
      setFlippedUids([]);
      if (nextMatched.size === pairs.length) {
        setFinished(true);
        audioService.sfx('win');
      }
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
      for (const pid of new Set([firstCard.pairId, card.pairId])) {
        if (missedPairsRef.current.has(pid)) continue;
        missedPairsRef.current.add(pid);
        const pair = pairs.find((p) => p.pairId === pid);
        if (!pair) continue;
        mistakesRef.current.push({
          ...(mode === 'gloss' ? { strongs: pair.pairId } : {}),
          ...(mode === 'gloss' ? { topic: 'lexico' } : {}),
          prompt: mode === 'analysis' ? `Análise morfológica: ${pair.greek} = ${pair.analysis}` : `Glosa: ${pair.greek} = ${pair.analysis}`,
        });
      }
      lockRef.current = true;
      timeoutRef.current = window.setTimeout(() => {
        setFlippedUids([]);
        lockRef.current = false;
        timeoutRef.current = null;
      }, 750);
    }
  };

  const idealMoves = pairs.length;
  const finalScore = Math.max(20, 240 - Math.max(0, moves - idealMoves) * 12);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-line bg-card p-1" role="tablist" aria-label="Modo de memória">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'analysis'}
            onClick={() => changeMode('analysis')}
            className={`min-h-10 rounded-lg px-3 text-xs font-bold ${
              mode === 'analysis' ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'text-muted'
            }`}
          >
            Forma ↔ Análise
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'gloss'}
            onClick={() => changeMode('gloss')}
            className={`min-h-10 rounded-lg px-3 text-xs font-bold ${
              mode === 'gloss' ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'text-muted'
            }`}
          >
            Lema ↔ Glosa
          </button>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <Pill tone="neutral">Jogadas: {moves}</Pill>
          <Pill tone="success">
            {matchedPairIds.size}/{pairs.length} pares
          </Pill>
        </div>
      </div>
      <ProgressBar value={matchedPairIds.size} max={pairs.length} tone="success" />

      {!finished ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3">
          {deck.map((card) => {
            const isFlipped = flippedUids.includes(card.uid);
            const isMatched = matchedPairIds.has(card.pairId);
            const faceUp = isFlipped || isMatched;
            return (
              <button
                key={card.uid}
                type="button"
                disabled={paused || isMatched}
                onClick={() => handleFlip(card)}
                aria-label={faceUp ? `${card.label}${card.sublabel ? ` (${card.sublabel})` : ''}` : 'Carta virada para baixo'}
                className={`min-h-[108px] sm:min-h-[124px] rounded-2xl border p-2.5 flex flex-col items-center justify-center text-center transition-all duration-200 ${
                  isMatched
                    ? 'border-success/50 bg-success-soft dark:bg-emerald-950/40 opacity-85'
                    : faceUp
                      ? 'border-burgundy bg-card dark:border-gold shadow-sm'
                      : 'border-burgundy/30 bg-gradient-to-br from-burgundy to-[#2E0810] dark:from-navy-card dark:to-navy dark:border-navy-border hover:border-gold'
                }`}
              >
                {faceUp ? (
                  <>
                    <span
                      className={`${
                        card.kind === 'greek' ? 'font-greek text-xl sm:text-2xl font-bold' : 'text-xs sm:text-sm font-semibold leading-snug'
                      } text-fg`}
                    >
                      {card.label}
                    </span>
                    {card.kind === 'greek' && card.sublabel && (
                      <span className="mt-1 text-[10px] text-muted">{card.sublabel}</span>
                    )}
                    {isMatched && <Check className="h-4 w-4 mt-1.5 text-success dark:text-emerald-300" />}
                  </>
                ) : (
                  <span className="font-display text-2xl font-bold text-gold select-none">EK</span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-card p-6 text-center space-y-4">
          <Pill tone="gold">Baralho completo!</Pill>
          <h2 className="font-display text-3xl font-bold text-fg">Memória afiada como um escriba</h2>
          <p className="text-sm text-muted">
            Concluiu {pairs.length} pares em <strong>{moves} jogadas</strong> (mínimo possível: {idealMoves}).
          </p>
          <p className="font-mono text-3xl font-bold text-burgundy dark:text-gold">{finalScore} pts</p>
          <div className="flex flex-wrap justify-center gap-2">
            <PrimaryButton
              onClick={() => {
                seedBumpRef.current += 1;
                resetDeck(mode, seedBumpRef.current);
              }}
            >
              Novo baralho
            </PrimaryButton>
            <PrimaryButton onClick={() => onFinish(finalScore, mistakesRef.current)} className="bg-success hover:bg-success">
              Registar pontuação →
            </PrimaryButton>
          </div>
        </div>
      )}
    </div>
  );
}
