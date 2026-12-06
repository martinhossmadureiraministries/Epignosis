import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, RotateCcw, Volume2, X } from 'lucide-react';
import { GREEK_ALPHABET, GREEK_DIPHTHONGS } from '../../data/courseData';
import { useSettings } from '../../contexts/SettingsContext';
import { detectAccentType, stripGreekDiacritics, transliterateGreek } from '../../lib/greekPhonetics';
import { audioService } from '../../native/audio';
import { hapticsAdapter } from '../../native/haptics';
import { ttsAdapter } from '../../native/tts';
import { Pill, PrimaryButton, SecondaryButton } from '../ui/primitives';

const SYLLABLE_DRILLS = [
  { word: 'ἀ-γά-πη', syllables: ['ἀ', 'γά', 'πη'], tonicIdx: 1, classification: 'Paroxítona (agudo na penúltima)', ref: '1Jo 4:8' },
  { word: 'λό-γος', syllables: ['λό', 'γος'], tonicIdx: 0, classification: 'Oxítona (agudo na última)', ref: 'Jo 1:1' },
  { word: 'ἄν-θρω-πος', syllables: ['ἄν', 'θρω', 'πος'], tonicIdx: 0, classification: 'Proparoxítona (agudo na antepenúltima)', ref: 'Jo 1:6' },
  { word: 'χα-ρι-τοῦ-μαι', syllables: ['χα', 'ρι', 'τοῦ', 'μαι'], tonicIdx: 2, classification: 'Perispómena (circunflexo na última)', ref: 'Lc 1:28 (χαριτόω)' },
  { word: 'καρ-δί-α', syllables: ['καρ', 'δί', 'α'], tonicIdx: 1, classification: 'Paroxítona (agudo na penúltima)', ref: 'Mt 5:8' },
];

const ACCENT_OPTIONS = [
  { key: 'oxi', label: 'Oxítona', hint: 'Última sílaba' },
  { key: 'paroxi', label: 'Paroxítona', hint: 'Penúltima sílaba' },
  { key: 'proparoxi', label: 'Proparoxítona', hint: 'Antepenúltima sílaba' },
  { key: 'peri', label: 'Perispómena', hint: 'Circunflexo na última' },
];

function classifyDrill(d: (typeof SYLLABLE_DRILLS)[number]): string {
  if (detectAccentType(d.word) === 'circunflexo' && d.tonicIdx === d.syllables.length - 1) return 'peri';
  if (d.tonicIdx === d.syllables.length - 1) return 'oxi';
  if (d.tonicIdx === d.syllables.length - 2) return 'paroxi';
  return 'proparoxi';
}

