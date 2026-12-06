import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pause, Play, RotateCcw, Smartphone } from 'lucide-react';
import { Pill } from '../components/ui/primitives';
import { GREEK_ALPHABET, GREEK_DIPHTHONGS } from '../data/courseData';
import { TRANSLIT_BLITZ_WORDS } from '../data/gamesData';
import { matchTransliteration } from '../lib/greekGamesLogic';
import { transliterateGreek } from '../lib/greekPhonetics';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import type { GameComponentProps, GameMistake } from './types';

interface FallingItem {
  uid: number;
  greek: string;
  gloss: string;
  xPct: number;
  yPx: number;
  speedPxPerSec: number;
  choices: string[];
  correctAnswer: string;
}

type BlitzMode = 'type' | 'tap';

function buildTapChoices(correct: string, pool: string[], uid: number): string[] {
  const unique = [...new Set(pool.filter((x) => x !== correct))];
  const picked: string[] = [];
  for (let i = 0; i < 3 && unique.length; i++) {
    const idx = (uid * 7 + i * 11) % unique.length;
    picked.push(unique.splice(idx, 1)[0]!);
  }
  const all = [correct, ...picked];
  // Rotação determinística para variar a posição do acerto
  const shift = uid % all.length;
  return [...all.slice(shift), ...all.slice(0, shift)];
}

