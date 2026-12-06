import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { TRANSLIT_BLITZ_WORDS } from '../../data/gamesData';
import { matchTransliteration } from '../../lib/greekGamesLogic';
import { playGameSfx } from '../../lib/greekAudio';

interface FallingWord {
  uid: number;
  greek: string;
  gloss: string;
  hint: string;
  xPct: number;
  yPct: number;
  speedPctPerSec: number;
}

interface TransliterationBlitzProps {
  onFinishScore: (score: number) => void;
  onExit: () => void;
}

export const TransliterationBlitz: React.FC<TransliterationBlitzProps> = ({
  onFinishScore,
  onExit,
}) => {
  const [phase, setPhase] = useState<'title' | 'playing' | 'paused' | 'gameover'>('title');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [typed, setTyped] = useState('');
  const [words, setWords] = useState<FallingWord[]>([]);
  const [feedback, setFeedback] = useState<string>('');

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const wordsRef = useRef<FallingWord[]>(words);
  wordsRef.current = words;
  const livesRef = useRef(lives);
  livesRef.current = lives;
  const scoreRef = useRef(score);
  scoreRef.current = score;

  const uidCounter = useRef(1);
  const spawnTimerRef = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const spawnWord = useCallback(() => {
    const seed = TRANSLIT_BLITZ_WORDS[(uidCounter.current - 1) % TRANSLIT_BLITZ_WORDS.length];
    const lane = 16 + ((uidCounter.current * 29) % 66);
    const nextWord: FallingWord = {
      uid: uidCounter.current++,
      greek: seed.greek,
      gloss: seed.gloss,
      hint: seed.hint,
      xPct: lane,
      yPct: 4,
      speedPctPerSec: 6.5 + Math.min(5, Math.floor(scoreRef.current / 50)),
    };
    setWords((prev) => [...prev, nextWord]);
  }, []);

  const startGame = useCallback(() => {
    uidCounter.current = 1;
    spawnTimerRef.current = 0;
    setScore(0);
    setLives(3);
    setStreak(0);
    setTyped('');
    setFeedback('');
    setWords([]);
    setPhase('playing');
    setTimeout(() => {
      spawnWord();
      inputRef.current?.focus();
    }, 50);
  }, [spawnWord]);

  useEffect(() => {
    document.body.dataset.state = phase;
    return () => {
      delete document.body.dataset.state;
    };
  }, [phase]);

  // 60Hz clamped dt simulation loop
  useEffect(() => {
    if (phase !== 'playing') return;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      spawnTimerRef.current += dt;
      if (spawnTimerRef.current >= 3.2 && wordsRef.current.length < 4) {
        spawnTimerRef.current = 0;
        spawnWord();
      }

      let lostLife = 0;
      const nextWords: FallingWord[] = [];
      for (const w of wordsRef.current) {
        const ny = w.yPct + w.speedPctPerSec * dt;
        if (ny >= 88) {
          lostLife++;
        } else {
          nextWords.push({ ...w, yPct: ny });
        }
      }

      if (lostLife > 0) {
        playGameSfx('miss');
        setStreak(0);
        const remaining = Math.max(0, livesRef.current - lostLife);
        setLives(remaining);
        setFeedback('Uma palavra atingiu a base!');
        if (remaining <= 0) {
          setWords([]);
          setPhase('gameover');
          onFinishScore(scoreRef.current);
          return;
        }
      }

      setWords(nextWords);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [phase, spawnWord, onFinishScore]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'Escape' || e.key === 'p' || e.key === 'P') && phaseRef.current === 'playing') {
        e.preventDefault();
        setPhase('paused');
      } else if (
        (e.key === 'Enter' || e.key === ' ') &&
        phaseRef.current === 'title'
      ) {
        e.preventDefault();
        startGame();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [startGame]);

  const handleInputChange = (val: string) => {
    setTyped(val);
    const hitIdx = words.findIndex((w) => matchTransliteration(w.greek, val));
    if (hitIdx !== -1) {
      const hitWord = words[hitIdx];
      playGameSfx('hit');
      const bonus = 10 + streak * 5;
      setScore((s) => s + bonus);
      setStreak((st) => st + 1);
      setFeedback(`Acertou ${hitWord.greek} (${hitWord.gloss}) +${bonus}`);
      setWords((prev) => prev.filter((w) => w.uid !== hitWord.uid));
      setTyped('');
    }
  };

  return (
    <div className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-[#0F294A] text-white overflow-hidden">
      {/* Unobtrusive Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 bg-[#091A30] border-b border-white/10">
        <div className="flex items-center gap-6">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-blue-200/70 block">
              Pontos
            </span>
            <span className="font-mono text-xl font-bold tabular-nums">{score}</span>
          </div>
          <div>
            <span className="text-[11px] uppercase tracking-wider text-blue-200/70 block">
              Sequência
            </span>
            <span className="font-mono text-xl font-bold tabular-nums text-amber-300">
              {streak}×
            </span>
          </div>
          <div>
            <span className="text-[11px] uppercase tracking-wider text-blue-200/70 block">
              Vidas
            </span>
            <span className="font-mono text-xl font-bold tabular-nums text-emerald-300">
              {lives}/3
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {phase === 'playing' && (
            <button
              type="button"
              onClick={() => setPhase('paused')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/10"
            >
              <Pause className="h-3.5 w-3.5" />
              Pausar
            </button>
          )}
          <button
            type="button"
            onClick={onExit}
            className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/10"
          >
            Voltar aos Jogos
          </button>
        </div>
      </div>

      {/* Arena Playfield */}
      <div className="relative h-[380px] w-full bg-gradient-to-b from-[#0F294A] to-[#0A192F] overflow-hidden">
        {phase === 'title' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#091A30]/85 z-20">
            <p className="font-greek text-3xl font-bold text-amber-300">λόγος → logos</p>
            <h3 className="font-display text-3xl font-bold mt-2">
              Desafio de Transliteração Relâmpago
            </h3>
            <p className="mt-2 max-w-md text-sm text-blue-100/80">
              Palavras gregas caem em direção à base. Digite a transliteração latina exata (ex.:{' '}
              <span className="font-mono">theos</span>, <span className="font-mono">agape</span>,{' '}
              <span className="font-mono">charis</span>) antes que atinjam o fundo.
            </p>
            <button
              type="button"
              data-start="true"
              onClick={startGame}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#D9A043] px-6 py-3 text-sm font-bold text-[#091A30] hover:bg-[#e3ae55] transition-colors"
            >
              <Play className="h-4 w-4" />
              Iniciar Partida
            </button>
          </div>
        )}

        {phase === 'paused' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#091A30]/90 z-20">
            <h3 className="font-display text-3xl font-bold">Partida Pausada</h3>
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPhase('playing');
                  setTimeout(() => inputRef.current?.focus(), 30);
                }}
                className="rounded-lg bg-[#D9A043] px-5 py-2.5 text-sm font-bold text-[#091A30]"
              >
                Continuar
              </button>
              <button
                type="button"
                onClick={startGame}
                className="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold"
              >
                Reiniciar
              </button>
            </div>
          </div>
        )}

        {phase === 'gameover' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#091A30]/92 z-20">
            <h3 className="font-display text-3xl font-bold">Fim da Rodada</h3>
            <p className="mt-2 text-sm text-blue-100/80">
              Pontuação Final: <strong className="font-mono text-amber-300 text-lg">{score}</strong>
            </p>
            <button
              type="button"
              data-start="true"
              onClick={startGame}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#D9A043] px-6 py-2.5 text-sm font-bold text-[#091A30]"
            >
              <RotateCcw className="h-4 w-4" />
              Jogar Novamente
            </button>
          </div>
        )}

        {/* Falling Words */}
        {words.map((w) => (
          <div
            key={w.uid}
            style={{
              left: `${w.xPct}%`,
              top: `${w.yPct}%`,
              transform: 'translateX(-50%)',
            }}
            className="absolute rounded-lg border border-amber-400/40 bg-[#143763] px-4 py-2 text-center shadow-md"
          >
            <div className="font-greek text-2xl font-bold text-white">{w.greek}</div>
            <div className="text-[11px] text-blue-200/80">{w.gloss}</div>
          </div>
        ))}
      </div>

      {/* Input Dock */}
      <div className="p-4 bg-[#091A30] border-t border-white/10 flex flex-col sm:flex-row items-center gap-3">
        <label htmlFor="blitz-input" className="text-xs font-semibold text-blue-200 whitespace-nowrap">
          Transliteração:
        </label>
        <input
          id="blitz-input"
          ref={inputRef}
          type="text"
          value={typed}
          disabled={phase !== 'playing'}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder="Digite em caracteres latinos (ex.: logos, theos, charis)..."
          className="w-full flex-1 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-blue-200/50 focus:outline-none focus:border-amber-400"
        />
        <span className="text-xs text-amber-300 font-medium min-w-[180px] text-right">
          {feedback || 'Pressione P para pausar'}
        </span>
      </div>
    </div>
  );
};