export function OrthographyLab({ variant }: { variant: 'alphabet' | 'diphthongs' }) {
  const { settings } = useSettings();
  const diphthongsRef = useRef<HTMLDivElement | null>(null);
  const [filter, setFilter] = useState<'all' | 'vogais' | 'mudas' | 'duplas'>(
    variant === 'diphthongs' ? 'vogais' : 'all',
  );

  useEffect(() => {
    if (variant === 'diphthongs') {
      diphthongsRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }, [variant]);
  const [drillIdx, setDrillIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ hits: 0, total: 0 });

  const letters = useMemo(() => {
    if (filter === 'all') return GREEK_ALPHABET;
    if (filter === 'vogais') return GREEK_ALPHABET.filter((l) => 'αεηιουω'.includes(l.lower));
    if (filter === 'duplas') return GREEK_ALPHABET.filter((l) => 'ζξψ'.includes(l.lower));
    return GREEK_ALPHABET.filter((l) => !'αεηιουωζξψ'.includes(l.lower));
  }, [filter]);

  const drill = SYLLABLE_DRILLS[drillIdx % SYLLABLE_DRILLS.length]!;
  const expected = classifyDrill(drill);

  const speak = (text: string) => {
    void ttsAdapter.speak({ text, lang: 'el-GR', fallbackSystem: settings.pronunciation });
  };

  const answerDrill = (key: string) => {
    if (picked !== null) return;
    setPicked(key);
    const ok = key === expected;
    setScore((s) => ({ hits: s.hits + (ok ? 1 : 0), total: s.total + 1 }));
    if (ok) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar letras">
          {(
            [
              ['all', 'Todas (24)'],
              ['vogais', '7 Vogais'],
              ['mudas', 'Consoantes'],
              ['duplas', 'Duplas ζ ξ ψ'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={`min-h-11 rounded-xl px-3 text-xs font-semibold border transition-colors ${
                filter === key
                  ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                  : 'border-line bg-card text-muted hover:text-fg'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <Pill tone={settings.pronunciation === 'koine' ? 'gold' : 'neutral'}>
          Pronúncia: {settings.pronunciation === 'koine' ? 'Koiné Reconstruída' : 'Erasmiana'}
        </Pill>
      </div>

      {/* Tabela limpa: colunas distintas, sem transliteração sobreposta ao grego */}
      <div className="overflow-hidden rounded-2xl border border-line bg-card">
        <div className="hidden sm:grid grid-cols-[88px_110px_1.3fr_1.3fr_48px] gap-3 px-4 py-2.5 bg-navy text-on-dark-muted text-[11px] font-bold uppercase tracking-wider">
          <span>Letra</span>
          <span>Nome</span>
          <span>Som ({settings.pronunciation === 'koine' ? 'Koiné' : 'Erasmiano'})</span>
          <span>Exemplo no NT</span>
          <span className="sr-only">Áudio</span>
        </div>
        <div className="divide-y divide-line">
          {letters.map((l, i) => (
            <div
              key={l.lower}
              className={`grid grid-cols-[64px_1fr_44px] sm:grid-cols-[88px_110px_1.3fr_1.3fr_44px] items-center gap-3 px-4 py-2.5 ${
                i % 2 === 1 ? 'bg-card-alt/25' : 'bg-card'
              }`}
            >
              <div className="font-greek text-3xl font-bold text-burgundy dark:text-gold leading-none">
                {l.upper} <span className="text-fg">{l.lower}</span>
                {l.finalForm && <span className="text-muted text-xl">/{l.finalForm}</span>}
              </div>
              <div className="min-w-0">
                <span className="block text-sm font-bold text-fg">{l.name}</span>
                <span className="sm:hidden block text-xs text-muted">
                  <span className="font-greek text-base text-fg">{l.exampleGreek}</span> · {l.exampleGloss}
                </span>
                <span className="sm:hidden block text-[11px] text-muted truncate">
                  {settings.pronunciation === 'koine' ? l.koineSound : l.erasmianSound}
                </span>
              </div>
              <div className="hidden sm:block text-sm text-fg/90">
                <span className="font-mono text-xs bg-black/5 dark:bg-white/10 rounded px-1.5 py-0.5">{l.translit}</span>
                <span className="block text-xs text-muted mt-1">
                  {settings.pronunciation === 'koine' ? l.koineSound : l.erasmianSound}
                </span>
              </div>
              <div className="hidden sm:block text-sm">
                <span className="font-greek text-xl text-fg">{l.exampleGreek}</span>
                <span className="block text-xs text-muted truncate">
                  {l.exampleGloss} · {transliterateGreek(l.exampleGreek, settings.pronunciation)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => speak(l.exampleGreek)}
                aria-label={`Ouvir exemplo de ${l.name}: ${l.exampleGreek}`}
                className="h-11 w-11 inline-flex items-center justify-center rounded-xl text-burgundy dark:text-gold hover:bg-black/5 dark:hover:bg-white/10"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Ditongos & iota subscrito */}
      <div ref={diphthongsRef} className="scroll-mt-4">
        <h3 className="font-display text-xl font-bold text-fg mb-2">
          Ditongos & Iota Subscrito <span className="text-sm font-sans font-normal text-muted">(αυ/ευ mudam antes de surda)</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {GREEK_DIPHTHONGS.map((d) => (
            <button
              key={d.pair}
              type="button"
              onClick={() => speak(d.example)}
              className="min-h-[92px] rounded-xl border border-line bg-card p-3 text-left hover:border-burgundy/50 dark:hover:border-gold/60 transition-colors"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-greek text-3xl font-bold text-burgundy dark:text-gold">{d.pair}</span>
                <span className="text-[10px] text-muted text-right">
                  {settings.pronunciation === 'koine' ? d.koine : d.erasmian}
                </span>
              </div>
              <div className="mt-1 font-greek text-lg text-fg">{d.example}</div>
              <div className="text-[11px] text-muted truncate" title={d.note}>{d.gloss}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Treino de sílaba tónica */}
      <div className="rounded-2xl border border-gold/40 bg-gradient-to-br from-card to-gold/10 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
              Treino de Acentuação · Silabação
            </p>
            <h3 className="font-display text-xl font-bold text-fg">Onde cai o acento?</h3>
          </div>
          <Pill tone="gold">
            {score.hits}/{score.total} certas
          </Pill>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 py-2">
          {drill.syllables.map((syl, i) => (
            <span key={i} className="inline-flex items-center gap-2">
              {i > 0 && <span className="text-muted font-bold">·</span>}
              <span
                className={`rounded-xl px-4 py-2 font-greek text-3xl font-bold border ${
                  picked !== null && i === drill.tonicIdx
                    ? 'border-gold bg-gold/20 text-fg'
                    : 'border-line bg-card text-fg'
                }`}
              >
                {syl}
              </span>
            </span>
          ))}
          <button
            type="button"
            onClick={() => speak(stripGreekDiacritics(drill.word).replace(/-/g, ''))}
            aria-label="Ouvir palavra"
            className="h-11 w-11 inline-flex items-center justify-center rounded-xl border border-line bg-card text-burgundy dark:text-gold"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ACCENT_OPTIONS.map((opt) => {
            const chosen = picked === opt.key;
            const correct = opt.key === expected;
            let cls = 'border-line bg-card text-fg hover:border-burgundy/50';
            if (picked !== null) {
              if (correct) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
              else if (chosen) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
              else cls = 'border-line bg-card text-muted opacity-50';
            }
            return (
              <button
                key={opt.key}
                type="button"
                disabled={picked !== null}
                onClick={() => answerDrill(opt.key)}
                className={`min-h-14 rounded-xl border-2 px-2 py-2 text-center ${cls}`}
              >
                <span className="block text-sm font-bold">{opt.label}</span>
                <span className="block text-[11px] opacity-80">{opt.hint}</span>
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-sm text-fg inline-flex items-center gap-2">
              {picked === expected ? <Check className="h-4 w-4 text-success" /> : <X className="h-4 w-4 text-danger" />}
              <span>
                <strong>{drill.classification}</strong> — {drill.ref}
              </span>
            </p>
            <PrimaryButton
              onClick={() => {
                setDrillIdx((i) => (i + 1) % SYLLABLE_DRILLS.length);
                setPicked(null);
              }}
            >
              {drillIdx + 1 >= SYLLABLE_DRILLS.length ? (
                <>
                  <RotateCcw className="h-4 w-4" /> Recomeçar
                </>
              ) : (
                'Próxima palavra →'
              )}
            </PrimaryButton>
          </div>
        )}
        {picked === null && (
          <p className="text-xs text-muted">
            Regra prática: o acento grego recua no máximo até à antepenúltima, e a sílaba última curta/longa condiciona a posição.
          </p>
        )}
        {score.total > 0 && picked === null && (
          <SecondaryButton className="min-h-9 text-xs" onClick={() => setScore({ hits: 0, total: 0 })}>
            Limpar contador
          </SecondaryButton>
        )}
      </div>
    </div>
  );
}
