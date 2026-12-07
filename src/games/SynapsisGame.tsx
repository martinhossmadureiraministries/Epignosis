import { useMemo, useRef, useState } from 'react';
import { ChevronDown, Droplet, Lightbulb, Shuffle, Target, Volume2, X } from 'lucide-react';
import { GreekRichText } from '../components/GreekRichText';
import {
  GameHud,
  GameOptionButton,
  KeyboardHintBar,
  playAnswerFeedback,
  readRematchStrongs,
  useGameKeyboard,
  useGreekScaleMultiplier,
} from '../components/game/GameUi';
import { Card, Pill, PrimaryButton, SecondaryButton } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { SEMANTIC_FIELDS } from '../data/phase13GamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { buildSynapsisBoard, evaluateSynapsisSelection, scoreSynapsis } from '../lib/phase13GamesLogic';
import { seededRandom } from '../lib/greekGamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { ttsAdapter } from '../native/tts';
import type { GameComponentProps, GameMistake } from './types';

const MAX_MISTAKES = 4;

const DIFFICULTY_BAR: Record<number, string> = {
  1: 'border-l-emerald-500 bg-emerald-500/[0.06]',
  2: 'border-l-gold bg-gold/[0.08]',
  3: 'border-l-burgundy bg-burgundy/[0.06] dark:border-l-rose-400 dark:bg-rose-400/[0.07]',
};

