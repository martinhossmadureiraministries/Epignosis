import { useEffect, useMemo, useRef, useState } from 'react';
import { Droplet, Feather } from 'lucide-react';
import { GreekRichText } from '../components/GreekRichText';
import { GreekKeyboard } from '../components/GreekKeyboard';
import {
  GameFeedback,
  GameHud,
  playAnswerFeedback,
  prioritizeRematch,
  readRematchStrongs,
  useGameKeyboard,
  useGreekScaleMultiplier,
} from '../components/game/GameUi';
import { Card, Pill, PrimaryButton } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { CURATED_LEXICON } from '../data/curatedLexicon';
import { useProgress } from '../hooks/useProgress';
import { compareGreekAnswer } from '../lib/greekOrthography';
import { stripGreekDiacritics } from '../lib/greekPhonetics';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import type { GameComponentProps, GameMistake } from './types';

interface ScribeTarget {
  key: string;
  surface: string;
  lemma: string;
  strongs: string;
  ref: string;
  promptTemplate: string;
  cluePt: string;
  source: 'João 1' | 'Hapax Legomena' | 'Resgate SM-2';
}

const JOHN1_TARGETS: ScribeTarget[] = [
  {
    key: 'j1-logos',
    surface: 'λόγος',
    lemma: 'λόγος',
    strongs: 'G3056',
    ref: 'Jo 1:1',
    promptTemplate: 'Ἐν ἀρχῇ ἦν ὁ _____',
    cluePt: 'A Palavra / Verbo eterno que estava junto de Deus.',
    source: 'João 1',
  },
  {
    key: 'j1-theos',
    surface: 'θεός',
    lemma: 'θεός',
    strongs: 'G2316',
    ref: 'Jo 1:1',
    promptTemplate: 'ὁ λόγος ἦν πρὸς τὸν _____',
    cluePt: 'Aqui no acusativo (τὸν θεόν), mas pede-se o lema nominativo: Aquele junto a quem o Verbo estava.',
    source: 'João 1',
  },
  {
    key: 'j14-sarx',
    surface: 'σάρξ',
    lemma: 'σάρξ',
    strongs: 'G4561',
    ref: 'Jo 1:14',
    promptTemplate: 'καὶ ὁ λόγος _____ ἐγένετο',
    cluePt: 'Natureza humana assumida pelo Verbo (3ª declinação, tema σαρκ-).',
    source: 'João 1',
  },
  {
    key: 'j14-skenoo',
    surface: 'ἐσκήνωσεν',
    lemma: 'σκηνόω',
    strongs: 'G4637',
    ref: 'Jo 1:14',
    promptTemplate: 'καὶ _____ ἐν ἡμῖν',
    cluePt: 'Aoristo de σκηνόω: «armou tenda / tabernaculou» entre nós.',
    source: 'João 1',
  },
];

const HAPAX_TARGETS: ScribeTarget[] = [
  {
    key: 'hx-theopneustos',
    surface: 'θεόπνευστος',
    lemma: 'θεόπνευστος',
    strongs: 'G2315',
    ref: '2Tm 3:16',
    promptTemplate: 'πᾶσα γραφὴ _____ καὶ ὠφέλιμος',
    cluePt: 'Hapax: «inspirada/soprada por Deus» (θεός + πνέω).',
    source: 'Hapax Legomena',
  },
  {
    key: 'hx-chresteuomai',
    surface: 'χρηστεύεται',
    lemma: 'χρηστεύομαι',
    strongs: 'G5541',
    ref: '1Co 13:4',
    promptTemplate: '_____ ἡ ἀγάπη',
    cluePt: 'Hapax: «age com bondade/benignidade» (presente médio-depoente 3ª sg.).',
    source: 'Hapax Legomena',
  },
  {
    key: 'hx-monogene',
    surface: 'μονογενῆ',
    lemma: 'μονογενής',
    strongs: 'G3439',
    ref: 'Jo 3:16',
    promptTemplate: 'τὸν υἱὸν τὸν _____ ἔδωκεν',
    cluePt: '«Único da sua espécie / unigénito» (acusativo singular).',
    source: 'Hapax Legomena',
  },
];

const BASE_KEYS = 'αβγδεζηθικλμνξοπρστυφχψω'.split('');
const MAX_INK = 6;

