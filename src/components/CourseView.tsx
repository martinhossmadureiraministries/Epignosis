import { useMemo, useState } from 'react';
import { Check, ChevronDown, Compass, Lock, Play } from 'lucide-react';
import { Link } from 'react-router';
import {
  ALL_LESSONS,
  CURRICULUM_LEVELS,
  buildLessonPath,
  getContinueLocation,
  getLessonRecord,
  getLevelStats,
  isLessonCompleted,
} from '../data/curriculum';
import type { CurriculumLevelId } from '../data/courseData';
import { useProgress } from '../hooks/useProgress';
import { Card, PageHeader, Pill, ProgressBar, PrimaryButton } from './ui/primitives';

export default function CourseView() {
  const { snapshot } = useProgress();
  const [activeLevel, setActiveLevel] = useState<CurriculumLevelId | 'all'>('all');
  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CURRICULUM_LEVELS[0]!.modules.map((m) => [m.id, true])),
  );

  const continueInfo = useMemo(
    () => getContinueLocation(snapshot.completedLessons),
    [snapshot.completedLessons],
  );
  const doneTotal = useMemo(
    () => ALL_LESSONS.filter((l) => isLessonCompleted(snapshot.completedLessons, l)).length,
    [snapshot.completedLessons],
  );

  const visibleLevels = CURRICULUM_LEVELS.filter((l) => activeLevel === 'all' || l.id === activeLevel);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Currículo Progressivo · v1.0.0"
        title="Da Letra ao Códice"
        subtitle={`5 níveis · ${ALL_LESSONS.length} lições em 4 passos (Exposição → Laboratório → Leitura → Quiz). Aprovação com ≥70%.`}
        right={
          <Link to="/nivelamento">
            <PrimaryButton>
              <Compass className="h-4 w-4" />
              {snapshot.placementLevel ? `Nivelado: N${snapshot.placementLevel}` : 'Teste de Nivelamento'}
            </PrimaryButton>
          </Link>
        }
      />

      {/* Banner continuar */}
      <Card className="p-4 sm:p-5 bg-gradient-to-r from-burgundy to-[#2B0710] dark:from-navy-card dark:to-navy border-none text-parchment">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-light">
              {doneTotal}/{ALL_LESSONS.length} lições concluídas · Próximo passo
            </p>
            <h2 className="font-display text-2xl font-bold mt-0.5">{continueInfo.location.lesson.title}</h2>
            <p className="text-xs text-parchment/80 mt-0.5">
              {continueInfo.location.level.shortTitle} · {continueInfo.location.module.title} · Passo: {continueInfo.step}
            </p>
          </div>
          <Link
            to={continueInfo.path}
            className="tap-target inline-flex items-center gap-2 rounded-xl bg-gold px-5 text-sm font-bold text-navy hover:bg-gold-light shrink-0"
          >
            <Play className="h-4 w-4" /> Continuar
          </Link>
        </div>
      </Card>

      {/* Filtro por nível */}
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filtrar por nível">
        <button
          type="button"
          role="tab"
          aria-selected={activeLevel === 'all'}
          onClick={() => setActiveLevel('all')}
          className={`min-h-11 shrink-0 rounded-xl px-4 text-xs font-bold border ${
            activeLevel === 'all'
              ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
              : 'border-line bg-card text-muted hover:text-fg'
          }`}
        >
          Todos os níveis
        </button>
        {CURRICULUM_LEVELS.map((lvl) => {
          const stats = getLevelStats(lvl, snapshot.completedLessons);
          return (
            <button
              key={lvl.id}
              type="button"
              role="tab"
              aria-selected={activeLevel === lvl.id}
              onClick={() => setActiveLevel(lvl.id)}
              className={`min-h-11 shrink-0 rounded-xl px-4 text-xs font-bold border ${
                activeLevel === lvl.id
                  ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                  : 'border-line bg-card text-muted hover:text-fg'
              }`}
            >
              Nível {lvl.number} · {lvl.shortTitle}{' '}
              <span className="opacity-75 font-normal">({stats.done}/{stats.total})</span>
            </button>
          );
        })}
      </div>

      {/* Níveis e módulos */}
      <div className="space-y-6">
        {visibleLevels.map((lvl) => {
          const stats = getLevelStats(lvl, snapshot.completedLessons);
          return (
            <section key={lvl.id} className="space-y-3" aria-labelledby={`lvl-${lvl.id}`}>
              <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="h-12 w-12 rounded-2xl bg-navy text-gold-light font-display text-2xl font-bold inline-flex items-center justify-center shrink-0">
                      {lvl.number}
                    </span>
                    <div className="min-w-0">
                      <h2 id={`lvl-${lvl.id}`} className="font-display text-2xl font-bold text-fg">
                        Nível {lvl.number} — {lvl.title}
                      </h2>
                      <p className="text-sm text-muted mt-0.5">{lvl.subtitle}</p>
                      <p className="font-greek text-lg text-burgundy dark:text-gold mt-1">
                        {lvl.greekMotto} <span className="font-sans text-xs text-muted">— {lvl.greekMottoGloss}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Pill tone={stats.pct === 100 ? 'success' : 'gold'}>
                      {stats.done}/{stats.total} lições · {stats.pct}%
                    </Pill>
                    {lvl.plannedLessonsTotal > stats.total && (
                      <span className="text-[11px] text-muted inline-flex items-center gap-1">
                        <Lock className="h-3 w-3" /> {lvl.plannedLessonsTotal} planeadas até v1.5
                      </span>
                    )}
                  </div>
                </div>
                <ProgressBar value={stats.pct} className="mt-3" />
                <p className="text-sm text-fg/85 mt-3 leading-relaxed">{lvl.description}</p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {lvl.modules.map((mod) => {
                  const isOpen = Boolean(openModules[mod.id]);
                  const doneInMod = mod.lessons.filter((l) => isLessonCompleted(snapshot.completedLessons, l)).length;
                  return (
                    <Card key={mod.id} className="overflow-hidden">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                        className="w-full min-h-16 px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-card-alt/20"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
                            Módulo {mod.number} · {doneInMod}/{mod.lessons.length} lições
                          </p>
                          <h3 className="font-display text-xl font-bold text-fg truncate">{mod.title}</h3>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {doneInMod === mod.lessons.length && <Pill tone="success">Completo</Pill>}
                          <ChevronDown className={`h-5 w-5 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="border-t border-line divide-y divide-line">
                          {mod.lessons.map((lesson) => {
                            const rec = getLessonRecord(snapshot.completedLessons, lesson);
                            const completed = isLessonCompleted(snapshot.completedLessons, lesson);
                            const url = buildLessonPath(
                              { levelId: lvl.id, moduleId: mod.id, lessonId: lesson.id },
                              completed ? 'quiz' : rec?.lastStep ?? 'exposicao',
                            );
                            return (
                              <Link
                                key={lesson.id}
                                to={url}
                                className="min-h-16 px-4 sm:px-5 py-3 flex items-center gap-3 hover:bg-card-alt/25 transition-colors"
                              >
                                <span
                                  className={`h-9 w-9 rounded-xl inline-flex items-center justify-center shrink-0 text-xs font-bold ${
                                    completed
                                      ? 'bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-200'
                                      : rec
                                        ? 'bg-gold/20 text-gold-deep dark:text-gold'
                                        : 'bg-black/5 text-muted dark:bg-white/10'
                                  }`}
                                >
                                  {completed ? <Check className="h-4 w-4" /> : lesson.code}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-fg leading-snug">{lesson.title}</p>
                                  <p className="text-[11px] text-muted truncate mt-0.5">{lesson.summary}</p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="hidden sm:inline text-[11px] text-muted">~{lesson.durationMin} min</span>
                                  {rec && (rec.bestQuizScore ?? rec.quizScore) > 0 && (
                                    <Pill tone={completed ? 'success' : 'gold'}>
                                      {rec.bestQuizScore ?? rec.quizScore}%
                                    </Pill>
                                  )}
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