export default function SynapsisGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('c2');
  const { settings } = useSettings();
  const greekMult = useGreekScaleMultiplier();
  const missedStrongs = useMemo(() => readRematchStrongs('c2'), []);

  const { board, rematchCount } = useMemo(() => {
    if (missedStrongs.length === 0) return { board: buildSynapsisBoard(SEMANTIC_FIELDS, sessionSeed), rematchCount: 0 };
    const missed = new Set(missedStrongs);
    let best = buildSynapsisBoard(SEMANTIC_FIELDS, sessionSeed);
    let bestHits = best.tiles.filter((t) => missed.has(t.strongs)).length;
    for (let k = 1; k <= 24 && bestHits < 8; k++) {
      const candidate = buildSynapsisBoard(SEMANTIC_FIELDS, sessionSeed + k * 101);
      const hits = candidate.tiles.filter((t) => missed.has(t.strongs)).length;
      if (hits > bestHits) {
        best = candidate;
        bestHits = hits;
      }
    }
    return { board: best, rematchCount: new Set(best.tiles.filter((t) => missed.has(t.strongs)).map((t) => t.fieldId)).size };
  }, [sessionSeed, missedStrongs]);

  const [selected, setSelected] = useState<string[]>([]);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintText, setHintText] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);
  const [shuffleNonce, setShuffleNonce] = useState(0);
  const [finished, setFinished] = useState(false);
  const mistakesRef = useRef<GameMistake[]>([]);
  const finishedRef = useRef(false);

  const solvedSet = new Set(solvedIds);
  const visibleSet = new Set([...solvedIds, ...revealedIds]);

  const remainingTiles = useMemo(() => {
    const hidden = new Set([...solvedIds, ...revealedIds]);
    const remaining = board.tiles.filter((t) => !hidden.has(t.fieldId));
    if (shuffleNonce === 0) return remaining;
    const rand = seededRandom(sessionSeed + shuffleNonce * 7919);
    const arr = [...remaining];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j]!, arr[i]!];
    }
    return arr;
  }, [board, solvedIds, revealedIds, shuffleNonce, sessionSeed]);

  const liveScore = scoreSynapsis({ solvedFields: solvedIds.length, mistakes, hintsUsed });

  const finishOnce = (finalSolved: number, finalMistakes: number, finalHints: number) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setFinished(true);
    audioService.sfx('win');
    onFinish(
      scoreSynapsis({ solvedFields: finalSolved, mistakes: finalMistakes, hintsUsed: finalHints }),
      mistakesRef.current,
    );
  };

  const toggleTile = (tileId: string) => {
    if (paused || finished) return;
    void hapticsAdapter.selection();
    setHintText(null);
    setSelected((prev) => {
      if (prev.includes(tileId)) return prev.filter((id) => id !== tileId);
      if (prev.length >= 4) return [...prev.slice(1), tileId];
      return [...prev, tileId];
    });
  };

  const submitGroup = () => {
    if (paused || finished || selected.length !== 4) return;
    const evaluation = evaluateSynapsisSelection(selected, board);
    if (evaluation.status === 'exact') {
      playAnswerFeedback(true);
      const nextSolved = [...solvedIds, evaluation.field.id];
      setSolvedIds(nextSolved);
      setOpenNoteId(evaluation.field.id);
      setSelected([]);
      setHintText(null);
      if (nextSolved.length === 4) finishOnce(4, mistakes, hintsUsed);
      return;
    }

    playAnswerFeedback(false);
    const nextMistakes = mistakes + 1;
    setMistakes(nextMistakes);
    setShakeKey((k) => k + 1);

    const involvedFieldIds = [...new Set(selected.map((id) => board.tiles.find((t) => t.tileId === id)!.fieldId))];
    for (const fid of involvedFieldIds) {
      const field = board.fields.find((f) => f.id === fid)!;
      const firstTile = board.tiles.find((t) => selected.includes(t.tileId) && t.fieldId === fid)!;
      if (mistakesRef.current.some((m) => m.strongs === firstTile.strongs)) continue;
      mistakesRef.current.push({
        strongs: firstTile.strongs,
        topic: 'lexico',
        prompt: `Campo de ${firstTile.lemma} (${firstTile.gloss}) → ${field.title}`,
      });
    }

    setHintText(
      evaluation.status === 'one-away'
        ? 'Quase! 3 das 4 palavras pertencem ao mesmo campo — falta trocar apenas 1.'
        : 'Estas 4 palavras não formam um único campo semântico. Procure o critério comum exato.',
    );

    if (nextMistakes >= MAX_MISTAKES) {
      const unsolved = board.fields.map((f) => f.id).filter((id) => !solvedSet.has(id));
      // Regista também os campos que ficaram por resolver para orientar as lições
      for (const fid of unsolved) {
        const field = board.fields.find((f) => f.id === fid)!;
        const item = field.items[0];
        if (!mistakesRef.current.some((m) => m.prompt.includes(field.title))) {
          mistakesRef.current.push({
            strongs: item.strongs,
            topic: 'lexico',
            prompt: `Campo por consolidar: ${field.title} (${field.items.map((i) => i.lemma).join(', ')})`,
          });
        }
      }
      setRevealedIds(unsolved);
      setSelected([]);
      finishOnce(solvedIds.length, nextMistakes, hintsUsed);
    }
  };

  const requestHint = () => {
    if (paused || finished) return;
    void hapticsAdapter.tap();
    const anchorId = selected[0] ?? remainingTiles[0]?.tileId;
    const anchor = board.tiles.find((t) => t.tileId === anchorId);
    if (!anchor) return;
    const field = board.fields.find((f) => f.id === anchor.fieldId)!;
    const mates = board.tiles
      .filter((t) => t.fieldId === field.id && t.tileId !== anchor.tileId)
      .map((t) => t.lemma);
    setHintsUsed((h) => h + 1);
    setHintText(
      `${anchor.lemma} (${anchor.gloss}) liga-se a «${field.title}» — uma das companheiras é ${mates[0]}.`,
    );
  };

  useGameKeyboard({
    optionCount: Math.min(9, remainingTiles.length),
    canPick: !paused && !finished,
    onPick: (i) => {
      const tile = remainingTiles[i];
      if (tile) toggleTile(tile.tileId);
    },
    canAdvance: !paused && !finished && selected.length === 4,
    onAdvance: submitGroup,
    paused,
  });

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="burgundy">Campos {solvedIds.length}/4</Pill>
            {rematchCount > 0 && <Pill tone="gold">Foco nos erros</Pill>}
          </>
        }
        extra={
          <span
            className="inline-flex items-center gap-0.5 ml-1"
            aria-label={`${MAX_MISTAKES - mistakes} tentativas restantes`}
            title="Tentativas restantes"
          >
            {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
              <Droplet
                key={i}
                className={`h-4 w-4 transition-colors ${
                  i < MAX_MISTAKES - mistakes ? 'fill-gold text-gold-deep dark:text-gold' : 'text-line-strong opacity-40'
                }`}
              />
            ))}
          </span>
        }
        current={solvedIds.length}
        total={4}
        score={liveScore}
        tone="gold"
      />

      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted leading-snug">
          Toque em <strong className="text-fg">4 palavras</strong> do mesmo campo (sinónimos parciais são armadilhas!).
        </p>
        <span className="hidden md:inline">
          <KeyboardHintBar advanceKey={false} />
        </span>
      </div>

      {/* Campos resolvidos / revelados */}
      {(solvedIds.length > 0 || revealedIds.length > 0) && (
        <div className="space-y-2">
          {board.fields
            .filter((f) => visibleSet.has(f.id))
            .map((f) => {
              const wasSolved = solvedSet.has(f.id);
              const isOpen = openNoteId === f.id;
              return (
                <div
                  key={f.id}
                  className={`rounded-xl border border-line/70 border-l-4 px-3.5 py-2.5 animate-pop-in ${DIFFICULTY_BAR[f.difficulty]} ${
                    wasSolved ? '' : 'opacity-85'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setOpenNoteId(isOpen ? null : f.id)}
                      aria-expanded={isOpen}
                      className="min-w-0 flex-1 text-left"
                    >
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-muted">
                        {wasSolved ? 'Campo ligado' : 'Não resolvido'} · toque para nota exegética
                      </span>
                      <span className="font-display text-base sm:text-lg font-bold text-fg leading-tight">
                        {f.title}
                      </span>
                    </button>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted transition-transform cursor-pointer ${isOpen ? 'rotate-180' : ''}`}
                      onClick={() => setOpenNoteId(isOpen ? null : f.id)}
                    />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-greek text-base sm:text-lg text-fg/95">
                    {f.items.map((item) => (
                      <button
                        key={item.strongs}
                        type="button"
                        onClick={() =>
                          void ttsAdapter.speak({ text: item.lemma, lang: 'el-GR', fallbackSystem: settings.pronunciation })
                        }
                        title={`${item.gloss} · tocar para ouvir`}
                        className="inline-flex items-center gap-1 hover:text-burgundy dark:hover:text-gold min-h-7"
                      >
                        {item.lemma}
                        <Volume2 className="h-3 w-3 opacity-40" />
                      </button>
                    ))}
                  </div>
                  {isOpen && (
                    <p className="mt-2 pt-2 border-t border-line/60 text-xs sm:text-[13px] leading-relaxed text-fg/90 animate-fade-in">
                      <GreekRichText text={f.nuance} />
                    </p>
                  )}
                </div>
              );
            })}
        </div>
      )}

      {/* Grelha 4×4 de azulejos restantes */}
      {remainingTiles.length > 0 && (
        <Card className="p-2.5 sm:p-4">
          <div key={shakeKey} className={`grid grid-cols-4 gap-1.5 sm:gap-2.5 ${shakeKey > 0 ? 'animate-shake' : ''}`}>
            {remainingTiles.map((tile, idx) => {
              const isSel = selected.includes(tile.tileId);
              return (
                <GameOptionButton
                  key={tile.tileId}
                  onClick={() => toggleTile(tile.tileId)}
                  state={isSel ? 'selected' : 'idle'}
                  disabled={paused}
                  greek
                  fontRem={1.18}
                  ariaLabel={`${tile.lemma}${isSel ? ', selecionada' : ''}`}
                  className="!min-h-[3.6rem] sm:!min-h-[4.25rem] !px-1 !py-2 !rounded-xl"
                  keyIndex={idx < 9 ? idx : undefined}
                >
                  <span style={{ fontSize: `calc(clamp(0.68rem, 2.95vw, 1.18rem) * ${greekMult})` }} className="leading-tight block whitespace-nowrap [word-break:keep-all]">
                    {tile.lemma}
                  </span>
                </GameOptionButton>
              );
            })}
          </div>
        </Card>
      )}

      {hintText && (
        <div
          role="status"
          className="rounded-xl border border-gold/45 bg-gold/[0.10] px-3.5 py-2.5 text-xs sm:text-sm text-fg animate-pop-in"
        >
          <GreekRichText text={hintText} />
        </div>
      )}

      {!finished && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5 pb-2">
          <SecondaryButton
            onClick={() => {
              void hapticsAdapter.tap();
              setShuffleNonce((n) => n + 1);
            }}
            disabled={paused}
            className="!min-h-11 !px-3 text-xs flex-1 sm:flex-none"
          >
            <Shuffle className="h-4 w-4" /> Baralhar
          </SecondaryButton>
          <SecondaryButton
            onClick={requestHint}
            disabled={paused || remainingTiles.length === 0}
            className="!min-h-11 !px-3 text-xs flex-1 sm:flex-none"
            title="Revela uma ligação (custa 15 pts)"
          >
            <Lightbulb className="h-4 w-4" /> Pista <span className="opacity-60">−15</span>
          </SecondaryButton>
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => setSelected([])}
              className="min-h-11 px-2.5 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-fg"
            >
              <X className="h-4 w-4" /> Limpar
            </button>
          )}
          <PrimaryButton
            onClick={submitGroup}
            disabled={paused || selected.length !== 4}
            className="!min-h-11 text-xs sm:text-sm w-full sm:w-auto sm:ml-auto"
          >
            <Target className="h-4 w-4" />
            Ligar campo ({selected.length}/4)
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
