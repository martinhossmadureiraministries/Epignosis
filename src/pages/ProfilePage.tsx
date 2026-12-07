import { useMemo } from 'react';
import { Award, BookOpen, Brain, Download, Flame, Gamepad2, PenLine, Settings, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { Card, PageHeader, Pill, ProgressBar } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { ALL_LESSONS, ALL_MODULES, isLessonCompleted } from '../data/curriculum';
import { useProgress } from '../hooks/useProgress';
import { calculateStreak, evaluateBadges } from '../lib/dashboardMetrics';

export default function ProfilePage() {
  const { snapshot } = useProgress();
  const { settings } = useSettings();

  const lessonsDone = ALL_LESSONS.filter((l) => isLessonCompleted(snapshot.completedLessons, l)).length;
  const reviewed = Object.values(snapshot.srsCards).filter((c) => c.lastReviewed).length;
  const streak = calculateStreak(snapshot.dailyActivity, new Date());
  const blinds = Object.keys(snapshot.blindTranslations).length;
  const gamePlays = Object.values(snapshot.gameStats).reduce((a, g) => a + g.plays, 0);
  const levelTitle =
    snapshot.xpTotal >= 3000 ? 'Arquimandrita do Códice' : snapshot.xpTotal >= 1200 ? 'Exegeta' : snapshot.xpTotal >= 400 ? 'Escriba Diligente' : 'Aprendiz do Scriptorium';
  const rank =
    snapshot.xpTotal >= 3000
      ? { floor: 3000, next: null as number | null, nextTitle: '' }
      : snapshot.xpTotal >= 1200
        ? { floor: 1200, next: 3000, nextTitle: 'Arquimandrita do Códice' }
        : snapshot.xpTotal >= 400
          ? { floor: 400, next: 1200, nextTitle: 'Exegeta' }
          : { floor: 0, next: 400, nextTitle: 'Escriba Diligente' };

  const badges = useMemo(
    () =>
      evaluateBadges({
        modules: ALL_MODULES,
        completedLessons: snapshot.completedLessons,
        lexicon: snapshot.lexicon,
        srsCards: snapshot.srsCards,
        blindTranslations: snapshot.blindTranslations,
        gameStats: snapshot.gameStats,
        dailyActivity: snapshot.dailyActivity,
      }),
    [snapshot],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="O seu Scriptorium Local"
        title="Perfil & Conquistas"
        subtitle="Todo o seu progresso vive neste dispositivo (IndexedDB). Exporte backups para nunca o perder."
        right={
          <Link
            to="/definicoes"
            className="tap-target inline-flex items-center gap-2 rounded-xl bg-burgundy px-4 text-xs font-bold text-parchment dark:bg-gold dark:text-navy"
          >
            <Settings className="h-4 w-4" /> Definições & Backup
          </Link>
        }
      />

      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-burgundy to-[#2B0710] dark:from-navy-card dark:to-navy p-6 text-parchment flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src="/brand/epignosis-mark-96.webp"
              alt=""
              className="h-16 w-16 rounded-2xl ring-2 ring-gold/60 shadow-lg"
            />
            <div>
              <h2 className="font-display text-3xl font-bold">{settings.displayName}</h2>
              <p className="text-gold-light text-sm font-semibold">{levelTitle}</p>
              {snapshot.placementLevel && (
                <Link to="/licoes" className="inline-block text-xs text-gold-light/90 hover:text-gold-light mt-0.5 underline-offset-2 hover:underline">Fase de estudo: N{snapshot.placementLevel} · alterar →</Link>
              )}
            </div>
          </div>
          <div className="text-right">
            <p className="font-mono text-3xl font-bold text-gold-light tabular-nums">{snapshot.xpTotal.toLocaleString('pt-PT')}</p>
            <p className="text-[11px] uppercase tracking-wider text-on-dark-muted">XP acumulado</p>
          </div>
        </div>
        {rank.next && (
          <div className="px-6 pb-5 bg-gradient-to-r from-burgundy to-[#2B0710] dark:from-navy-card dark:to-navy text-parchment">
            <div className="flex items-center justify-between text-[11px] text-on-dark-muted mb-1.5">
              <span>Próximo título: <strong className="text-parchment">{rank.nextTitle}</strong></span>
              <span className="tabular-nums">{snapshot.xpTotal}/{rank.next} XP</span>
            </div>
            <ProgressBar value={snapshot.xpTotal - rank.floor} max={rank.next - rank.floor} label={`Progresso para ${rank.nextTitle}`} />
          </div>
        )}
        <div className="p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { icon: BookOpen, label: 'Lições', value: `${lessonsDone}/${ALL_LESSONS.length}` },
            { icon: Brain, label: 'Strong revistos', value: `${reviewed}/${snapshot.lexicon.length}` },
            { icon: Flame, label: 'Sequência atual', value: `${streak}d` },
            { icon: PenLine, label: 'Traduções', value: String(blinds) },
            { icon: Gamepad2, label: 'Partidas', value: String(gamePlays) },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-line bg-card-alt/20 p-3 text-center">
              <s.icon className="h-4 w-4 mx-auto text-burgundy dark:text-gold" />
              <p className="font-display text-2xl font-bold text-fg mt-1 tabular-nums">{s.value}</p>
              <p className="text-[11px] text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5 space-y-4">
        <h2 className="font-display text-2xl font-bold text-fg inline-flex items-center gap-2">
          <Award className="h-5 w-5 text-burgundy dark:text-gold" /> Sala de Medalhas
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {badges.map((b) => (
            <div key={b.id} className={`rounded-xl border p-4 space-y-2 ${b.unlocked ? 'border-gold/50 bg-gold/10' : 'border-line'}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg font-bold text-fg">{b.title}</span>
                <Pill tone={b.unlocked ? 'success' : 'neutral'}>{b.unlocked ? 'Conquistada' : `${b.progressCurrent}/${b.progressTarget}`}</Pill>
              </div>
              <p className="text-xs text-muted">{b.description}</p>
              {!b.unlocked && <ProgressBar value={b.progressCurrent} max={b.progressTarget} className="h-1.5" />}
            </div>
          ))}
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Link
          to="/definicoes"
          className="tap-target inline-flex items-center gap-2 rounded-xl border border-line bg-card px-4 text-sm font-semibold text-fg"
        >
          <Download className="h-4 w-4" /> Exportar / Restaurar backup
        </Link>
        <Link
          to="/nivelamento"
          className="tap-target inline-flex items-center gap-2 rounded-xl border border-line bg-card px-4 text-sm font-semibold text-fg"
        >
          <Sparkles className="h-4 w-4" /> Refazer teste de nivelamento
        </Link>
      </div>
    </div>
  );
}
