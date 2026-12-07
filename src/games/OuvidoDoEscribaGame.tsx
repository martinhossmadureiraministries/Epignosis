import { Ear, Flame, RotateCw, Volume2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { DICTATION_ROUNDS } from '../data/phase12GamesData';
import { useSessionSeed } from '../hooks/useSessionSeed';
import { sampleDeterministic } from '../lib/expandedGamesLogic';
import { nextStreak, roundPoints, uniqueOptions } from '../lib/phase12GamesLogic';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { ttsAdapter } from '../native/tts';
import type { GameComponentProps, GameMistake } from './types';

const SESSION_SIZE = 8;

export default function OuvidoDoEscribaGame({ onFinish, paused = false }: GameComponentProps) {
  const { settings } = useSettings();
  const sessionSeed = useSessionSeed('a2');
  const rounds = useMemo(
    () =>
      sampleDeterministic(DICTATION_ROUNDS, SESSION_SIZE, sessionSeed).map((r, i) => ({
        ...r,
        options: sampleDeterministic(uniqueOptions(r.correct, r.distractors), 4, sessionSeed + i * 31),
      })),
    [sessionSeed],
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [listened, setListened] = useState(false);
  const mistakesRef = useRef<GameMistake[]>([]);

  const round = rounds[roundIdx]!;
  const checked = picked !== null;
  const ok = picked === round.correct;

  const playAudio = (text: string) => {
    if (paused) return;
    setListened(true);
    void ttsAdapter.speak({ text, lang: 'el-GR', fallbackSystem: settings.pronunciation });
  };

  const choose = (opt: string) => {
    if (checked || paused) return;
    setPicked(opt);
    if (opt === round.correct) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
  };

  const next = () => {
    if (!checked) return;
    const gained = roundPoints(ok, streak, 35);
    const finalScore = score + gained;
    if (!ok) {
      mistakesRef.current.push({
        strongs: round.strongs,
        prompt: `Ditado ${round.ref}: ${round.before.replace('____', round.correct)} ${round.after}`.trim(),
      });
    }
    if (roundIdx + 1 >= rounds.length) {
      onFinish(finalScore, mistakesRef.current);
      return;
    }
    const nextRound = rounds[roundIdx + 1]!;
    setScore(finalScore);
    setStreak(nextStreak(ok, streak));
    setRoundIdx((i) => i + 1);
    setPicked(null);
    setListened(false);
    playAudio(nextRound.speechText);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Pill tone="burgundy">Ditado {roundIdx + 1}/{rounds.length}</Pill>
          {streak >= 2 && (
            <Pill tone="gold">
              <Flame className="h-3 w-3" /> {streak} seguidos
            </Pill>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={rounds.length} />

      <div className="rounded-2xl border border-line bg-card shadow-card p-4 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-gold/35 bg-gradient-to-br from-burgundy to-[#2B0710] p-4 sm:p-5 text-parchment">
          <button
            type="button"
            disabled={paused}
            onClick={() => playAudio(round.speechText)}
            className="h-16 w-16 rounded-2xl bg-gold text-navy inline-flex items-center justify-center shrink-0 shadow-lg hover:bg-gold-light active:scale-95 transition-[background-color,transform]"
            aria-label="Ouvir palavra ditada"
          >
            <Volume2 className="h-7 w-7" />
          </button>
          <div className="text-center sm:text-left flex-1 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-light inline-flex items-center gap-1.5 justify-center sm:justify-start">
              <Ear className="h-3.5 w-3.5" /> Ditado cego · grafia oculta
            </p>
            <p className="text-sm text-parchment/90 mt-1 leading-snug">
              Ouça a palavra: o ouvido não distingue η de ῃ nem ο de ω. Deixe a <strong>sintaxe</strong> decidir a grafia.
            </p>
          </div>
          <button
            type="button"
            disabled={paused}
            onClick={() => playAudio(round.speechText)}
            className="min-h-10 inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3 text-xs font-semibold text-parchment hover:bg-white/10"
          >
            <RotateCw className="h-3.5 w-3.5" /> Repetir
          </button>
        </div>

        <div className="text-center space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Contexto · {round.ref}</p>
          <p lang="grc" className="font-greek text-2xl sm:text-3xl text-fg leading-relaxed">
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
            Regra fonética em jogo: <strong className="text-fg">{round.rule}</strong>
            {!listened && !checked && ' — toque no altifalante para ouvir.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {round.options.map((opt) => {
            const isSel = picked === opt;
            const isCorrect = opt === round.correct;
            let cls = 'border-line bg-elevated/50 text-fg hover:border-burgundy/50 dark:hover:border-gold/60';
            if (checked) {
              if (isCorrect) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
              else if (isSel) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
              else cls = 'border-line bg-card opacity-45 text-muted';
            }
            return (
              <button
                key={opt}
                type="button"
                disabled={checked || paused}
                onClick={() => choose(opt)}
                className={`min-h-16 rounded-xl border-2 px-3 py-2.5 font-greek text-2xl sm:text-3xl font-bold transition-colors ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {checked && (
          <div
            className={`rounded-xl border p-4 text-sm space-y-2 animate-pop-in ${
              ok
                ? 'border-success/30 bg-success-soft/70 text-fg dark:bg-emerald-950/35 dark:text-emerald-100'
                : 'border-gold/45 bg-gold/10 text-fg'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">
                {ok ? `Grafia exata! +${roundPoints(true, streak, 35)} pts` : `Grafia correta: ${round.correct}`}
              </p>
              <button
                type="button"
                onClick={() => void ttsAdapter.speak({ text: `${round.correct}. ${round.before.replace('____', round.correct)} ${round.after}`, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-burgundy dark:text-gold hover:underline"
              >
                <Volume2 className="h-3.5 w-3.5" /> Ouvir frase inteira
              </button>
            </div>
            <p className="leading-relaxed">{round.explanation}</p>
            <div className="flex justify-end pt-1">
              <PrimaryButton onClick={next}>
                {roundIdx + 1 < rounds.length ? 'Próximo ditado →' : 'Concluir ditado'}
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