/** Tinteiro horizontal compacto (~56 px): deixa o tabuleiro e o teclado acima da dobra no telemóvel. */
function InkStrip({ remaining }: { remaining: number }) {
  return (
    <div
      className="flex items-center gap-3 rounded-xl bg-navy text-parchment px-3 py-2"
      role="img"
      aria-label={`${remaining} de ${MAX_INK} gotas de tinta restantes`}
    >
      <svg viewBox="0 0 120 84" className="w-12 h-9 shrink-0" aria-hidden="true">
        <path d="M12 14h96l-6 12v46H18V26z" fill="#F5EAD2" stroke="#D4A548" strokeWidth="2" />
        {Array.from({ length: MAX_INK }).map((_, i) => {
          const y = 28 + i * 7;
          const alive = i < remaining;
          return (
            <line
              key={i}
              x1={28}
              y1={y}
              x2={92 - (i % 2) * 14}
              y2={y}
              stroke={alive ? '#4A0D18' : '#E9D8B8'}
              strokeWidth={alive ? 2.4 : 1.4}
              strokeLinecap="round"
            />
          );
        })}
        <path d="M88 8c14-4 20 2 16 12L78 56l-6 2 2-6z" fill="#D4A548" stroke="#F2D788" strokeWidth="1.4" />
      </svg>
      <div className="min-w-0 flex-1">
        <span className="block text-[10px] uppercase tracking-widest text-on-dark-muted font-semibold">Tinta restante</span>
        <div className="flex gap-1 mt-0.5">
          {Array.from({ length: MAX_INK }).map((_, i) => (
            <Droplet
              key={i}
              className={`h-4 w-4 transition-colors ${i < remaining ? 'fill-gold text-gold' : 'text-white/20'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HangmanGame({ onFinish, paused = false }: GameComponentProps) {
  const { snapshot } = useProgress();
  const { settings } = useSettings();
  const greekMult = useGreekScaleMultiplier();
  const missedStrongs = useMemo(() => readRematchStrongs('tinta'), []);

  const { targets, rematchCount } = useMemo(() => {
    const allPool = [...JOHN1_TARGETS, ...HAPAX_TARGETS];
    const prio = prioritizeRematch(allPool, missedStrongs, (t) => t.strongs);
    const list: ScribeTarget[] = prio.rounds.slice(0, 4);
    const reviewed = Object.values(snapshot.srsCards)
      .filter((c) => c.lastReviewed && !list.some((t) => t.strongs === c.strongs))
      .sort((a, b) => b.lapses - a.lapses || a.easeFactor - b.easeFactor);
    const rescue = reviewed[0];
    if (rescue) {
      const lex = CURATED_LEXICON.find((e) => e.strongs === rescue.strongs);
      list.push({
        key: `srs-${rescue.strongs}`,
        surface: rescue.lemma,
        lemma: rescue.lemma,
        strongs: rescue.strongs,
        ref: lex?.exampleRef ?? 'Caderno SM-2',
        promptTemplate: lex?.exampleGreek ? lex.exampleGreek.replace(/[\p{L}]+/u, '_____') : '_____',
        cluePt: `${lex?.glossPt ?? 'Revise este lema'} — ${lex?.pos ?? ''} (precisa de reforço no seu SM-2).`,
        source: 'Resgate SM-2',
      });
    }
    return { targets: list, rematchCount: list.filter((t) => missedStrongs.includes(t.strongs)).length };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [roundIdx, setRoundIdx] = useState(0);
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [ink, setInk] = useState(MAX_INK);
  const [spellInput, setSpellInput] = useState('');
  const [phase, setPhase] = useState<'guess' | 'spell' | 'done'>('guess');
  const [spellOk, setSpellOk] = useState<boolean | null>(null);
  const [spellFeedback, setSpellFeedback] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);
  const [roundLetterMissed, setRoundLetterMissed] = useState(false);
  const roundSpellMissedRef = useRef(false);
  const finishedRef = useRef(false);

  const target = targets[roundIdx]!;
  const targetChars = Array.from(target.surface);
  const uniqueBaseLetters = useMemo(
    () => new Set(Array.from(stripGreekDiacritics(target.surface)).filter((c) => BASE_KEYS.includes(c))),
    [target.surface],
  );

  const outOfInk = ink <= 0;

  const handleGuessLetter = (letter: string) => {
    if (paused || phase !== 'guess' || guessed.has(letter) || finishedRef.current) return;
    void hapticsAdapter.tap();
    const nextGuessed = new Set(guessed);
    nextGuessed.add(letter);
    setGuessed(nextGuessed);

    if (uniqueBaseLetters.has(letter)) {
      audioService.sfx('hit');
      const solvedNow = [...uniqueBaseLetters].every((c) => nextGuessed.has(c));
      if (solvedNow) {
        const gained = ink * 10 + 20;
        setLastDelta(gained);
        setScore((s) => s + gained);
        setPhase('spell');
        setSpellFeedback(null);
      }
    } else {
      playAnswerFeedback(false);
      if (!roundLetterMissed) {
        setRoundLetterMissed(true);
        mistakesRef.current.push({
          strongs: target.strongs,
          topic: 'lexico',
          prompt: `Tinta ${target.ref}: ${target.surface} (${target.lemma})`,
        });
      }
      const nextInk = Math.max(0, ink - 1);
      setInk(nextInk);
      if (nextInk === 0) {
        setLastDelta(0);
        setPhase('spell');
        setSpellFeedback('A tinta acabou! Ainda pode resgatar +20 pts grafando corretamente.');
      }
    }
  };

  const handleCheckSpelling = () => {
    if (!spellInput.trim() || phase !== 'spell') return;
    const ok = compareGreekAnswer(target.surface, spellInput, settings.orthographyMode);
    if (ok) {
      playAnswerFeedback(true);
      const bonus = outOfInk ? 20 : settings.orthographyMode === 'polytonic' ? 50 : 25;
      setLastDelta((d) => d + bonus);
      setScore((s) => s + bonus);
      setSpellOk(true);
      setSpellFeedback(
        `Grafia exata! +${bonus} pts de bónus (${settings.orthographyMode === 'polytonic' ? 'politónico estrito' : 'modo sem acentos'}).`,
      );
      setPhase('done');
    } else {
      playAnswerFeedback(false);
      if (!roundSpellMissedRef.current) {
        roundSpellMissedRef.current = true;
        if (!roundLetterMissed) {
          mistakesRef.current.push({ strongs: target.strongs, topic: 'acentos', prompt: `Grafia politónica: ${target.surface}` });
        }
      }
      setSpellOk(false);
      setSpellFeedback(
        settings.orthographyMode === 'polytonic'
          ? 'Quase! Verifique espíritos (᾿/῾), acentos (´/`/῀) e iota subscrito (¸). Tente outra vez ou avance.'
          : 'Ainda não corresponde. Confira as letras e o sigma final (ς).',
      );
    }
  };

  const nextRound = () => {
    if (phase !== 'done' || finishedRef.current) return;
    if (roundIdx + 1 >= targets.length) {
      finishedRef.current = true;
      audioService.sfx('win');
      onFinish(score, mistakesRef.current);
      return;
    }
    setRoundIdx((i) => i + 1);
    setGuessed(new Set());
    setInk(MAX_INK);
    setSpellInput('');
    setPhase('guess');
    setSpellOk(null);
    setSpellFeedback(null);
    setLastDelta(0);
    setRoundLetterMissed(false);
    roundSpellMissedRef.current = false;
  };

  useGameKeyboard({
    optionCount: 0,
    canPick: false,
    onPick: () => undefined,
    canAdvance: phase === 'done' && !paused,
    onAdvance: nextRound,
    paused,
  });

  const guessRef = useRef(handleGuessLetter);
  useEffect(() => {
    guessRef.current = handleGuessLetter;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || phase !== 'guess' || e.metaKey || e.ctrlKey || e.altKey) return;
      const lower = e.key.toLowerCase();
      if (BASE_KEYS.includes(lower)) {
        e.preventDefault();
        guessRef.current(lower);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, phase]);

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="burgundy">Palavra {roundIdx + 1}/{targets.length}</Pill>
            <Pill tone={target.source === 'Resgate SM-2' ? 'gold' : 'neutral'}>{target.source}</Pill>
            {rematchCount > 0 && <Pill tone="gold">Foco nos erros</Pill>}
          </>
        }
        current={roundIdx}
        total={targets.length}
        score={score}
      />

      <InkStrip remaining={ink} />

      <Card className="p-4 sm:p-5 space-y-3.5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            {target.ref} · Lema {target.strongs}
          </p>
          <p
            lang="grc"
            className="font-greek text-fg mt-0.5 leading-snug"
            style={{ fontSize: `${(1.5 * greekMult).toFixed(2)}rem` }}
          >
            {target.promptTemplate}
          </p>
          <p className="text-xs sm:text-sm text-muted mt-1">
            <GreekRichText text={target.cluePt} />
          </p>
        </div>

        <div
          aria-label="Palavra parcialmente revelada"
          className="flex flex-wrap justify-center gap-1 py-2.5 px-2 rounded-xl bg-parchment-card dark:bg-navy border border-line"
        >
          {targetChars.map((ch, idx) => {
            const base = stripGreekDiacritics(ch);
            // Em modo politónico, os diacríticos só são revelados no fim — para o bónus testar mesmo a grafia!
            const visible = phase === 'done' || guessed.has(base);
            const shown = phase === 'done' ? ch : base;
            return (
              <span
                key={idx}
                style={{ fontSize: `${(1.75 * greekMult).toFixed(2)}rem` }}
                className="min-w-7 h-11 px-0.5 border-b-2 border-burgundy/50 dark:border-gold/60 inline-flex items-end justify-center font-greek font-bold text-fg"
              >
                {visible ? shown : ''}
              </span>
            );
          })}
        </div>

        {phase === 'guess' && (
          <div className="space-y-2">
            <p className="text-[11px] text-muted">
              1) Descubra as letras base (pode usar o teclado físico grego). Cada erro derrama 1 gota.
            </p>
            <div className="grid grid-cols-8 sm:grid-cols-12 gap-1">
              {BASE_KEYS.map((k) => {
                const used = guessed.has(k);
                const hit = used && uniqueBaseLetters.has(k);
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={paused || used}
                    onClick={() => handleGuessLetter(k)}
                    aria-label={`Adivinhar letra ${k}`}
                    className={`h-11 rounded-lg border font-greek text-xl font-bold transition-colors ${
                      hit
                        ? 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-200'
                        : used
                          ? 'border-line bg-black/5 text-muted/40 dark:bg-white/5'
                          : 'border-line bg-card text-fg hover:border-burgundy dark:hover:border-gold active:scale-95'
                    }`}
                  >
                    {k}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {phase === 'spell' && (
          <div className="space-y-2.5 pt-2 border-t border-line">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold text-fg inline-flex items-center gap-1.5">
                <Feather className="h-4 w-4 text-burgundy dark:text-gold" />
                2) Bónus do Escriba: grafie de memória
                {settings.orthographyMode === 'polytonic' ? ' com todos os diacríticos' : ''}
              </p>
              <span className="shrink-0"><Pill tone="gold">+{outOfInk ? 20 : settings.orthographyMode === 'polytonic' ? 50 : 25} pts</Pill></span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={spellInput}
                aria-label="Sua grafia grega"
                placeholder="Grafie com o teclado abaixo…"
                className="flex-1 min-w-0 min-h-11 rounded-xl border border-line bg-parchment-card dark:bg-navy px-3 font-greek text-2xl text-fg"
              />
              <PrimaryButton onClick={handleCheckSpelling} disabled={!spellInput.trim() || paused}>
                Verificar
              </PrimaryButton>
            </div>
            <GreekKeyboard
              value={spellInput}
              onChange={setSpellInput}
              onEnter={handleCheckSpelling}
              disabled={paused}
              enterLabel="Verificar"
              compact
            />
            {spellFeedback && (
              <p className="text-xs text-muted">{spellFeedback}</p>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSpellOk(false);
                  setPhase('done');
                }}
                className="text-xs font-semibold text-muted underline min-h-10"
              >
                Saltar bónus e ver a palavra →
              </button>
            </div>
          </div>
        )}

        {phase === 'done' && (
          <GameFeedback
            ok={lastDelta > 0 && spellOk !== false}
            okTitle={spellFeedback ?? 'Palavra descoberta!'}
            missTitle={spellFeedback ?? 'Forma completa:'}
            correctText={spellOk === true ? undefined : `${target.surface} · ${target.lemma}`}
            speakText={target.surface}
            pointsLabel={lastDelta > 0 ? `+${lastDelta} pts` : '0 pts'}
            explanation={target.cluePt}
            nextLabel={roundIdx + 1 >= targets.length ? 'Concluir partida' : 'Próxima palavra'}
            onNext={nextRound}
          />
        )}
      </Card>
    </div>
  );
}
