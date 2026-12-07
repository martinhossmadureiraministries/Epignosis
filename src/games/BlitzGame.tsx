import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Heart, Keyboard, Pause, Play, Smartphone } from 'lucide-react';
import { useGreekScaleMultiplier } from '../components/game/GameUi';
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
  strongs?: string;
  xPct: number;
  yPx: number;
  speedPxPerSec: number;
  choices: string[];
  correctAnswer: string;
}

type BlitzMode = 'type' | 'tap';

const WORD_STRONGS: Record<string, string> = {
  'λόγος': 'G3056',
  'θεός': 'G2316',
  'ἀγάπη': 'G26',
  'χάρις': 'G5485',
  'πίστις': 'G4102',
  'πνεῦμα': 'G4151',
  'κύριος': 'G2962',
  'ζωή': 'G2222',
  'φῶς': 'G5457',
  'δόξα': 'G1391',
  'εἰρήνη': 'G1515',
  'γραφή': 'G1124',
};

function detectDefaultMode(): BlitzMode {
  if (typeof window === 'undefined') return 'type';
  if (window.matchMedia?.('(pointer: coarse)').matches) return 'tap';
  return window.innerWidth < 768 ? 'tap' : 'type';
}

function buildTapChoices(correct: string, pool: string[], uid: number, fallbackPool: string[]): string[] {
  const unique = [...new Set([...pool, ...fallbackPool].filter((x) => x && x !== correct))];
  const picked: string[] = [];
  for (let i = 0; i < 3 && unique.length; i++) {
    const idx = (uid * 7 + i * 11) % unique.length;
    picked.push(unique.splice(idx, 1)[0]!);
  }
  const all = [correct, ...picked];
  const shift = uid % all.length;
  return [...all.slice(shift), ...all.slice(0, shift)];
}

