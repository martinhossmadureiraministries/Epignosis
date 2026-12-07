import { Ear, RotateCw, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  GameFeedback,
  GameHud,
  GameOptionButton,
  playAnswerFeedback,
  prioritizeRematch,
  readRematchStrongs,
  useGameKeyboard,
  useGreekScaleMultiplier,
} from '../components/game/GameUi';
import { Card, Pill } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { DICTATION_ROUNDS } from '../data/phase12GamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { roundPoints, uniqueOptions } from '../lib/phase12GamesLogic';
import { audioService } from '../native/audio';
import { ttsAdapter } from '../native/tts';
import type { GameComponentProps, GameMistake } from './types';

const SESSION_SIZE = 8;

export default function OuvidoDoEscribaGame({ onFinish, paused = false }: GameComponentProps) {
  const { settings } = useSettings();
  const greekMult = useGreekScaleMultiplier();
  const sessionSeed = useSessionSeed('a2');
  const missedStrongs = useMemo(() => readRematchStrongs('a2'), []);
  const { rounds, rematchCount } = useMemo(() => {
    const sampled = sampleDeterministic(DICTATION_ROUNDS, DICTATION_ROUNDS.length, sessionSeed).map((r, i) => ({
      ...r,
      options: sampleDeterministic(uniqueOptions(r.correct, r.distractors), 4, sessionSeed + i * 31),
    }));
    const prio = prioritizeRematch(sampled, missedStrongs, (r) => r.strongs);
    return { rounds: prio.rounds.slice(0, SESSION_SIZE), rematchCount: Math.min(SESSION_SIZE, prio.rematchCount) };
  }, [sessionSeed, missedStrongs]);

  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const [listened, setListened] = useState(false);
  const mistakesRef = useRef<GameMistake[]>([]);
  const finishedRef = useRef(false);

  const round = rounds[roundIdx]!;
  const checked = picked !== null;
  const ok = picked === round.correct;

  const playAudio = (text: string) => {
    if (paused) return;
    setListened(true);
    void ttsAdapter.speak({ text, lang: 'el-GR', fallbackSystem: settings.pronunciation });
  };

  const choose = (opt: string) => {
    if (checked || paused || finishedRef.current) return;
    setPicked(opt);
    const isOk = opt === round.correct;
    playAnswerFeedback(isOk);
    if (isOk) {
      const delta = roundPoints(true, streak, 35);
      setLastDelta(delta);
      setScore((s) => s + delta);
      setStreak((k) => k + 1);
    } else {
      setLastDelta(0);
      setStreak(0);
      mistakesRef.current.push({
        strongs: round.strongs,
        prompt: `Ditado ${round.ref}: ${round.before.replace('____', round.correct)} ${round.after}`.trim(),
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
    const nextRound = rounds[roundIdx + 1]!;
    setRoundIdx((i) => i + 1);
    setPicked(null);
    setListened(false);
    playAudio(nextRound.speechText);
  };

  useGameKeyboard({
    optionCount: 4,
    canPick: !checked && !paused,
    onPick: (i) => choose(round.options[i]!),
    canAdvance: checked && !paused,
    onAdvance: next,
    paused,
  });

  // Atalho R: repetir ditado (sem conflito com A–D / 1–4)
  const audioRef = useRef({ playAudio, speechText: round.speechText });
  useEffect(() => {
    audioRef.current = { playAudio, speechText: round.speechText };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        audioRef.current.playAudio(audioRef.current.speechText);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused]);

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="burgundy">Ditado {roundIdx + 1}/{rounds.length}</Pill>
            {rematchCount > 0 && <Pill tone="gold">Foco nos erros</Pill>}
          </>
        }
        current={roundIdx}
        total={rounds.length}
        score={score}
        streak={streak}
        tone="gold"
      />

      <div className="hidden md:flex items-center justify-end gap-2 text-[11px] text-muted -mb-1">
        <kbd className="kbd-hint">R</kbd><span>repetir áudio</span><span>·</span>
        <kbd className="kbd-hint">1</kbd>–<kbd className="kbd-hint">4</kbd><span>escolher</span><span>·</span>
        <kbd className="kbd-hint">Enter</kbd><span>avançar</span>
      </div>

      <Card className="p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center gap-3 rounded-2xl border border-gold/35 bg-gradient-to-br from-burgundy to-[#2B0710] p-3.5 sm:p-4 text-parchment">
          <button
            type="button"
            disabled={paused}
            onClick={() => playAudio(round.speechText)}
            className="h-14 w-14 rounded-2xl bg-gold text-navy inline-flex items-center justify-center shrink-0 shadow-lg hover:bg-gold-light active:scale-95 transition-[background-color,transform]"
            aria-label="Ouvir palavra ditada"
          >
            <Volume2 className="h-6 w-6" />
          </button>
          <div className="text-left flex-1 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-light inline-flex items-center gap-1.5">
              <Ear className="h-3.5 w-3.5" /> Ditado cego · grafia oculta
            </p>
            <p className="text-xs sm:text-sm text-parchment/90 mt-0.5 leading-snug">
              O ouvido não distingue η de ῃ nem ο de ω. Deixe a <strong>sintaxe</strong> decidir.
            </p>
          </div>
          <button
            type="button"
            disabled={paused}
            onClick={() => playAudio(round.speechText)}
            className="min-h-10 shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-2.5 text-xs font-semibold text-parchment hover:bg-white/10"
          >
            <RotateCw className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Repetir</span>
          </button>
        </div>

        <div className="text-center space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Contexto · {round.ref}</p>
          <p
            lang="grc"
            className="font-greek text-fg leading-[1.65]"
            style={{ fontSize: `${(1.55 * greekMult).toFixed(2)}rem` }}
          >
            {round.before.split('____')[0]}
            <span
              className={`inline-block min-w-[4.2rem] mx-1 px-2 rounded-lg border-b-2 ${
                checked
                  ? ok
                    ? 'border-success text-success dark:text-emerald-300 bg-success-soft/60'
                    : 'border-danger text-danger dark:text-red-300 bg-danger-soft/60'
                  : 'border-gold text-muted bg-gold/10'
              }`}
            >
              {checked ? (ok ? round.correct : picked) : '· · ·'}
            </span>
            {round.before.split('____')[1]} {round.after}
          </p>
          <p className="text-[11px] text-muted">
            Regra: <strong className="text-fg">{round.rule}</strong>
            {!listened && !checked && ' — toque no altifalante.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
          {round.options.map((opt, i) => {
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
                fontRem={1.75}
                className="!font-bold !min-h-[3.75rem] !px-2"
              >
                {opt}
              </GameOptionButton>
            );
          })}
        </div>

        {checked && (
          <GameFeedback
            ok={ok}
            okTitle="Grafia exata!"
            missTitle="Grafia correta:"
            correctText={round.correct}
            speakText={`${round.correct}. ${round.before.replace('____', round.correct)} ${round.after}`}
            pointsLabel={ok ? `+${lastDelta} pts` : '0 pts'}
            explanation={round.explanation}
            nextLabel={roundIdx + 1 < rounds.length ? 'Próximo ditado' : 'Concluir ditado'}
            onNext={next}
          />
        )}
      </Card>
    </div>
  );
}
