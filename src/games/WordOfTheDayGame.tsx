import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { Link } from 'react-router';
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
  const [dateKey, setDateKey] = useState(todayKey);
  const { entry, verse } = useMemo(() => getWordOfTheDay(dateKey), [dateKey]);
  const { snapshot, repo } = useProgress();
  const { settings } = useSettings();
  const [reviewed, setReviewed] = useState<0 | 3 | 5 | null>(null);

  const card = snapshot.srsCards[entry.strongs];
  const due = isCardDue(card);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-2">
        <SecondaryButton
          onClick={() => {
            setDateKey((d) => shiftDateKey(d, -1));
            setReviewed(null);
          }}
          className="min-h-11 px-3 text-xs"
        >
          <ChevronLeft className="h-4 w-4" /> Dia anterior
        </SecondaryButton>
        <Pill tone="gold">{dateKey === todayKey ? 'Hoje · ' : ''}{dateKey}</Pill>
        <SecondaryButton
          onClick={() => {
            setDateKey((d) => shiftDateKey(d, 1));
            setReviewed(null);
          }}
          disabled={dateKey >= todayKey}
          className="min-h-11 px-3 text-xs"
        >
          Próximo <ChevronRight className="h-4 w-4" />
        </SecondaryButton>
      </div>

      <Card className="overflow-hidden">
        <div className="bg-gradient-to-br from-burgundy to-[#2B0710] dark:from-navy-card dark:to-navy px-6 py-7 text-parchment relative">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-light">
                Palavra do Dia · {entry.strongs}
              </p>
              <h2 className="font-greek text-5xl sm:text-6xl font-bold mt-2 leading-tight">{entry.lemma}</h2>
              <p className="font-display italic text-xl text-gold-light mt-1">{entry.transliteration}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                void ttsAdapter.speak({
                  text: entry.lemma,
                  lang: 'el-GR',
                  fallbackSystem: settings.pronunciation,
                })
              }
              aria-label="Ouvir pronúncia grega"
              className="tap-target rounded-xl border border-gold/40 bg-white/5 text-gold-light hover:bg-white/10 inline-flex items-center justify-center"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            <Pill tone="burgundy">{entry.pos}</Pill>
            <Pill tone="gold">{getTierLabel(classifyFrequencyTier(entry.freqNT))}</Pill>
            <Pill tone="neutral">{entry.freqNT}× no NT</Pill>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Glosa</p>
            <p className="font-display text-2xl font-bold text-fg mt-0.5">{entry.glossPt}</p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Nota léxica & exegética</p>
            <p className="text-sm sm:text-base text-fg/90 leading-relaxed mt-1">{entry.definitionPt}</p>
          </div>

          {entry.root && (
            <p className="text-sm text-muted">
              Raiz: <span className="font-greek text-lg font-bold text-fg">{entry.root}</span>
            </p>
          )}

          <div className="rounded-xl border border-line bg-parchment-card dark:bg-navy p-4">
            <p className="text-xs font-bold text-burgundy dark:text-gold">{entry.exampleRef}</p>
            <p className="font-greek text-xl text-fg mt-1">{entry.exampleGreek}</p>
            {verse && (
              <Link
                to={`/vocabulario/interlinear?verso=${encodeURIComponent(verse.id)}`}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-burgundy dark:text-gold hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" /> Abrir {verse.refLabel} no Leitor Interlinear
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          <div className="pt-3 border-t border-line space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-sm font-semibold text-fg">
                {reviewed !== null
                  ? 'Revisão registada no SM-2!'
                  : due
                    ? 'Este vocábulo está disponível para revisão SM-2.'
                    : 'Já dominado por agora — pode rever antecipadamente sem penalizar.'}
              </p>
              {reviewed !== null && <Check className="h-5 w-5 text-success" />}
            </div>
            <div className="flex flex-wrap gap-2">
              {reviewed === null ? (
                <>
                  <SecondaryButton
                    onClick={async () => {
                      if (!card) return;
                      await repo.reviewSrsCard(card, 0);
                      setReviewed(0);
                    }}
                    disabled={!card}
                    className="min-h-11 text-xs"
                  >
                    Não sabia (&lt;1d)
                  </SecondaryButton>
                  <PrimaryButton
                    onClick={async () => {
                      if (!card) return;
                      await repo.reviewSrsCard(card, 4);
                      setReviewed(3);
                    }}
                    disabled={!card}
                    className="min-h-11"
                  >
                    Lembrei-me (Bom)
                  </PrimaryButton>
                  <PrimaryButton
                    onClick={async () => {
                      if (!card) return;
                      await repo.reviewSrsCard(card, 5);
                      setReviewed(5);
                    }}
                    disabled={!card}
                    className="min-h-11 bg-success hover:bg-success"
                  >
                    Imediato (Fácil)
                  </PrimaryButton>
                </>
              ) : (
                <Link
                  to="/vocabulario/sm2"
                  className="tap-target inline-flex items-center gap-2 rounded-xl bg-burgundy px-5 text-sm font-semibold text-parchment dark:bg-gold dark:text-navy"
                >
                  Continuar revisões SM-2 <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