export default function BlitzGame({ onFinish, paused: externalPaused = false }: GameComponentProps) {
  const greekMult = useGreekScaleMultiplier();
  const [mode, setMode] = useState<BlitzMode>(detectDefaultMode);
  const [started, setStarted] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [activeUid, setActiveUid] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [typed, setTyped] = useState('');
  const [feedback, setFeedback] = useState('');
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);

  const fieldRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const nodesRef = useRef(new Map<number, HTMLDivElement | null>());
  const itemsRef = useRef<FallingItem[]>([]);
  const activeUidRef = useRef<number | null>(null);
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
    const lowest = next.reduce<FallingItem | null>(
      (best, it) => (!best || it.yPx > best.yPx ? it : best),
      null,
    );
    const nextActive = lowest?.uid ?? null;
    if (activeUidRef.current !== nextActive) {
      activeUidRef.current = nextActive;
      setActiveUid(nextActive);
      setWrongChoice(null);
    }
    setItems(next);
  }, []);

  const finishOnce = useCallback(
    (finalScore: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setGameOver(true);
      audioService.sfx('win');
      syncItems([]);
      onFinish(finalScore, mistakesRef.current);
    },
    [onFinish, syncItems],
  );

  const spawnItem = useCallback(
    (currentMode: BlitzMode) => {
      const uid = uidRef.current++;
      const fieldH = fieldRef.current?.clientHeight ?? 260;
      let greek: string;
      let gloss: string;
      let correct: string;
      let pool: string[];
      let strongs: string | undefined;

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
          strongs = WORD_STRONGS[d.example];
        }
      } else {
        const seed = TRANSLIT_BLITZ_WORDS[(uid - 1) % TRANSLIT_BLITZ_WORDS.length]!;
        greek = seed.greek;
        gloss = seed.gloss;
        correct = transliterateGreek(seed.greek, 'erasmian');
        pool = letterPool;
        strongs = WORD_STRONGS[seed.greek];
      }

      const lane = 24 + ((uid * 31) % 52);
      const speed = Math.max(26, fieldH / (10.5 - Math.min(4, scoreRef.current / 80)));
      const next: FallingItem = {
        uid,
        greek,
        gloss,
        ...(strongs ? { strongs } : {}),
        xPct: lane,
        yPx: 0,
        speedPxPerSec: speed,
        choices: buildTapChoices(correct, pool, uid, letterPool),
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
      spawnAccRef.current = 2.4; // 1.º item quase imediato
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
      setWrongChoice(null);
      setGameOver(false);
      setManualPaused(false);
      setStarted(true);
      if (chosenMode === 'type') {
        window.setTimeout(() => inputRef.current?.focus(), 40);
      } else {
        inputRef.current?.blur();
      }
    },
    [mode, syncItems],
  );

  // Loop físico em RAF: transform no DOM a 60fps; estado React só muda em spawn/acerto/perda/troca de alvo.
  useEffect(() => {
    if (paused) return;
    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      if (pausedRef.current) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      const fieldH = fieldRef.current?.clientHeight ?? 260;
      const maxItems = mode === 'tap' ? 2 : 4;
      const spawnEvery = mode === 'tap' ? 3.2 : 2.7;
      spawnAccRef.current += dt;
      if (spawnAccRef.current >= spawnEvery && itemsRef.current.length < maxItems) {
        spawnAccRef.current = 0;
        spawnItem(mode);
      }

      let lost = 0;
      const survivors: FallingItem[] = [];
      for (const item of itemsRef.current) {
        const ny = item.yPx + item.speedPxPerSec * dt;
        if (ny >= fieldH - 56) {
          lost++;
          nodesRef.current.delete(item.uid);
          if (!mistakesRef.current.some((m) => m.prompt.startsWith(`${item.greek} →`))) {
            mistakesRef.current.push({
              ...(item.strongs ? { strongs: item.strongs } : {}),
              topic: 'alfabeto',
              prompt: `${item.greek} → ${item.correctAnswer}`,
            });
          }
        } else {
          item.yPx = ny;
          const el = nodesRef.current.get(item.uid);
          if (el) el.style.transform = `translate(-50%, ${ny.toFixed(2)}px)`;
          survivors.push(item);
        }
      }

      // Se o item mais baixo mudou (ultrapassagem), atualiza o alvo dos 4 botões sem re-render por frame
      const lowest = survivors.reduce<FallingItem | null>(
        (best, it) => (!best || it.yPx > best.yPx ? it : best),
        null,
      );
      const lowestUid = lowest?.uid ?? null;
      if (lost > 0 || lowestUid !== activeUidRef.current) {
        if (lost > 0) {
          audioService.sfx('miss');
          void hapticsAdapter.error();
          streakRef.current = 0;
          setStreak(0);
          const remaining = Math.max(0, livesRef.current - lost);
          livesRef.current = remaining;
          setLives(remaining);
          setFeedback('Uma palavra atingiu a base!');
        }
        syncItems(survivors);
        if (lost > 0 && livesRef.current <= 0) {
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
    // Alvo inequívoco: SEMPRE o item mais baixo (o mesmo cujas 4 opções estão no ecrã)
    const active = itemsRef.current.find((w) => w.uid === activeUidRef.current);
    if (!active) return;
    if (matchTransliteration(active.greek, choice)) {
      removeHit(active, 15 + Math.min(25, streakRef.current * 5));
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
      streakRef.current = 0;
      setStreak(0);
      setWrongChoice(choice);
      if (!mistakesRef.current.some((m) => m.prompt.startsWith(`${active.greek} →`))) {
        mistakesRef.current.push({
          ...(active.strongs ? { strongs: active.strongs } : {}),
          topic: 'alfabeto',
          prompt: `${active.greek} → ${active.correctAnswer}`,
        });
      }
      const n = Math.max(0, scoreRef.current - 5);
      scoreRef.current = n;
      setScore(n);
      setFeedback(`${active.greek} = ${active.correctAnswer} (−5)`);
    }
  };

  const activeItem = items.find((w) => w.uid === activeUid) ?? null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.key === 'Escape' || e.key === 'p' || e.key === 'P') && started && !gameOver && document.activeElement !== inputRef.current) {
        e.preventDefault();
        setManualPaused((p) => !p);
        return;
      }
      if (mode === 'tap' && !paused && activeItem && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        const choice = activeItem.choices[Number(e.key) - 1];
        if (choice) handleTapChoice(choice);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="rounded-2xl border border-navy-border bg-navy text-parchment overflow-hidden shadow-md max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#041024] border-b border-white/10">
        <div className="flex items-center gap-4">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-on-dark-muted">Pontos</span>
            <span key={score} className="font-mono text-xl font-bold tabular-nums inline-block animate-score-bump">{score}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-on-dark-muted">Sequência</span>
            <span className="font-mono text-xl font-bold tabular-nums text-gold-light inline-flex items-center gap-1">
              {streak >= 2 && <Flame className="h-4 w-4 text-gold" />}{streak}×
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-on-dark-muted">Vidas</span>
            <span className="inline-flex items-center gap-0.5 pt-1" aria-label={`${lives} de 3 vidas`}>
              {[0, 1, 2].map((i) => (
                <Heart key={i} className={`h-4 w-4 ${i < lives ? 'fill-rose-500 text-rose-400' : 'text-white/20'}`} />
              ))}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!started ? (
            <div className="inline-flex rounded-lg border border-white/15 p-0.5">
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

      <div
        ref={fieldRef}
        className="relative h-[240px] sm:h-[320px] w-full bg-gradient-to-b from-[#0D2142] to-[#06142E] overflow-hidden"
      >
        {!started && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4 sm:p-6 text-center bg-navy/90">
            <Pill tone="gold">{mode === 'type' ? 'Modo Teclado Latino' : 'Modo Toque · 4 Opções'}</Pill>
            <p lang="grc" className="font-greek text-2xl font-bold text-gold-light mt-2">λόγος → logos</p>
            <p className="mt-1.5 max-w-md text-xs sm:text-sm text-on-dark-muted leading-snug">
              {mode === 'type'
                ? 'Digite em latino (ex.: «logos», «theos», «charis»). Aceita Erasmiano e Koiné.'
                : 'Sem abrir o teclado do telemóvel: toque na transliteração do item marcado ALVO (mais perto da base).'}
            </p>
            <button
              type="button"
              onClick={() => startGame(mode)}
              className="mt-3.5 min-h-11 inline-flex items-center gap-2 rounded-xl bg-gold px-6 font-bold text-navy hover:bg-gold-light"
            >
              <Play className="h-4 w-4" /> Iniciar partida
            </button>
          </div>
        )}

        {started && !gameOver && paused && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-navy/92">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              {externalPaused ? 'Pausado (app em segundo plano)' : 'Partida pausada'}
            </h2>
            {!externalPaused && (
              <button
                type="button"
                onClick={() => {
                  setManualPaused(false);
                  if (mode === 'type') window.setTimeout(() => inputRef.current?.focus(), 30);
                }}
                className="mt-4 min-h-11 rounded-xl bg-gold px-6 font-bold text-navy"
              >
                Continuar
              </button>
            )}
          </div>
        )}

        {items.map((w) => {
          const isTarget = mode === 'tap' && w.uid === activeUid;
          return (
            <div
              key={w.uid}
              ref={(el) => {
                nodesRef.current.set(w.uid, el);
              }}
              style={{
                left: `${w.xPct}%`,
                top: 0,
                transform: `translate(-50%, ${w.yPx}px)`,
                willChange: 'transform',
                fontSize: `${(1.45 * greekMult).toFixed(2)}rem`,
              }}
              className={`absolute rounded-xl border px-3 py-1 text-center shadow-lg transition-colors ${
                isTarget
                  ? 'border-gold bg-[#1D3866] ring-2 ring-gold/60'
                  : 'border-white/15 bg-[#132B52]/85 opacity-75'
              }`}
            >
              {isTarget && (
                <span className="block font-sans text-[9px] font-bold uppercase tracking-widest text-gold">Alvo</span>
              )}
              <div lang="grc" className="font-greek font-bold text-parchment leading-tight">{w.greek}</div>
              <div className="font-sans text-[10px] text-on-dark-muted">{w.gloss}</div>
            </div>
          );
        })}

        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-burgundy via-gold to-burgundy opacity-80" />
      </div>

      <div className="p-3 bg-[#041024] border-t border-white/10 space-y-1.5">
        {mode === 'type' ? (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={typed}
              disabled={paused}
              onChange={(e) => handleType(e.target.value)}
              placeholder="Transliteração (ex.: logos, theos)…"
              aria-label="Transliteração em caracteres latinos"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="done"
              className="w-full min-h-11 flex-1 rounded-xl border border-white/20 bg-white/10 px-4 font-mono text-base text-parchment placeholder:text-on-dark-muted/50 focus:border-gold focus:outline-none"
            />
            <span className="text-xs text-gold-light min-h-5 sm:text-right">{feedback}</span>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="grid grid-cols-2 gap-2">
              {(activeItem?.choices ?? ['—', '—', '—', '—']).map((choice, i) => (
                <button
                  key={`${activeItem?.uid ?? 0}-${choice}-${i}`}
                  type="button"
                  disabled={paused || !activeItem}
                  onClick={() => handleTapChoice(choice)}
                  data-key={activeItem ? i + 1 : undefined}
                  className={`game-option relative min-h-12 rounded-xl border-2 font-mono text-base font-semibold transition-colors ${
                    wrongChoice === choice
                      ? 'border-rose-400 bg-rose-950/60 text-rose-200 animate-shake'
                      : 'border-white/20 bg-white/10 text-parchment hover:border-gold active:bg-gold active:text-navy disabled:opacity-40'
                  }`}
                >
                  {choice}
                </button>
              ))}
            </div>
            <p className="text-xs text-gold-light min-h-4 flex items-center justify-between gap-2">
              <span>{feedback || 'Toque na transliteração do ALVO.'}</span>
              <span className="hidden md:inline text-on-dark-muted">
                <kbd className="kbd-hint">1</kbd>–<kbd className="kbd-hint">4</kbd> · <kbd className="kbd-hint">P</kbd> pausa
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
