import { useMemo, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { GreekRichText } from '../components/GreekRichText';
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
import { useSettings } from '../contexts/SettingsContext';
import {
  DIPHTHONG_CATEGORY_LABELS,
  DIPHTHONG_TRAIL_ROUNDS,
  type DiphthongCategory,
} from '../data/expandedGamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic, splitWordAroundCluster } from '../lib/expandedGamesLogic';
import { audioService } from '../native/audio';
import { ttsAdapter } from '../native/tts';
import type { GameComponentProps, GameMistake } from './types';

const CATEGORIES: DiphthongCategory[] = ['proprio', 'improprio', 'dierese'];
const SESSION_SIZE = 10;

export default function DiphthongTrailGame({ onFinish, paused = false }: GameComponentProps) {
  const { settings } = useSettings();
  const greekMult = useGreekScaleMultiplier();
  const sessionSeed = useSessionSeed('a3');
  const missedStrongs = useMemo(() => readRematchStrongs('a3'), []);
  const { rounds, rematchCount } = useMemo(
    () =>
      prioritizeRematch(
        sampleDeterministic(DIPHTHONG_TRAIL_ROUNDS, DIPHTHONG_TRAIL_ROUNDS.length, sessionSeed).slice(0, SESSION_SIZE),
        missedStrongs,
        (r) => r.strongs,
      ),
    [sessionSeed, missedStrongs],
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<DiphthongCategory | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const finishedRef = useRef(false);

  const round = rounds[roundIdx]!;
  const parts = splitWordAroundCluster(round.word, round.cluster)!;
  const checked = picked !== null;
  const ok = picked === round.category;

  const choose = (cat: DiphthongCategory) => {
    if (checked || paused || finishedRef.current) return;
    setPicked(cat);
    const isOk = cat === round.category;
    playAnswerFeedback(isOk);
    if (isOk) {
      const delta = 30 + Math.min(15, streak * 5);
      setLastDelta(delta);
      setScore((s) => s + delta);
      setStreak((k) => k + 1);
    } else {
      setLastDelta(0);
      setStreak(0);
      mistakesRef.current.push({
        ...(round.strongs ? { strongs: round.strongs } : {}),
        topic: 'ditongos',
        prompt: `${round.word} (${round.cluster}) = ${DIPHTHONG_CATEGORY_LABELS[round.category].title}`,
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
    optionCount: CATEGORIES.length,
    canPick: !checked && !paused,
    onPick: (i) => choose(CATEGORIES[i]!),
    canAdvance: checked && !paused,
    onAdvance: next,
    paused,
  });

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="gold">Paragem {roundIdx + 1}/{rounds.length} · {round.ref}</Pill>
            {rematchCount > 0 && <Pill tone="burgundy">Foco nos erros</Pill>}
          </>
        }
        current={roundIdx}
        total={rounds.length}
        score={score}
        streak={streak}
        tone="gold"
      />

      <KeyboardHintBar />

      <Card className="p-4 sm:p-5 space-y-3.5">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            Classifique o grupo vocálico em destaque
          </p>
          <div className="flex items-center justify-center gap-2.5 px-1">
            <p
              lang="grc"
              className="font-greek font-bold text-fg leading-[1.55] break-all"
              style={{ fontSize: `${(2.6 * greekMult).toFixed(2)}rem` }}
            >
              {parts.before}
              <mark className="inline-block rounded-md bg-gold/25 px-1.5 leading-[1.3] text-burgundy dark:text-gold underline decoration-2 underline-offset-[0.18em]">
                {parts.marked}
              </mark>
              {parts.after}
            </p>
            <button
              type="button"
              aria-label={`Ouvir ${round.word}`}
              onClick={() => void ttsAdapter.speak({ text: round.word, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
              className="h-11 w-11 shrink-0 rounded-full border border-line text-muted hover:text-burgundy dark:hover:text-gold inline-flex items-center justify-center"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>
          <p className="text-xs text-muted">
            «{round.gloss}» · sílabas: <span lang="grc" className="font-greek text-sm">{round.erasmianSyllables}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {CATEGORIES.map((cat, i) => {
            let state: 'idle' | 'correct' | 'wrong' | 'dimmed' = 'idle';
            if (checked) {
              if (round.category === cat) state = 'correct';
              else if (picked === cat) state = 'wrong';
              else state = 'dimmed';
            }
            return (
              <GameOptionButton
                key={cat}
                disabled={checked || paused}
                onClick={() => choose(cat)}
                state={state}
                keyIndex={i}
                className="!text-left !px-3.5"
                sublabel={<GreekRichText text={DIPHTHONG_CATEGORY_LABELS[cat].hint} />}
              >
                {DIPHTHONG_CATEGORY_LABELS[cat].title}
              </GameOptionButton>
            );
          })}
        </div>

        {checked && (
          <GameFeedback
            ok={ok}
            okTitle="Certíssimo!"
            missTitle="Resposta:"
            correctText={DIPHTHONG_CATEGORY_LABELS[round.category].title}
            correctIsGreek={false}
            speakText={round.word}
            pointsLabel={ok ? `+${lastDelta} pts` : '0 pts'}
            explanation={round.explanation}
            nextLabel={roundIdx + 1 >= rounds.length ? 'Terminar' : 'Próxima paragem'}
            onNext={next}
          />
        )}
      </Card>
    </div>
  );
}
