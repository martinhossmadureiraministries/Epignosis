import { useMemo, useRef, useState } from 'react';
import { Check, Droplet, Feather } from 'lucide-react';
import { GreekKeyboard } from '../components/GreekKeyboard';
import { Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { useProgress } from '../hooks/useProgress';
import { CURATED_LEXICON } from '../data/curatedLexicon';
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
  promptTemplate: string; // contém "_____"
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
    cluePt: 'Aoristo de σκηνόω: "armou tenda / tabernaculou" entre nós.',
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
    cluePt: 'Hapax: "inspirada/soprada por Deus" (θεός + πνέω).',
    source: 'Hapax Legomena',
  },
  {
    key: 'hx-chresteuomai',
    surface: 'χρηστεύεται',
    lemma: 'χρηστεύομαι',
    strongs: 'G5541',
    ref: '1Co 13:4',
    promptTemplate: '_____ ἡ ἀγάπη',
    cluePt: 'Hapax: "age com bondade/benignidade" (presente médio-depoente 3ª sg.).',
    source: 'Hapax Legomena',
  },
  {
    key: 'hx-monogene',
    surface: 'μονογενῆ',
    lemma: 'μονογενής',
    strongs: 'G3439',
    ref: 'Jo 1:14 / 3:16',
    promptTemplate: 'τὸν υἱὸν τὸν _____ ἔδωκεν',
    cluePt: '"Único da sua espécie / unigénito" (acusativo singular).',
    source: 'Hapax Legomena',
  },
];

const BASE_KEYS = 'αβγδεζηθικλμνξοπρστυφχψω'.split('');
const MAX_INK = 6;

