import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { GreekRichText } from '../components/GreekRichText';
import { GameHud, readRematchStrongs, useGreekScaleMultiplier } from '../components/game/GameUi';
import { Pill, PrimaryButton, SecondaryButton } from '../components/ui/primitives';
import { MEMORY_PARADIGM_PAIRS } from '../data/gamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { makeMemoryPairs, type MemoryLevel, type MemoryMode } from '../lib/memoryLevels';
import { createMemoryDeck, type MemoryCardItem, type MemoryPairSeed } from '../lib/greekGamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { ttsAdapter } from '../native/tts';
import { useSettings } from '../contexts/SettingsContext';
import type { GameComponentProps, GameMistake } from './types';

export default function MemoryGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('memory');
  const greekMult = useGreekScaleMultiplier();
  const { settings } = useSettings();
  const [mode, setMode] = useState<MemoryMode>('analysis');
  const [level, setLevel] = useState<MemoryLevel>('padrao');
  const seedBumpRef = useRef(0);
  const [pairs, setPairs] = useState<MemoryPairSeed[]>(() => MEMORY_PARADIGM_PAIRS);
  const [deck, setDeck] = useState<MemoryCardItem[]>(() => createMemoryDeck(MEMORY_PARADIGM_PAIRS, 23 + sessionSeed));
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [finished, setFinished] = useState(false);
  const [rematchCount, setRematchCount] = useState(0);
  const timeoutRef = useRef<number | null>(null);
  const lockRef = useRef(false);
  const mistakesRef = useRef<GameMistake[]>([]);
  const missedPairsRef = useRef<Set<string>>(new Set());
  const [missedCount, setMissedCount] = useState(0);

  const clearPendingTimeout = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearPendingTimeout();
      lockRef.current = false;
    };
  }, []);

  const resetDeck = (nextMode: MemoryMode, nextLevel: MemoryLevel, bump: number) => {
    clearPendingTimeout();
    lockRef.current = false;
    mistakesRef.current = [];
    missedPairsRef.current = new Set();
    setMissedCount(0);
    const missed = readRematchStrongs('memory');
    const nextPairs = makeMemoryPairs(nextMode, nextLevel, sessionSeed + bump * 17, missed);
    setRematchCount(
      nextMode === 'gloss' ? nextPairs.filter((p) => missed.includes(p.pairId)).length : 0,
    );
    setPairs(nextPairs);
    setDeck(createMemoryDeck(nextPairs, 23 + bump * 31 + sessionSeed));
    setFlippedUids([]);
    setMatchedPairIds(new Set());
    setMoves(0);
    setFinished(false);
  };

  const changeMode = (nextMode: MemoryMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    seedBumpRef.current += 1;
    resetDeck(nextMode, level, seedBumpRef.current);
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
        setMissedCount(missedPairsRef.current.size);
        const pair = pairs.find((p) => p.pairId === pid);
        if (!pair) continue;
        mistakesRef.current.push({
          ...(mode === 'gloss' ? { strongs: pair.pairId, topic: 'lexico' } : {}),
          prompt:
            mode === 'analysis'
              ? `Análise morfológica: ${pair.greek} = ${pair.analysis}`
              : `Glosa: ${pair.greek} = ${pair.analysis}`,
        });
      }
      lockRef.current = true;
      timeoutRef.current = window.setTimeout(() => {
        setFlippedUids([]);
        lockRef.current = false;
        timeoutRef.current = null;
      }, 700);
    }
  };

  const idealMoves = pairs.length;
  const liveScore = Math.max(20, 240 - Math.max(0, moves - idealMoves) * 12);

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-line bg-card p-1" role="tablist" aria-label="Modo de memória">
          {(
            [
              ['analysis', 'Forma ↔ Análise'],
              ['gloss', 'Lema ↔ Glosa'],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => changeMode(m)}
              className={`min-h-9 rounded-lg px-3 text-xs font-bold transition-colors ${
                mode === m ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'text-muted hover:text-fg'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            seedBumpRef.current += 1;
            resetDeck(mode, level, seedBumpRef.current);
          }}
          className="min-h-9 px-2.5 text-xs font-semibold text-muted hover:text-fg"
        >
          Baralhar de novo
        </button>
      </div>

      <div className="rounded-xl border border-line bg-card p-3 space-y-2">
        <label htmlFor="memory-level" className="block text-sm font-bold">Nível do baralho</label>
        <select id="memory-level" value={level} disabled={paused} onChange={event => { const next = event.target.value as MemoryLevel; if (next === level) return; setLevel(next); seedBumpRef.current += 1; resetDeck(mode, next, seedBumpRef.current); }} className="w-full min-h-11 rounded-xl border border-line bg-card px-3 text-sm">
          <option value="orientado">Orientado · 4 pares · treino sem XP</option><option value="padrao">Padrão · 6 pares · partida registável</option><option value="desafio">Desafio · 8 pares · treino sem XP</option>
        </select>
        <p className="text-xs text-muted">Mudar de nível, modo ou baralhar reinicia a ronda. Os níveis de treino não gravam partida, recorde, XP ou cartões; o padrão mantém as regras e o histórico anteriores.</p>
      </div>
      <GameHud
        roundLabel={
          <>
            <Pill tone="neutral">Jogadas: {moves}</Pill><Pill tone="neutral">{matchedPairIds.size}/{pairs.length} pares</Pill>{level !== 'padrao' && <Pill tone="gold">Treino · sem registo</Pill>}
            {rematchCount > 0 && <Pill tone="gold">Foco nos erros</Pill>}
          </>
        }
        current={matchedPairIds.size}
        total={pairs.length}
        score={liveScore}
        tone="success"
      />

      {!finished ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-2.5">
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
                className={`min-h-[92px] sm:min-h-[112px] rounded-xl border-2 p-2 flex flex-col items-center justify-center text-center transition-[background-color,border-color,transform,box-shadow] duration-200 active:scale-[0.97] ${
                  isMatched
                    ? 'border-success/60 bg-success-soft/80 dark:bg-emerald-950/40 animate-pop-in'
                    : faceUp
                      ? 'border-burgundy bg-card dark:border-gold shadow-md scale-[1.01]'
                      : 'border-burgundy/30 bg-gradient-to-br from-burgundy to-[#2E0810] dark:from-navy-card dark:to-navy dark:border-navy-border hover:border-gold shadow-sm'
                }`}
              >
                {faceUp ? (
                  <>
                    <span
                      className={`${card.kind === 'greek' ? 'font-greek font-bold' : 'text-[11px] sm:text-[13px] font-semibold leading-snug'} text-fg break-words`}
                      style={card.kind === 'greek' ? { fontSize: `${(1.3 * greekMult).toFixed(2)}rem` } : undefined}
                    >
                      {card.kind === 'greek' ? card.label : <GreekRichText text={card.label} />}
                    </span>
                    {card.kind === 'greek' && card.sublabel && (
                      <span className="mt-1 text-[10px] text-muted">{card.sublabel}</span>
                    )}
                    {isMatched && <Check className="h-3.5 w-3.5 mt-1 text-success dark:text-emerald-300" />}
                  </>
                ) : (
                  <span className="font-display text-2xl font-bold text-gold select-none">EK</span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-card p-5 sm:p-6 text-center space-y-4 animate-pop-in">
          <Pill tone="gold">Baralho completo!</Pill>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-fg">Memória afiada como um escriba</h2>
          <p className="text-sm text-muted">
            {pairs.length} pares em <strong className="text-fg">{moves} jogadas</strong> (mínimo: {idealMoves})
            {missedCount > 0 && ` · ${missedCount} ${missedCount === 1 ? 'par hesitou' : 'pares hesitaram'}`}
          </p>
          <p className="font-mono text-3xl font-bold text-burgundy dark:text-gold">{liveScore} pts</p>{level !== 'padrao' && <p role="status" className="text-sm text-muted">Pontuação de treino apenas nesta sessão, sem XP, recorde ou alteração de cartões.</p>}
          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-2">
            <SecondaryButton
              onClick={() => {
                for (const p of pairs) {
                  if (missedPairsRef.current.has(p.pairId)) {
                    void ttsAdapter.speak({ text: p.greek, lang: 'el-GR', fallbackSystem: settings.pronunciation });
                    break;
                  }
                }
                seedBumpRef.current += 1;
                resetDeck(mode, level, seedBumpRef.current);
              }}
              className="justify-center"
            >
              Treinar novo baralho
            </SecondaryButton>
            {level === 'padrao' && <PrimaryButton onClick={() => onFinish(liveScore, mistakesRef.current)} className="justify-center">
              Registar pontuação →
            </PrimaryButton>}
          </div>
        </div>
      )}
    </div>
  );
}
