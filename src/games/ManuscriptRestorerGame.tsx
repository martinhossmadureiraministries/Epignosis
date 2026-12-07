import { useMemo, useRef, useState } from 'react';
import { FileText } from 'lucide-react';
import {
  GameFeedback,
  GameHud,
  GameOptionButton,
  KeyboardHintBar,
  playAnswerFeedback,
  prioritizeRematch,
  readRematchStrongs,
  useGameKeyboard,
  useGreekScaleMultiplier,
} from '../components/game/GameUi';
import { Card, Pill } from '../components/ui/primitives';
import gamePackJson from '../data/generated/ntGamePack.json';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { audioService } from '../native/audio';
import type { GameComponentProps, GameMistake } from './types';

interface LacunaRound {
  id: string;
  ref: string;
  verseId: string;
  syntaxTag: string;
  explanationPt: string;
  strongs: string;
  contextBefore: string[];
  contextAfter: string[];
  correct: string;
  distractors: [string, string, string];
  parsingLabel: string;
  fullGreek: string;
}

const ALL_LACUNAE = (gamePackJson as unknown as { lacunae: LacunaRound[] }).lacunae;
const SESSION_SIZE = 10;

export default function ManuscriptRestorerGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('d1');
  const greekMult = useGreekScaleMultiplier();
  const missedStrongs = useMemo(() => readRematchStrongs('d1'), []);
  const { rounds, rematchCount } = useMemo(
    () => {
      // Rematch: junta lacunas erradas mesmo que tenham ficado fora da amostra de 10, sem perder variedade
      const sampled = sampleDeterministic(ALL_LACUNAE, ALL_LACUNAE.length, sessionSeed);
      const prio = prioritizeRematch(sampled, missedStrongs, (r) => r.strongs);
      return { rounds: prio.rounds.slice(0, SESSION_SIZE), rematchCount: Math.min(SESSION_SIZE, prio.rematchCount) };
    },
    [sessionSeed, missedStrongs],
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const finishedRef = useRef(false);

  const round = rounds[roundIdx]!;
  const options = useMemo(
    () => sampleDeterministic([round.correct, ...round.distractors], 4, 211 + roundIdx * 53),
    [round, roundIdx],
  );
  const checked = picked !== null;
  const ok = picked === round.correct;

  const choose = (opt: string) => {
    if (checked || paused || finishedRef.current) return;
    setPicked(opt);
    const isOk = opt === round.correct;
    playAnswerFeedback(isOk);
    if (isOk) {
      setScore((s) => s + 35);
    } else {
      mistakesRef.current.push({
        strongs: round.strongs,
        prompt: `Lacuna ${round.ref}: ${round.correct} (${round.parsingLabel})`,
      });
    }
  };

  const next = () => {
    if (!checked || finishedRef.current) return;
    if (roundIdx + 1 >= rounds.length) {
      finishedRef.current = true;
      audioService.sfx('win');
      onFinish(score, mistakesRef.current);
      return;
    }
    setRoundIdx((i) => i + 1);
    setPicked(null);
  };

  useGameKeyboard({
    optionCount: 4,
    canPick: !checked && !paused,
    onPick: (i) => choose(options[i]!),
    canAdvance: checked && !paused,
    onAdvance: next,
    paused,
  });

  const lacunaLabel = checked ? (ok ? round.correct : picked) : '···';
  const hasLeadingGap = round.contextBefore.length === 0;
  const hasTrailingGap = round.contextAfter.length === 0;

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      {/* Contrato de leitura: "Papiro X/10 · {ref}" imediatamente antes de "Pontos" */}
      <GameHud
        roundLabel={<Pill tone="gold">Papiro {roundIdx + 1}/{rounds.length} · {round.ref}</Pill>}
        current={roundIdx}
        total={rounds.length}
        score={score}
        tone="gold"
      />

      <KeyboardHintBar />

      <Card className="p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
              <FileText className="h-3.5 w-3.5" /> {round.syntaxTag}
            </p>
            <p className="text-xs sm:text-sm text-muted mt-1">
              Restaure a forma apagada pela concordância e regência.
            </p>
          </div>
          {rematchCount > 0 && <Pill tone="burgundy">Foco nos erros</Pill>}
        </div>

        <div className="relative rounded-2xl border border-gold/45 bg-gradient-to-br from-amber-50 to-yellow-100/70 dark:from-navy dark:to-[#1a0e14] px-4 py-4 sm:p-6 shadow-inner">
          {!hasLeadingGap && (
            <span className="absolute left-2 top-2 font-greek text-muted/40 text-lg select-none">…</span>
          )}
          <p
            dir="ltr"
            lang="grc"
            className="font-greek leading-[1.65] text-center text-fg dark:text-parchment"
            style={{ fontSize: `${(1.55 * greekMult).toFixed(2)}rem` }}
          >
            {round.contextBefore.join(' ')}{' '}
            <span
              className={`inline-block min-w-[3.2ch] rounded-md border-b-4 px-1.5 text-center font-bold ${
                !checked
                  ? 'border-burgundy/60 bg-burgundy/10 text-burgundy/70 dark:border-gold/60 dark:bg-gold/10 dark:text-gold/80'
                  : ok
                    ? 'border-success bg-success/15 text-success dark:text-emerald-300'
                    : 'border-danger bg-danger/15 text-danger line-through dark:text-red-300'
              }`}
            >
              {lacunaLabel}
            </span>{' '}
            {round.contextAfter.join(' ')}
            {!hasLeadingGap || !hasTrailingGap ? <span className="text-muted/50"> …</span> : null}
          </p>
          {checked && !ok && (
            <p className="text-center mt-2.5 text-sm font-semibold text-success dark:text-emerald-300">
              Forma restaurada: <span lang="grc" className="font-greek text-lg">{round.correct}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
          {options.map((opt, i) => {
            let state: 'idle' | 'correct' | 'wrong' | 'dimmed' = 'idle';
            if (checked) {
              if (opt === round.correct) state = 'correct';
              else if (picked === opt) state = 'wrong';
              else state = 'dimmed';
            }
            return (
              <GameOptionButton
                key={opt}
                disabled={checked || paused}
                onClick={() => choose(opt)}
                state={state}
                keyIndex={i}
                greek
                fontRem={1.65}
                className="!font-bold !min-h-[3.5rem] !px-2"
              >
                {opt}
              </GameOptionButton>
            );
          })}
        </div>

        {checked && (
          <GameFeedback
            ok={ok}
            okTitle="Lacuna restaurada com precisão!"
            missTitle="Reveja a regra:"
            correctText={round.correct}
            speakText={`${round.correct}. ${round.fullGreek}`}
            pointsLabel={ok ? '+35 pts' : '0 pts'}
            explanation={
              <div className="space-y-1.5">
                <p>
                  <strong lang="grc" className="font-greek text-base">{round.correct}</strong> · {round.parsingLabel}
                </p>
                <p>{round.explanationPt}</p>
                <p className="pt-1.5 border-t border-line/50 text-xs text-muted">
                  <strong>{round.ref}:</strong>{' '}
                  <span lang="grc" className="font-greek text-sm text-fg dark:text-parchment">{round.fullGreek}</span>
                </p>
              </div>
            }
            nextLabel={roundIdx + 1 >= rounds.length ? 'Terminar restauro' : 'Próximo fragmento'}
            onNext={next}
          />
        )}
      </Card>
    </div>
  );
}
