import { GreekRichText } from '../components/GreekRichText';
import { useMemo, useRef, useState } from 'react';
import { Crosshair, Lightbulb, Volume2 } from 'lucide-react';
import {
  GameFeedback,
  GameHud,
  GameOptionButton,
  KeyboardHintBar,
  playAnswerFeedback,
  readRematchStrongs,
  useGameKeyboard,
  useGreekScaleMultiplier,
} from '../components/game/GameUi';
import { Card, Pill } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { SEMANTIC_RADAR_ROUNDS } from '../data/phase13GamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { buildRadarSession, scoreRadarAnswer } from '../lib/phase13GamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { ttsAdapter } from '../native/tts';
import type { GameComponentProps, GameMistake } from './types';

function HighlightedVerse({
  text,
  target,
  occurrence = 1,
  fontRem,
}: {
  text: string;
  target: string;
  occurrence?: number;
  fontRem: number;
}) {
  const parts: Array<{ text: string; hit: boolean }> = [];
  let cursor = 0;
  let seen = 0;
  while (cursor <= text.length) {
    const idx = text.indexOf(target, cursor);
    if (idx < 0) {
      parts.push({ text: text.slice(cursor), hit: false });
      break;
    }
    if (idx > cursor) parts.push({ text: text.slice(cursor, idx), hit: false });
    seen++;
    parts.push({ text: target, hit: seen === occurrence });
    cursor = idx + target.length;
  }

  return (
    <p
      lang="grc"
      className="font-greek leading-[1.65] text-fg text-center sm:text-left"
      style={{ fontSize: `${fontRem.toFixed(2)}rem` }}
    >
      {parts.map((p, i) =>
        p.hit ? (
          <mark
            key={i}
            className="rounded-md bg-gold/25 text-burgundy dark:bg-gold/30 dark:text-gold-light px-1 py-0.5 box-decoration-clone font-bold ring-1 ring-gold/50"
          >
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </p>
  );
}

export default function RadarSemanticoGame({ onFinish, paused = false }: GameComponentProps) {
  const sessionSeed = useSessionSeed('c4');
  const { settings } = useSettings();
  const greekMult = useGreekScaleMultiplier();
  const missedStrongs = useMemo(() => readRematchStrongs('c4'), []);
  const session = useMemo(
    () => buildRadarSession(SEMANTIC_RADAR_ROUNDS, sessionSeed, 8, missedStrongs),
    [sessionSeed, missedStrongs],
  );
  const rematchCount = useMemo(
    () => session.filter((v) => missedStrongs.includes(v.round.strongs)).length,
    [session, missedStrongs],
  );

  const [idx, setIdx] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [usedClue, setUsedClue] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const finishedRef = useRef(false);

  const view = session[Math.min(idx, session.length - 1)]!;
  const round = view.round;
  const checked = pickedId !== null;
  const ok = checked && pickedId === round.correctId;
  const correctOption = round.options.find((o) => o.id === round.correctId)!;

  const choose = (senseId: string) => {
    if (checked || paused || finishedRef.current) return;
    const isOk = senseId === round.correctId;
    setPickedId(senseId);
    playAnswerFeedback(isOk);
    if (isOk) {
      const delta = scoreRadarAnswer(true, streak, usedClue);
      setLastDelta(delta);
      setScore((s) => s + delta);
      setStreak((k) => k + 1);
    } else {
      setLastDelta(0);
      setStreak(0);
      mistakesRef.current.push({
        strongs: round.strongs,
        topic: 'lexico',
        prompt: `${round.lemma} em ${round.ref} (${round.targetForm}) = ${correctOption.label}`,
      });
    }
  };

  const next = () => {
    if (!checked || finishedRef.current) return;
    void hapticsAdapter.tap();
    if (idx + 1 < session.length) {
      setIdx((i) => i + 1);
      setPickedId(null);
      setUsedClue(false);
      return;
    }
    finishedRef.current = true;
    audioService.sfx('win');
    onFinish(score, mistakesRef.current);
  };

  useGameKeyboard({
    optionCount: view.options.length,
    canPick: !checked && !paused,
    onPick: (i) => choose(view.options[i]!.id),
    canAdvance: checked && !paused,
    onAdvance: next,
    paused,
  });

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="neutral">
              Passagem {idx + 1}/{session.length} · {round.ref}
            </Pill>
            {rematchCount > 0 && <Pill tone="gold">Foco nos erros</Pill>}
          </>
        }
        current={idx}
        total={session.length}
        score={score}
        streak={streak}
        tone="burgundy"
      />

      <KeyboardHintBar />

      <Card className="p-4 sm:p-5 space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Crosshair className="h-4 w-4 shrink-0 text-burgundy dark:text-gold" />
            <div className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
              Sentido contextual de <span className="font-greek text-sm normal-case tracking-normal">{round.lemma}</span> · {round.strongs}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              void ttsAdapter.speak({ text: round.greekText, lang: 'el-GR', fallbackSystem: settings.pronunciation })
            }
            aria-label={`Ouvir ${round.ref} em grego`}
            title="Ouvir versículo completo"
            className="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl border border-line bg-card-alt/30 text-burgundy hover:bg-card-alt/60 dark:text-gold transition-colors"
          >
            <Volume2 className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="rounded-2xl border border-gold/30 bg-gradient-to-br from-parchment-card to-gold/[0.06] dark:from-navy dark:to-gold/[0.05] px-3.5 sm:px-5 py-3.5">
          <HighlightedVerse
            text={round.greekText}
            target={round.targetForm}
            occurrence={round.occurrence ?? 1}
            fontRem={1.32 * greekMult}
          />
          <p className="mt-2 text-[11px] text-muted text-center sm:text-left">
            <strong className="text-fg">{round.ref}</strong> · <span className="font-greek">{round.targetForm}</span> — {round.parsing}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 min-h-8">
          <p className="text-xs font-semibold text-fg">Qual o sentido preciso neste contexto?</p>
          {!checked && !usedClue && (
            <button
              type="button"
              onClick={() => {
                void hapticsAdapter.tap();
                setUsedClue(true);
              }}
              className="min-h-8 inline-flex items-center gap-1 text-[11px] font-bold text-gold-deep dark:text-gold hover:underline shrink-0"
            >
              <Lightbulb className="h-3.5 w-3.5" /> Pista contextual (−10 pts)
            </button>
          )}
          {usedClue && <Pill tone="gold">Pista usada (−10)</Pill>}
        </div>

        {usedClue && (
          <div className="rounded-xl border border-gold/35 bg-gold/[0.08] px-3 py-2 text-xs leading-relaxed text-fg/90 animate-fade-in">
            <strong>Pista: </strong>
            <GreekRichText text={round.clue} />
          </div>
        )}

        <div className="grid grid-cols-1 gap-2">
          {view.options.map((opt, i) => {
            let state: 'idle' | 'correct' | 'wrong' | 'dimmed' = 'idle';
            if (checked) {
              if (opt.id === round.correctId) state = 'correct';
              else if (opt.id === pickedId) state = 'wrong';
              else state = 'dimmed';
            }
            return (
              <GameOptionButton
                key={opt.id}
                onClick={() => choose(opt.id)}
                disabled={checked || paused}
                state={state}
                keyIndex={i}
                className="!text-left !px-3.5"
              >
                <span className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
                  <strong className="text-fg">{opt.label}</strong>
                  <span className="text-xs font-normal text-muted"><GreekRichText text={opt.nuance} /></span>
                </span>
              </GameOptionButton>
            );
          })}
        </div>

        {checked && (
          <GameFeedback
            ok={ok}
            okTitle={usedClue ? 'Leitura contextual certa (com pista)!' : 'Leitura contextual certa!'}
            missTitle="Sentido neste contexto:"
            correctText={correctOption.label}
            correctIsGreek={false}
            speakText={`${round.targetForm}, ${round.lemma}`}
            pointsLabel={ok ? `+${lastDelta} pts` : '0 pts'}
            explanation={round.explanation}
            nextLabel={idx + 1 < session.length ? 'Próxima passagem' : 'Fechar radar'}
            onNext={next}
          />
        )}
      </Card>
    </div>
  );
}