function InkWell({ remaining }: { remaining: number }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-navy text-parchment p-3 min-w-[132px]">
      <span className="text-[10px] uppercase tracking-widest text-on-dark-muted font-sans font-semibold">
        Tinta restante
      </span>
      <svg viewBox="0 0 120 84" className="w-28 h-20 mt-1" role="img" aria-label={`${remaining} de ${MAX_INK} gotas de tinta`}>
        {/* Pergaminho */}
        <path d="M12 14h96l-6 12v46H18V26z" fill="#F5EAD2" stroke="#D4A548" strokeWidth="2" />
        {/* Linhas de escrita que se apagam com o erro */}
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
        {/* Pena */}
        <path d="M88 8c14-4 20 2 16 12L78 56l-6 2 2-6z" fill="#D4A548" stroke="#F2D788" strokeWidth="1.4" />
      </svg>
      <div className="flex gap-1 mt-1">
        {Array.from({ length: MAX_INK }).map((_, i) => (
          <Droplet
            key={i}
            className={`h-3.5 w-3.5 ${i < remaining ? 'fill-gold text-gold' : 'text-white/20'}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function HangmanGame({ onFinish, paused = false }: GameComponentProps) {
  const { snapshot } = useProgress();
  const { settings } = useSettings();

  const targets = useMemo<ScribeTarget[]>(() => {
    const list: ScribeTarget[] = [...JOHN1_TARGETS.slice(0, 2), HAPAX_TARGETS[0]!, JOHN1_TARGETS[2]!];
    // Resgate SM-2: escolhe 1 palavra com lapsos > 0 ou EF mais baixo entre cartões já vistos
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
        promptTemplate: lex?.exampleGreek
          ? lex.exampleGreek.replace(/[\p{L}]+/u, '_____')
          : '_____',
        cluePt: `${lex?.glossPt ?? 'Revise este lema'} — ${lex?.pos ?? ''} (precisa de reforço no seu SM-2).`,
        source: 'Resgate SM-2',
      });
    } else {
      list.push(HAPAX_TARGETS[2]!);
    }
    return list;
    // Calculado uma vez no início da partida
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [roundIdx, setRoundIdx] = useState(0);
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [ink, setInk] = useState(MAX_INK);
  const [spellInput, setSpellInput] = useState('');
  const [phase, setPhase] = useState<'guess' | 'spell' | 'done'>('guess');
  const [spellFeedback, setSpellFeedback] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const mistakesRef = useRef<GameMistake[]>([]);

  const target = targets[roundIdx]!;
  const targetChars = Array.from(target.surface);
  const uniqueBaseLetters = useMemo(
    () => new Set(Array.from(stripGreekDiacritics(target.surface)).filter((c) => BASE_KEYS.includes(c))),
    [target.surface],
  );

  const allBaseRevealed = [...uniqueBaseLetters].every((c) => guessed.has(c));
  const outOfInk = ink <= 0;

  const handleGuessLetter = (letter: string) => {
    if (paused || phase !== 'guess' || guessed.has(letter)) return;
    void hapticsAdapter.tap();
    const nextGuessed = new Set(guessed);
    nextGuessed.add(letter);
    setGuessed(nextGuessed);

    if (uniqueBaseLetters.has(letter)) {
      audioService.sfx('hit');
      const solvedNow = [...uniqueBaseLetters].every((c) => nextGuessed.has(c));
      if (solvedNow) {
        setScore((s) => s + ink * 10 + 20);
        setPhase('spell');
        setSpellFeedback(null);
      }
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
      mistakesRef.current.push({ strongs: target.strongs, prompt: `${target.lemma} (${target.ref})` });
      const nextInk = Math.max(0, ink - 1);
      setInk(nextInk);
      if (nextInk === 0) {
        setPhase('spell');
        setSpellFeedback('A tinta acabou! Ainda pode resgatar +20 pts grafando corretamente.');
      }
    }
  };

  const handleCheckSpelling = () => {
    const ok = compareGreekAnswer(target.surface, spellInput, settings.orthographyMode);
    if (ok) {
      audioService.sfx('win');
      void hapticsAdapter.success();
      const bonus = outOfInk ? 20 : settings.orthographyMode === 'polytonic' ? 50 : 25;
      setScore((s) => s + bonus);
      setSpellFeedback(`Grafia exata! +${bonus} pts de bónus (${settings.orthographyMode === 'polytonic' ? 'politónico estrito' : 'modo sem acentos'}).`);
      setPhase('done');
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
      mistakesRef.current.push({ strongs: target.strongs, prompt: `Grafia politónica: ${target.surface}` });
      setSpellFeedback(
        settings.orthographyMode === 'polytonic'
          ? 'Quase! Verifique espíritos (᾿/῾), acentos (´/`/῀) e iota subscrito (¸). Pode tentar outra vez ou avançar.'
          : 'Ainda não corresponde. Confira as letras e o sigma final (ς).',
      );
    }
  };

  const nextRound = () => {
    if (roundIdx + 1 >= targets.length) {
      onFinish(score, mistakesRef.current);
      return;
    }
    setRoundIdx((i) => i + 1);
    setGuessed(new Set());
    setInk(MAX_INK);
    setSpellInput('');
    setPhase('guess');
    setSpellFeedback(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Pill tone="burgundy">
            Palavra {roundIdx + 1}/{targets.length}
          </Pill>
          <Pill tone={target.source === 'Resgate SM-2' ? 'gold' : 'neutral'}>{target.source}</Pill>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Pontos</span>
          <strong className="font-mono text-lg text-fg tabular-nums">{score}</strong>
        </div>
      </div>
      <ProgressBar value={roundIdx} max={targets.length} tone="burgundy" />

      <div className="grid grid-cols-1 md:grid-cols-[140px_1fr] gap-4 items-start">
        <div className="flex justify-center md:block">
          <InkWell remaining={ink} />
        </div>

        <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
              {target.ref} · Lema {target.strongs}
            </p>
            <p className="font-greek text-2xl sm:text-3xl text-fg mt-1">{target.promptTemplate}</p>
            <p className="text-sm text-muted mt-1">{target.cluePt}</p>
          </div>

          {/* Palavra mascarada */}
          <div
            aria-label="Palavra parcialmente revelada"
            className="flex flex-wrap justify-center gap-1.5 py-3 px-2 rounded-xl bg-parchment-card dark:bg-navy border border-line"
          >
            {targetChars.map((ch, idx) => {
              const base = stripGreekDiacritics(ch);
              const visible = allBaseRevealed || outOfInk || phase === 'done' || guessed.has(base);
              return (
                <span
                  key={idx}
                  className="min-w-8 h-12 px-1 border-b-2 border-burgundy/50 dark:border-gold/60 inline-flex items-end justify-center font-greek text-3xl font-bold text-fg"
                >
                  {visible ? ch : ''}
                </span>
              );
            })}
          </div>

          {phase === 'guess' && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted">
                1) Descubra as letras base (qualquer α revela ἀ/ἄ/ᾶ/ᾳ). Cada erro derrama 1 gota.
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

          {(phase === 'spell' || phase === 'done') && (
            <div className="space-y-3 pt-2 border-t border-line">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-xs font-bold text-fg inline-flex items-center gap-1.5">
                  <Feather className="h-4 w-4 text-burgundy dark:text-gold" />
                  2) Bónus do Escriba: grafie a forma exata ({target.surface})
                  {settings.orthographyMode === 'polytonic' && ' com todos os diacríticos'}
                </p>
                <Pill tone="gold">+{outOfInk ? 20 : settings.orthographyMode === 'polytonic' ? 50 : 25} XP pts</Pill>
              </div>

              {phase === 'spell' ? (
                <>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={spellInput}
                      aria-label="Sua grafia grega"
                      placeholder="Use o teclado politónico abaixo…"
                      className="flex-1 min-h-12 rounded-xl border border-line bg-parchment-card dark:bg-navy px-4 font-greek text-2xl text-fg"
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
                  />
                  {spellFeedback && (
                    <p className="text-sm text-muted">{spellFeedback}</p>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setPhase('done')}
                      className="text-xs font-semibold text-muted underline min-h-11"
                    >
                      Saltar bónus e ver explicação →
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl border border-success/30 bg-success-soft dark:bg-emerald-950/40 p-3 text-sm text-fg">
                    {spellFeedback && (
                      <p className="font-semibold text-success dark:text-emerald-200 inline-flex items-center gap-1.5 mb-1">
                        {spellFeedback.startsWith('Grafia exata') && <Check className="h-4 w-4" />}
                        {spellFeedback}
                      </p>
                    )}
                    <p>
                      <span className="font-greek text-xl font-bold">{target.surface}</span> · lema{' '}
                      <span className="font-greek">{target.lemma}</span> ({target.strongs})
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <PrimaryButton onClick={nextRound}>
                      {roundIdx + 1 >= targets.length ? 'Concluir partida' : 'Próxima palavra →'}
                    </PrimaryButton>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