export default function BlitzGame({ onFinish, paused: externalPaused = false }: GameComponentProps) {
  const [mode, setMode] = useState<BlitzMode>('type');
  const [started, setStarted] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [typed, setTyped] = useState('');
  const [feedback, setFeedback] = useState('');

  const fieldRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const nodesRef = useRef(new Map<number, HTMLDivElement | null>());
  const itemsRef = useRef<FallingItem[]>([]);
  const uidRef = useRef(1);
  const spawnAccRef = useRef(0);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const livesRef = useRef(3);
  const mistakesRef = useRef<GameMistake[]>([]);
  const finishedRef = useRef(false);

  const paused = !started || gameOver || manualPaused || externalPaused;
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const letterPool = useMemo(
    () => GREEK_ALPHABET.flatMap((l) => l.translit.split('/').map((s) => s.trim())).filter(Boolean),
    [],
  );

  const syncItems = useCallback((next: FallingItem[]) => {
    itemsRef.current = next;
    setItems(next);
  }, []);

  const finishOnce = useCallback(
    (finalScore: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setGameOver(true);
      syncItems([]);
      onFinish(finalScore, mistakesRef.current);
    },
    [onFinish, syncItems],
  );

  const spawnItem = useCallback(
    (currentMode: BlitzMode) => {
      const uid = uidRef.current++;
      const fieldH = fieldRef.current?.clientHeight ?? 340;
      let greek: string;
      let gloss: string;
      let correct: string;
      let pool: string[];

      if (currentMode === 'tap') {
        if (uid % 2 === 1) {
          const l = GREEK_ALPHABET[(uid * 5) % GREEK_ALPHABET.length]!;
          greek = uid % 3 === 0 ? l.upper : l.lower;
          if (l.finalForm && uid % 4 === 1) greek = l.finalForm;
          gloss = l.name;
          correct = transliterateGreek(l.lower, 'erasmian');
          pool = GREEK_ALPHABET.map((x) => transliterateGreek(x.lower, 'erasmian'));
        } else {
          const d = GREEK_DIPHTHONGS[(uid * 3) % GREEK_DIPHTHONGS.length]!;
          greek = d.example;
          gloss = d.gloss;
          correct = transliterateGreek(d.example, 'erasmian');
          pool = GREEK_DIPHTHONGS.map((x) => transliterateGreek(x.example, 'erasmian'));
        }
      } else {
        const seed = TRANSLIT_BLITZ_WORDS[(uid - 1) % TRANSLIT_BLITZ_WORDS.length]!;
        greek = seed.greek;
        gloss = seed.gloss;
        correct = transliterateGreek(seed.greek, 'erasmian');
        pool = letterPool;
      }

      const lane = 18 + ((uid * 29) % 64);
      const speed = Math.max(28, fieldH / (11 - Math.min(4.5, scoreRef.current / 70)));
      const next: FallingItem = {
        uid,
        greek,
        gloss,
        xPct: lane,
        yPx: 8,
        speedPxPerSec: speed,
        choices: currentMode === 'tap' ? buildTapChoices(correct, pool, uid) : [],
        correctAnswer: correct,
      };
      syncItems([...itemsRef.current, next]);
    },
    [letterPool, syncItems],
  );

  const startGame = useCallback(
    (chosenMode: BlitzMode = mode) => {
      finishedRef.current = false;
      uidRef.current = 1;
      spawnAccRef.current = 1.8; // primeira palavra quase imediata
      scoreRef.current = 0;
      streakRef.current = 0;
      livesRef.current = 3;
      mistakesRef.current = [];
      nodesRef.current.clear();
      syncItems([]);
      setScore(0);
      setLives(3);
      setStreak(0);
      setTyped('');
      setFeedback('');
      setGameOver(false);
      setManualPaused(false);
      setStarted(true);
      if (chosenMode === 'type') {
        window.setTimeout(() => inputRef.current?.focus(), 40);
      }
    },
    [mode, syncItems],
  );

  // Loop físico em RAF: escreve transform diretamente no DOM (zero re-render React a 60fps).
  useEffect(() => {
    if (paused) return;
    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      if (pausedRef.current) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      const fieldH = fieldRef.current?.clientHeight ?? 340;
      spawnAccRef.current += dt;
      if (spawnAccRef.current >= 2.7 && itemsRef.current.length < 4) {
        spawnAccRef.current = 0;
        spawnItem(mode);
      }

      let lost = 0;
      const survivors: FallingItem[] = [];
      for (const item of itemsRef.current) {
        const ny = item.yPx + item.speedPxPerSec * dt;
        if (ny >= fieldH - 62) {
          lost++;
          nodesRef.current.delete(item.uid);
          mistakesRef.current.push({ prompt: `${item.greek} → ${item.correctAnswer}` });
        } else {
          item.yPx = ny;
          const el = nodesRef.current.get(item.uid);
          if (el) el.style.transform = `translate(-50%, ${ny.toFixed(2)}px)`;
          survivors.push(item);
        }
      }

      if (lost > 0) {
        audioService.sfx('miss');
        void hapticsAdapter.error();
        streakRef.current = 0;
        setStreak(0);
        const remaining = Math.max(0, livesRef.current - lost);
        livesRef.current = remaining;
        setLives(remaining);
        setFeedback('Uma palavra atingiu a base!');
        syncItems(survivors);
        if (remaining <= 0) {
          finishOnce(scoreRef.current);
          return;
        }
      }

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [paused, mode, spawnItem, syncItems, finishOnce]);

  const removeHit = (target: FallingItem, bonus: number) => {
    audioService.sfx('hit');
    void hapticsAdapter.success();
    nodesRef.current.delete(target.uid);
    syncItems(itemsRef.current.filter((w) => w.uid !== target.uid));
    const nextScore = scoreRef.current + bonus;
    scoreRef.current = nextScore;
    streakRef.current += 1;
    setScore(nextScore);
    setStreak(streakRef.current);
    setFeedback(`${target.greek} = ${target.correctAnswer} (+${bonus})`);
  };

  const handleType = (val: string) => {
    setTyped(val);
    const hit = itemsRef.current.find((w) => matchTransliteration(w.greek, val));
    if (hit) {
      const bonus = 10 + Math.min(30, streakRef.current * 5);
      removeHit(hit, bonus);
      setTyped('');
    }
  };

  const handleTapChoice = (choice: string) => {
    if (paused) return;
    // Acerta o item mais próximo da base cuja transliteração corresponda
    const sorted = [...itemsRef.current].sort((a, b) => b.yPx - a.yPx);
    const hit = sorted.find((w) => matchTransliteration(w.greek, choice));
    if (hit) {
      removeHit(hit, 15 + Math.min(25, streakRef.current * 5));
    } else if (sorted[0]) {
      audioService.sfx('miss');
      void hapticsAdapter.error();
      streakRef.current = 0;
      setStreak(0);
      setScore((s) => {
        const n = Math.max(0, s - 5);
        scoreRef.current = n;
        return n;
      });
      setFeedback(`Não corresponde a ${sorted[0].greek} (${sorted[0].correctAnswer}).`);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'Escape' || e.key === 'p' || e.key === 'P') && started && !gameOver && document.activeElement !== inputRef.current) {
        e.preventDefault();
        setManualPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, gameOver]);

  return (
    <div className="rounded-2xl border border-navy-border bg-navy text-parchment overflow-hidden shadow-md">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#041024] border-b border-white/10">
        <div className="flex items-center gap-5">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-on-dark-muted">Pontos</span>
            <span className="font-mono text-xl font-bold tabular-nums">{score}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-on-dark-muted">Sequência</span>
            <span className="font-mono text-xl font-bold tabular-nums text-gold-light">{streak}×</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-on-dark-muted">Vidas</span>
            <span className="font-mono text-xl font-bold tabular-nums text-emerald-300">{lives}/3</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!started ? (
            <div className="inline-flex rounded-lg border border-white/15 p-0.5">
              <button
                type="button"
                onClick={() => setMode('type')}
                aria-pressed={mode === 'type'}
                className={`min-h-9 inline-flex items-center gap-1 rounded-md px-2.5 text-xs font-semibold ${
                  mode === 'type' ? 'bg-gold text-navy' : 'text-on-dark-muted'
                }`}
              >
                <Keyboard className="h-3.5 w-3.5" /> Teclado
              </button>
              <button
                type="button"
                onClick={() => setMode('tap')}
                aria-pressed={mode === 'tap'}
                className={`min-h-9 inline-flex items-center gap-1 rounded-md px-2.5 text-xs font-semibold ${
                  mode === 'tap' ? 'bg-gold text-navy' : 'text-on-dark-muted'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" /> Toque
              </button>
            </div>
          ) : (
            !gameOver && (
              <button
                type="button"
                onClick={() => setManualPaused((p) => !p)}
                className="min-h-10 inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 text-xs font-semibold hover:bg-white/10"
              >
                {manualPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {manualPaused ? 'Retomar' : 'Pausar'}
              </button>
            )
          )}
        </div>
      </div>

      {/* Arena */}
      <div
        ref={fieldRef}
        className="relative h-[340px] w-full bg-gradient-to-b from-[#0D2142] to-[#06142E] overflow-hidden"
      >
        {!started && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-navy/90">
            <Pill tone="gold">{mode === 'type' ? 'Modo Teclado Latino' : 'Modo Toque · 4 Opções'}</Pill>
            <p className="font-greek text-3xl font-bold text-gold-light mt-3">λόγος → logos</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">Transliteração Relâmpago</h2>
            <p className="mt-2 max-w-md text-sm text-on-dark-muted">
              {mode === 'type'
                ? 'Digite em letras latinas (sem precisar de acentos: "logos", "theos", "charis"). Aceita Erasmiano e Koiné.'
                : 'Ideal para telemóvel: sem abrir o teclado nativo, toque na transliteração correta da letra ou palavra que desce.'}
            </p>
            <button
              type="button"
              onClick={() => startGame(mode)}
              className="mt-5 tap-target inline-flex items-center gap-2 rounded-xl bg-gold px-6 font-bold text-navy hover:bg-gold-light"
            >
              <Play className="h-4 w-4" /> Iniciar partida
            </button>
          </div>
        )}

        {started && !gameOver && paused && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-navy/92">
            <h2 className="font-display text-3xl font-bold">
              {externalPaused ? 'Pausado (app em segundo plano)' : 'Partida pausada'}
            </h2>
            {!externalPaused && (
              <button
                type="button"
                onClick={() => {
                  setManualPaused(false);
                  if (mode === 'type') window.setTimeout(() => inputRef.current?.focus(), 30);
                }}
                className="mt-5 tap-target rounded-xl bg-gold px-6 font-bold text-navy"
              >
                Continuar
              </button>
            )}
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-navy/92">
            <h2 className="font-display text-3xl font-bold">Fim da ronda</h2>
            <p className="mt-2 text-sm text-on-dark-muted">
              Pontuação: <strong className="font-mono text-xl text-gold-light">{score}</strong>
            </p>
            <button
              type="button"
              onClick={() => startGame(mode)}
              className="mt-5 tap-target inline-flex items-center gap-2 rounded-xl bg-gold px-6 font-bold text-navy"
            >
              <RotateCcw className="h-4 w-4" /> Jogar novamente
            </button>
          </div>
        )}

        {items.map((w) => (
          <div
            key={w.uid}
            ref={(el) => {
              nodesRef.current.set(w.uid, el);
            }}
            style={{ left: `${w.xPct}%`, top: 0, transform: `translate(-50%, ${w.yPx}px)`, willChange: 'transform' }}
            className="absolute rounded-xl border border-gold/40 bg-[#132B52] px-3.5 py-1.5 text-center shadow-lg"
          >
            <div className="font-greek text-2xl font-bold text-parchment leading-snug">{w.greek}</div>
            <div className="text-[10px] text-on-dark-muted">{w.gloss}</div>
          </div>
        ))}

        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-burgundy via-gold to-burgundy opacity-80" />
      </div>

      {/* Dock de entrada */}
      <div className="p-3 sm:p-4 bg-[#041024] border-t border-white/10 space-y-2">
        {mode === 'type' ? (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={typed}
              disabled={paused}
              onChange={(e) => handleType(e.target.value)}
              placeholder="Digite a transliteração (ex.: logos, theos)…"
              aria-label="Transliteração em caracteres latinos"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="done"
              className="w-full min-h-12 flex-1 rounded-xl border border-white/20 bg-white/10 px-4 font-mono text-base text-parchment placeholder:text-on-dark-muted/50 focus:border-gold focus:outline-none"
            />
            <span className="text-xs text-gold-light min-h-5 sm:text-right">{feedback}</span>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {(items[items.length - 1]?.choices ?? ['—', '—', '—', '—']).map((choice, i) => (
                <button
                  key={`${choice}-${i}`}
                  type="button"
                  disabled={paused || items.length === 0}
                  onClick={() => handleTapChoice(choice)}
                  className="min-h-12 rounded-xl border border-white/20 bg-white/10 font-mono text-base font-semibold text-parchment hover:border-gold active:bg-gold active:text-navy disabled:opacity-40"
                >
                  {choice}
                </button>
              ))}
            </div>
            <p className="text-xs text-gold-light min-h-4">{feedback || 'Toque na transliteração correspondente.'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
