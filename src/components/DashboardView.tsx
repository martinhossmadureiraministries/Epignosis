import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Cloud,
  Flame,
  Layers,
  Lock,
  LogIn,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { COURSE_MODULES } from '../data/courseData';
import type { LexiconEntry } from '../data/lexiconData';
import type {
  BlindTranslationRecord,
  DailyActivityRecord,
  GameStatRecord,
  LessonProgressRecord,
} from '../db/koineDb';
import {
  buildDailySeries,
  calculateModuleProficiencies,
  calculateStreak,
  evaluateBadges,
} from '../lib/dashboardMetrics';
import { InternalLink } from '../lib/router';
import { isCardDue, type SrsCardState } from '../lib/sm2';

interface DashboardViewProps {
  user: User | null;
  authLoading: boolean;
  syncing: boolean;
  lastSyncedAt: number | null;
  syncMessage: string | null;
  authError: string | null;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSyncNow: () => Promise<void>;
  lexicon: LexiconEntry[];
  srsCards: Record<string, SrsCardState>;
  completedLessons: Record<string, LessonProgressRecord>;
  blindTranslations: Record<string, BlindTranslationRecord>;
  gameStats: Record<string, GameStatRecord>;
  dailyActivity: Record<string, DailyActivityRecord>;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  authLoading,
  syncing,
  lastSyncedAt,
  syncMessage,
  authError,
  onSignInGoogle,
  onSignOut,
  onSyncNow,
  lexicon,
  srsCards,
  completedLessons,
  blindTranslations,
  gameStats,
  dailyActivity,
}) => {
  const [chartDays, setChartDays] = useState<7 | 14>(14);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);

  const dailySeries = useMemo(
    () => buildDailySeries(dailyActivity, chartDays),
    [dailyActivity, chartDays]
  );

  const activeDay = useMemo(() => {
    if (selectedDayKey) {
      const found = dailySeries.find((d) => d.dateKey === selectedDayKey);
      if (found) return found;
    }
    return dailySeries[dailySeries.length - 1];
  }, [dailySeries, selectedDayKey]);

  const maxChartTotal = useMemo(
    () => Math.max(4, ...dailySeries.map((d) => d.totalActions)),
    [dailySeries]
  );

  const streak = useMemo(() => calculateStreak(dailyActivity), [dailyActivity]);

  const moduleProficiencies = useMemo(
    () => calculateModuleProficiencies(COURSE_MODULES, completedLessons, lexicon, srsCards),
    [completedLessons, lexicon, srsCards]
  );

  const badges = useMemo(
    () =>
      evaluateBadges({
        modules: COURSE_MODULES,
        completedLessons,
        lexicon,
        srsCards,
        blindTranslations,
        gameStats,
        dailyActivity,
      }),
    [completedLessons, lexicon, srsCards, blindTranslations, gameStats, dailyActivity]
  );

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const totalLessons = COURSE_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedCount = Object.values(completedLessons).filter((l) => l.completed).length;
  const reviewedStrongsCount = Object.values(srsCards).filter(
    (c) => c.repetitions >= 1 || Boolean(c.lastReviewed)
  ).length;
  const masteredStrongsCount = Object.values(srsCards).filter(
    (c) => c.repetitions >= 2 && c.interval >= 6
  ).length;
  const dueCount = lexicon.filter((e) => isCardDue(srsCards[e.lemma])).length;

  return (
    <div className="space-y-8" data-testid="dashboard-view">
      {/* Top Header + Firebase Account & Sync */}
      <section className="border-b border-[#E5E0D8] dark:border-slate-800 pb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-[#B45309] dark:text-amber-400">
            Painel Acadêmico & Sincronização em Nuvem
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#1C1917] dark:text-white mt-1">
            Dashboard de Proficiência Koiné
          </h1>
          <p className="mt-1.5 text-sm text-[#57534E] dark:text-slate-400">
            Acompanhe sua evolução diária, domínio por módulo, vocabulário Strong (SM-2) e emblemas conquistados.
          </p>
        </div>

        {/* Firebase Auth & Sync Card */}
        <div
          data-testid="firebase-auth-card"
          className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 lg:min-w-[360px] max-w-md"
        >
          {authLoading ? (
            <p className="text-xs text-[#57534E] dark:text-slate-400">
              Verificando sessão Firebase...
            </p>
          ) : user ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName ?? 'Foto do perfil'}
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 rounded-full border border-[#E5E0D8] dark:border-slate-700 shrink-0"
                    />
                  ) : (
                    <div className="h-9 w-9 rounded-full bg-[#1D4E89] text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {(user.displayName ?? user.email ?? 'K')[0].toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#1C1917] dark:text-white truncate">
                      {user.displayName || 'Estudante Koiné'}
                    </div>
                    <div className="text-xs text-[#57534E] dark:text-slate-400 truncate">
                      {user.email}
                    </div>
                  </div>
                </div>
                <Cloud className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={syncing}
                  onClick={onSyncNow}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4E89] disabled:opacity-50 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163C6A] transition-colors"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                  {syncing ? 'Sincronizando...' : 'Sincronizar Agora'}
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D1C5] dark:border-slate-700 px-3 py-2 text-xs font-semibold text-[#57534E] dark:text-slate-300 hover:bg-[#FAF8F4] dark:hover:bg-slate-800 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sair
                </button>
              </div>

              {(syncMessage || lastSyncedAt) && (
                <p className="text-[11px] text-[#57534E] dark:text-slate-400">
                  {syncMessage
                    ? syncMessage
                    : `Sincronizado às ${new Date(lastSyncedAt!).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#1C1917] dark:text-white">
                    Sincronização Multi-Dispositivo
                  </h2>
                  <p className="mt-0.5 text-xs text-[#57534E] dark:text-slate-400 leading-relaxed">
                    Conecte sua conta Google para salvar seu progresso na nuvem e continuar em qualquer smartphone.
                  </p>
                </div>
                <Cloud className="h-4 w-4 text-[#1D4E89] dark:text-blue-400 shrink-0 mt-0.5" />
              </div>

              <button
                type="button"
                onClick={onSignInGoogle}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1D4E89] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163C6A] transition-colors"
              >
                <LogIn className="h-3.5 w-3.5" />
                Entrar com Google para Sincronizar
              </button>
            </div>
          )}

          {authError && (
            <p className="mt-2 text-xs text-red-700 dark:text-red-400">{authError}</p>
          )}
        </div>
      </section>

      {/* 4 Summary Metric Cards */}
      <section aria-label="Indicadores Gerais" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#57534E] dark:text-slate-400">
            <span>Léxico Strong</span>
            <Layers className="h-4 w-4 text-[#1D4E89] dark:text-blue-400 shrink-0" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#1C1917] dark:text-white">
            {reviewedStrongsCount}/{lexicon.length}
          </div>
          <p className="mt-1 text-xs text-[#57534E] dark:text-slate-400 tabular-nums">
            {masteredStrongsCount} dominadas (intervalo ≥ 6d)
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between text-xs text-[#57534E] dark:text-slate-400">
            <span>Revisões Pendentes</span>
            <BookOpen className="h-4 w-4 text-[#B45309] dark:text-amber-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#B45309] dark:text-amber-400">
            {dueCount}
          </div>
          <InternalLink
            href="/laboratorio/vocabulario-sm2"
            className="mt-1 inline-block text-xs font-semibold text-[#1D4E89] dark:text-blue-400 hover:underline"
          >
            Revisar vocabulário SM-2 →
          </InternalLink>
        </div>

        <div className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between text-xs text-[#57534E] dark:text-slate-400">
            <span>Lições Concluídas</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#1C1917] dark:text-white">
            {completedCount}/{totalLessons}
          </div>
          <InternalLink
            href="/curso"
            className="mt-1 inline-block text-xs font-semibold text-[#1D4E89] dark:text-blue-400 hover:underline"
          >
            Continuar currículo →
          </InternalLink>
        </div>

        <div className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between text-xs text-[#57534E] dark:text-slate-400">
            <span>Sequência Diária</span>
            <Flame className="h-4 w-4 text-[#B45309] dark:text-amber-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#1C1917] dark:text-white">
            {streak} {streak === 1 ? 'dia' : 'dias'}
          </div>
          <p className="mt-1 text-xs text-[#57534E] dark:text-slate-400 tabular-nums">
            {unlockedCount}/{badges.length} emblemas desbloqueados
          </p>
        </div>
      </section>

      {/* Daily Progress Chart & Selected Day Breakdown */}
      <section
        aria-label="Gráfico de Progresso Diário"
        className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D8] dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white">
              Progresso Diário de Estudo
            </h2>
            <p className="text-xs text-[#57534E] dark:text-slate-400 mt-0.5">
              Histórico local e sincronizado de revisões Strong (SM-2), lições, traduções e jogos.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950 p-1">
            {([7, 14] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setChartDays(days)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  chartDays === days
                    ? 'bg-[#1D4E89] text-white'
                    : 'text-[#57534E] dark:text-slate-300 hover:text-[#1C1917]'
                }`}
              >
                Últimos {days} dias
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Column Chart */}
        <div className="mt-6" data-testid="daily-progress-chart">
          <div className="grid grid-cols-7 sm:grid-cols-14 gap-2 items-end min-h-[176px] pt-4">
            {dailySeries.map((day) => {
              const revH = Math.round((day.reviewsCount / maxChartTotal) * 100);
              const lesH = Math.round(((day.lessonsCompleted * 3) / maxChartTotal) * 100);
              const extraH = Math.round(
                ((day.translationsSaved * 2 + day.gamesPlayed) / maxChartTotal) * 100
              );
              const isSelected = activeDay?.dateKey === day.dateKey;
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => setSelectedDayKey(day.dateKey)}
                  aria-label={`${day.shortLabel}: ${day.reviewsCount} revisões, ${day.lessonsCompleted} lições`}
                  className={`group flex flex-col items-center justify-end h-24 sm:h-40 rounded-lg px-1 py-1 transition-colors ${
                    isSelected
                      ? 'bg-[#EEF4FB] dark:bg-blue-950/30'
                      : 'hover:bg-[#FAF8F4] dark:hover:bg-slate-800/50'
                  } ${chartDays === 7 ? 'col-span-1 sm:col-span-2' : ''}`}
                >
                  <div className="w-full max-w-[26px] flex-1 flex flex-col justify-end gap-0.5">
                    {day.totalActions === 0 ? (
                      <div className="w-full h-1 rounded-full bg-[#E5E0D8] dark:bg-slate-800" />
                    ) : (
                      <>
                        {extraH > 0 && (
                          <div
                            style={{ height: `${Math.max(8, extraH)}%` }}
                            className="w-full rounded-t bg-[#B45309] dark:bg-amber-500"
                          />
                        )}
                        {lesH > 0 && (
                          <div
                            style={{ height: `${Math.max(8, lesH)}%` }}
                            className="w-full bg-emerald-700 dark:bg-emerald-500"
                          />
                        )}
                        {revH > 0 && (
                          <div
                            style={{ height: `${Math.max(8, revH)}%` }}
                            className="w-full rounded-b bg-[#1D4E89] dark:bg-blue-400"
                          />
                        )}
                      </>
                    )}
                  </div>
                  <span className="mt-2 font-mono text-[10px] tabular-nums text-[#57534E] dark:text-slate-400">
                    {day.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Legend & Selected Day Detail Strip */}
          <div className="mt-5 pt-4 border-t border-[#E5E0D8] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4 text-[#57534E] dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#1D4E89] dark:bg-blue-400" />
                Revisões SM-2
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-700 dark:bg-emerald-500" />
                Lições
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#B45309] dark:bg-amber-500" />
                Traduções & Jogos
              </span>
            </div>

            {activeDay && (
              <div className="font-mono text-xs tabular-nums text-[#1C1917] dark:text-slate-200">
                <strong>{activeDay.shortLabel}</strong>: {activeDay.reviewsCount} rev ·{' '}
                {activeDay.lessonsCompleted} liç · {activeDay.translationsSaved} trad ·{' '}
                {activeDay.gamesPlayed} jogos
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Module Proficiency Section */}
      <section aria-label="Proficiência por Módulo do Curso" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white">
              Nível de Proficiência por Módulo
            </h2>
            <p className="text-xs text-[#57534E] dark:text-slate-400">
              Calculado a partir das lições concluídas, acertos nos questionários e domínio léxico Strong.
            </p>
          </div>
          <InternalLink
            href="/curso"
            className="text-xs font-bold text-[#1D4E89] dark:text-blue-400 hover:underline"
          >
            Ver currículo completo →
          </InternalLink>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="module-proficiency-grid">
          {moduleProficiencies.map((mod) => (
            <div
              key={mod.moduleId}
              className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[#57534E] dark:text-slate-400">
                    Módulo {mod.number} · {mod.lessonsDone}/{mod.lessonsTotal} lições
                  </span>
                  <span className="font-semibold text-[#1D4E89] dark:text-blue-300">
                    {mod.levelLabel}
                  </span>
                </div>

                <div className="mt-1.5 flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-bold text-[#1C1917] dark:text-white">
                    {mod.title}
                  </h3>
                  <span className="font-mono text-lg font-bold tabular-nums text-[#1C1917] dark:text-white">
                    {mod.proficiencyPct}%
                  </span>
                </div>

                <div
                  className="mt-3 h-2 w-full rounded-full bg-[#FAF8F4] dark:bg-slate-800 overflow-hidden border border-[#E5E0D8]/60 dark:border-slate-700"
                  role="progressbar"
                  aria-valuenow={mod.proficiencyPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    style={{ width: `${mod.proficiencyPct}%` }}
                    className="h-full rounded-full bg-[#1D4E89] dark:bg-blue-400 transition-all duration-300"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-[#E5E0D8]/70 dark:border-slate-800">
                <span className="text-[#57534E] dark:text-slate-400 font-mono tabular-nums">
                  Média nos quizzes: {mod.avgQuizScore}%
                </span>
                <InternalLink
                  href={`/curso/${mod.moduleId}`}
                  className="font-bold text-[#1D4E89] dark:text-blue-400 hover:underline"
                >
                  Abrir módulo →
                </InternalLink>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Badges / Emblemas System */}
      <section aria-label="Sistema de Emblemas" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white">
              Emblemas & Conquistas Koiné
            </h2>
            <p className="text-xs text-[#57534E] dark:text-slate-400">
              Desbloqueie emblemas concluindo desafios gramaticais, jogos e metas de vocabulário Strong.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#B45309] dark:text-amber-400 tabular-nums">
            {unlockedCount} de {badges.length} conquistados
          </span>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          data-testid="badges-grid"
        >
          {badges.map((badge) => {
            const pct = Math.min(
              100,
              Math.round((badge.progressCurrent / Math.max(1, badge.progressTarget)) * 100)
            );
            return (
              <div
                key={badge.id}
                data-unlocked={badge.unlocked ? 'true' : 'false'}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-3 transition-colors ${
                  badge.unlocked
                    ? 'border-[#B45309]/40 bg-[#FEF9EE] dark:bg-amber-950/20 dark:border-amber-700/50'
                    : 'border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#57534E] dark:text-slate-400">
                      {badge.category}
                    </span>
                    {badge.unlocked ? (
                      <Award className="h-5 w-5 text-[#B45309] dark:text-amber-400 shrink-0" />
                    ) : (
                      <Lock className="h-4 w-4 text-[#A8A29E] dark:text-slate-600 shrink-0" />
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-[#1C1917] dark:text-white">
                    {badge.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#57534E] dark:text-slate-400">
                    {badge.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E5E0D8]/70 dark:border-slate-800">
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums mb-1.5">
                    <span
                      className={
                        badge.unlocked
                          ? 'font-bold text-[#B45309] dark:text-amber-400'
                          : 'text-[#57534E] dark:text-slate-400'
                      }
                    >
                      {badge.unlocked ? 'Desbloqueado' : 'Em progresso'}
                    </span>
                    <span className="text-[#57534E] dark:text-slate-400">
                      {badge.progressCurrent}/{badge.progressTarget}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#E5E0D8] dark:bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full ${
                        badge.unlocked
                          ? 'bg-[#B45309] dark:bg-amber-400'
                          : 'bg-[#1D4E89] dark:bg-blue-400'
                      }`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
