import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { WordSocialCard } from '../components/WordSocialCard';
import { isDateKey } from '../lib/wordNotifications';
import { GreekRichText } from '../components/GreekRichText';
import { playAnswerFeedback, useGreekScaleMultiplier } from '../components/game/GameUi';
import { Card, Pill, PrimaryButton, SecondaryButton } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { toLocalDateKey } from '../db/koineDb';
import { useProgress } from '../hooks/useProgress';
import { classifyFrequencyTier, getTierLabel, isCardDue } from '../lib/sm2';
import { getWordOfTheDay } from '../lib/wordOfTheDay';
import { ttsAdapter } from '../native/tts';

function shiftDateKey(dateKey: string, deltaDays: string | number): string {
  if (typeof deltaDays === 'string') return deltaDays;
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y!, m! - 1, d!));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

export default function WordOfTheDayGame() {
  const todayKey = useMemo(() => toLocalDateKey(), []);
  const [params] = useSearchParams();
  const linkedDate = params.get('data');
  const [dateKey, setDateKey] = useState(() => linkedDate && isDateKey(linkedDate) ? linkedDate : todayKey);
  const { entry, verse } = useMemo(() => getWordOfTheDay(dateKey), [dateKey]);
  const { snapshot, repo } = useProgress();
  const { settings } = useSettings();
  const greekMult = useGreekScaleMultiplier();
  const [reviewed, setReviewed] = useState<0 | 3 | 5 | null>(null);

  const card = snapshot.srsCards[entry.strongs];
  const due = isCardDue(card);

  const grade = async (q: 0 | 4 | 5) => {
    if (!card) return;
    await repo.reviewSrsCard(card, q);
    playAnswerFeedback(q >= 3);
    setReviewed(q === 0 ? 0 : q === 4 ? 3 : 5);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      <div className="flex items-center justify-between gap-2">
        <SecondaryButton
          onClick={() => {
            setDateKey((d) => shiftDateKey(d, -1));
            setReviewed(null);
          }}
          className="min-h-10 px-3 text-xs"
        >
          <ChevronLeft className="h-4 w-4" /> Anterior
        </SecondaryButton>
        <Pill tone="gold">{dateKey === todayKey ? 'Hoje · ' : ''}{dateKey}</Pill>
        <SecondaryButton
          onClick={() => {
            setDateKey((d) => shiftDateKey(d, 1));
            setReviewed(null);
          }}
          disabled={dateKey >= todayKey}
          className="min-h-10 px-3 text-xs"
        >
          Próximo <ChevronRight className="h-4 w-4" />
        </SecondaryButton>
      </div>

      <Card className="overflow-hidden">
        <div className="bg-gradient-to-br from-burgundy to-[#2B0710] dark:from-navy-card dark:to-navy px-5 py-5 sm:px-6 sm:py-6 text-parchment">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-light">
                Palavra do Dia · {entry.strongs}
              </p>
              <h2
                lang="grc"
                className="font-greek font-bold mt-1 leading-tight break-words"
                style={{ fontSize: `${(3 * greekMult).toFixed(2)}rem` }}
              >
                {entry.lemma}
              </h2>
              <p className="font-display italic text-lg text-gold-light mt-0.5">{entry.transliteration}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                void ttsAdapter.speak({ text: entry.lemma, lang: 'el-GR', fallbackSystem: settings.pronunciation })
              }
              aria-label="Ouvir pronúncia grega"
              className="h-11 w-11 shrink-0 rounded-xl border border-gold/40 bg-white/5 text-gold-light hover:bg-white/10 inline-flex items-center justify-center"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            <Pill tone="burgundy">{entry.pos}</Pill>
            <Pill tone="gold">{getTierLabel(classifyFrequencyTier(entry.freqNT))}</Pill>
            <Pill tone="neutral">{entry.freqNT}× no NT</Pill>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Glosa</p>
            <p className="font-display text-xl sm:text-2xl font-bold text-fg mt-0.5">{entry.glossPt}</p>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Nota léxica & exegética</p>
            <p className="text-sm sm:text-[15px] text-fg/90 leading-relaxed mt-1">
              <GreekRichText text={entry.definitionPt} />
            </p>
          </div>

          {entry.root && (
            <p className="text-sm text-muted">
              Raiz: <span lang="grc" className="font-greek text-lg font-bold text-fg">{entry.root}</span>
            </p>
          )}

          <div className="rounded-xl border border-line bg-parchment-card dark:bg-navy p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-burgundy dark:text-gold">{entry.exampleRef}</p>
              <button
                type="button"
                onClick={() =>
                  void ttsAdapter.speak({ text: entry.exampleGreek, lang: 'el-GR', fallbackSystem: settings.pronunciation })
                }
                aria-label={`Ouvir ${entry.exampleRef}`}
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-burgundy hover:bg-burgundy/10 dark:text-gold dark:hover:bg-gold/10"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
            <p
              lang="grc"
              className="font-greek text-fg mt-0.5 leading-relaxed"
              style={{ fontSize: `${(1.25 * greekMult).toFixed(2)}rem` }}
            >
              {entry.exampleGreek}
            </p>
            {verse && (
              <Link
                to={`/vocabulario/interlinear?verso=${encodeURIComponent(verse.id)}`}
                className="mt-2 min-h-8 inline-flex items-center gap-1.5 text-xs font-bold text-burgundy dark:text-gold hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" /> Abrir {verse.refLabel} na Bancada Exegética
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          <div className="pt-3 border-t border-line space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs sm:text-sm font-semibold text-fg">
                {reviewed !== null
                  ? 'Revisão registada no SM-2!'
                  : due
                    ? 'Disponível para revisão SM-2 — quão bem se lembrou?'
                    : 'Já agendado — rever agora não penaliza o SM-2.'}
              </p>
              {reviewed !== null && <Check className="h-5 w-5 text-success" />}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {reviewed === null ? (
                <>
                  <SecondaryButton onClick={() => void grade(0)} disabled={!card} className="min-h-11 text-xs justify-center">
                    Não sabia (&lt;1d)
                  </SecondaryButton>
                  <PrimaryButton onClick={() => void grade(4)} disabled={!card} className="min-h-11 text-xs justify-center">
                    Lembrei-me (Bom)
                  </PrimaryButton>
                  <PrimaryButton
                    onClick={() => void grade(5)}
                    disabled={!card}
                    className="min-h-11 text-xs justify-center bg-success hover:bg-success"
                  >
                    Imediato (Fácil)
                  </PrimaryButton>
                </>
              ) : (
                <Link
                  to="/vocabulario/sm2"
                  className="sm:col-span-3 min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-burgundy px-5 text-sm font-semibold text-parchment dark:bg-gold dark:text-navy"
                >
                  Continuar revisões SM-2 <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </Card>
      <WordSocialCard key={dateKey} entry={entry} date={dateKey} />
    </div>
  );
}
