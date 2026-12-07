import { useMemo, useState } from 'react';
import { Check, ChevronDown, Compass, Lock, Play, Sparkles } from 'lucide-react';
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
import { APP_VERSION_LABEL } from '../lib/appVersion';

const STEP_PT: Record<string, string> = { exposicao: 'Exposição', laboratorio: 'Laboratório', leitura: 'Leitura', quiz: 'Quiz' };
import { GreekRichText } from './GreekRichText';
import { RecentLessonSuggestions } from './LessonSuggestionCard';
import { PhaseJumpCard } from './PhaseJumpCard';
import { Card, PageHeader, Pill, ProgressBar, ProgressRing, PrimaryButton } from './ui/primitives';

export default function CourseView() {
  const { snapshot } = useProgress();
  const initialLevelId: CurriculumLevelId = snapshot.placementLevel
    ? (`n${snapshot.placementLevel}` as CurriculumLevelId)
    : 'n1';
  const [activeLevel, setActiveLevel] = useState<CurriculumLevelId | 'all'>(initialLevelId);
  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const lvl of CURRICULUM_LEVELS) {
      for (const m of lvl.modules) {
        initial[m.id] = lvl.id === initialLevelId;
      }
    }
    return initial;
  });

  const continueInfo = useMemo(
    () => getContinueLocation(snapshot.completedLessons, snapshot.placementLevel),
    [snapshot.completedLessons, snapshot.placementLevel],
  );
  const doneTotal = useMemo(
    () => ALL_LESSONS.filter((l) => isLessonCompleted(snapshot.completedLessons, l)).length,
    [snapshot.completedLessons],
  );
  const overallPct = ALL_LESSONS.length ? Math.round((doneTotal / ALL_LESSONS.length) * 100) : 0;

  const visibleLevels = CURRICULUM_LEVELS.filter((l) => activeLevel === 'all' || l.id === activeLevel);

  const jumpToLevel = (levelNumber: 1 | 2 | 3 | 4 | 5) => {
    const id = `n${levelNumber}` as CurriculumLevelId;
    setActiveLevel(id);
    const lvl = CURRICULUM_LEVELS.find((l) => l.id === id);
    if (lvl) {
      setOpenModules((prev) => ({
        ...prev,
        ...Object.fromEntries(lvl.modules.map((m) => [m.id, true])),
      }));
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        compact
        eyebrow={`Currículo Progressivo · ${APP_VERSION_LABEL}`}
        title="Da Letra ao Códice"
        subtitle={`5 níveis · ${ALL_LESSONS.length} lições em 4 passos (Exposição → Laboratório → Leitura → Quiz). Aprovação com ≥70%.`}
        right={
          <Link to="/nivelamento" className="w-full sm:w-auto">
            <PrimaryButton className="w-full sm:w-auto">
              <Compass className="h-4 w-4" />
              {snapshot.placementLevel ? `Fase N${snapshot.placementLevel} · Nivelamento` : 'Teste de Nivelamento'}
            </PrimaryButton>
          </Link>
        }
      />

      {/* Banner continuar — respeita a fase escolhida */}
      <Card className="relative overflow-hidden border-none bg-gradient-to-br from-[#4A0D18] via-[#3B0A13] to-[#21060C] text-parchment shadow-pop">
        <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-gold/10 blur-2xl pointer-events-none" aria-hidden="true" />
        <div className="relative p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.15em] text-gold-light">
              Próximo passo · Nível {continueInfo.location.level.number}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold mt-1 leading-tight">
              <GreekRichText text={continueInfo.location.lesson.title} />
            </h2>
            <p className="text-xs text-parchment/75 mt-1 truncate">
              {continueInfo.location.module.title} · Passo: {STEP_PT[continueInfo.step] ?? continueInfo.step}
            </p>
            <Link
              to={continueInfo.path}
              className="mt-3.5 min-h-11 inline-flex items-center gap-2 rounded-xl bg-gold px-5 text-sm font-bold text-navy hover:bg-gold-light transition-colors shadow"
            >
              <Play className="h-4 w-4" />
              {doneTotal === 0 ? 'Iniciar nesta fase' : 'Continuar lição'}
            </Link>
          </div>
          <div className="hidden sm:flex flex-col items-center shrink-0 pr-1">
            <ProgressRing value={overallPct} size={76} stroke={6} tone="onDark" label={`${overallPct}% do currículo`}>
              <span className="font-display text-xl font-bold text-parchment tabular-nums">{overallPct}%</span>
            </ProgressRing>
            <span className="text-[10px] text-on-dark-muted mt-1.5 font-semibold">
              {doneTotal}/{ALL_LESSONS.length} lições
            </span>
          </div>
        </div>
      </Card>

      <PhaseJumpCard onSelectLevel={jumpToLevel} />

      <RecentLessonSuggestions
        limit={2}
        title="Recomendado pelos seus erros na Arena"
        subtitle="Os jogos detetaram estas lacunas. Concluir ou rever estas lições melhora logo a sua pontuação."
      />

      {/* Filtro por nível */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1" role="tablist" aria-label="Filtrar por nível">
        <button
          type="button"
          role="tab"
          aria-selected={activeLevel === 'all'}
          onClick={() => setActiveLevel('all')}
          className={`min-h-10 shrink-0 rounded-xl px-3.5 text-xs font-bold border transition-colors ${
            activeLevel === 'all'
              ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
              : 'border-line bg-card text-muted hover:text-fg'
          }`}
        >
          Todos
        </button>
        {CURRICULUM_LEVELS.map((lvl) => {
          const stats = getLevelStats(lvl, snapshot.completedLessons);
          const isCurrentPhase = snapshot.placementLevel === lvl.number;
          return (
            <button
              key={lvl.id}
              type="button"
              role="tab"
              aria-selected={activeLevel === lvl.id}
              onClick={() => setActiveLevel(lvl.id)}
              className={`min-h-10 shrink-0 rounded-xl px-3.5 text-xs font-bold border transition-colors ${
                activeLevel === lvl.id
                  ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                  : 'border-line bg-card text-muted hover:text-fg'
              }`}
            >
              N{lvl.number} · {lvl.shortTitle}{' '}
              <span className="opacity-75 font-normal tabular-nums">({stats.done}/{stats.total})</span>
              {isCurrentPhase && <span className="ml-1 text-[9px] uppercase tracking-wider">• fase</span>}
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
              <Card className="p-4 sm:p-5 bg-gradient-to-br from-card to-card-alt/25">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span className="h-12 w-12 rounded-2xl bg-navy text-gold-light font-display text-2xl font-bold inline-flex items-center justify-center shrink-0 ring-1 ring-gold/40">
                      {lvl.number}
                    </span>
                    <div className="min-w-0">
                      <h2 id={`lvl-${lvl.id}`} className="font-display text-2xl font-bold text-fg leading-tight">
                        Nível {lvl.number} — {lvl.title}
                      </h2>
                      <p className="text-xs text-muted mt-0.5">{lvl.subtitle}</p>
                      <p lang="grc" className="font-greek text-lg text-burgundy dark:text-gold mt-1.5">
                        {lvl.greekMotto}{' '}
                        <span className="font-sans text-xs text-muted">— {lvl.greekMottoGloss}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Pill tone={stats.pct === 100 ? 'success' : 'gold'}>
                      {stats.done}/{stats.total} lições · {stats.pct}%
                    </Pill>
                    {lvl.plannedLessonsTotal > stats.total && (
                      <span className="text-[10px] text-muted inline-flex items-center gap-1">
                        <Lock className="h-3 w-3" /> {lvl.plannedLessonsTotal} planeadas até v1.5
                      </span>
                    )}
                  </div>
                </div>
                <ProgressBar value={stats.pct} className="mt-3" label={`Progresso no Nível ${lvl.number}`} />
                <p className="text-sm text-fg/85 mt-3 leading-relaxed">
                  <GreekRichText text={lvl.description} />
                </p>
              </Card>

              <div className="grid grid-cols-1 gap-2.5">
                {lvl.modules.map((mod) => {
                  const isOpen = Boolean(openModules[mod.id]);
                  const doneInMod = mod.lessons.filter((l) => isLessonCompleted(snapshot.completedLessons, l)).length;
                  return (
                    <Card key={mod.id} className="overflow-hidden">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                        className="w-full min-h-16 px-4 sm:px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-card-alt/25 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ProgressRing
                            value={doneInMod}
                            max={mod.lessons.length}
                            size={38}
                            stroke={3.5}
                            tone={doneInMod === mod.lessons.length ? 'success' : 'burgundy'}
                            className="hidden sm:inline-flex"
                            label={`${doneInMod} de ${mod.lessons.length} lições`}
                          >
                            <span className="text-[10px] font-bold text-fg tabular-nums">{mod.number}</span>
                          </ProgressRing>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
                              Módulo {mod.number} · {doneInMod}/{mod.lessons.length} lições
                            </p>
                            <h3 className="font-display text-lg sm:text-xl font-bold text-fg leading-snug">{mod.title}</h3>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {doneInMod === mod.lessons.length && <Pill tone="success">Completo</Pill>}
                          <ChevronDown className={`h-5 w-5 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="border-t border-line divide-y divide-line/80">
                          {mod.lessons.map((lesson) => {
                            const rec = getLessonRecord(snapshot.completedLessons, lesson);
                            const completed = isLessonCompleted(snapshot.completedLessons, lesson);
                            const isNew = lesson.release === '1.2' || lesson.release === '1.3';
                            const url = buildLessonPath(
                              { levelId: lvl.id, moduleId: mod.id, lessonId: lesson.id },
                              completed ? 'quiz' : rec?.lastStep ?? 'exposicao',
                            );
                            return (
                              <Link
                                key={lesson.id}
                                to={url}
                                className="min-h-16 px-4 sm:px-5 py-3 flex items-center gap-3 hover:bg-card-alt/30 transition-colors"
                              >
                                <span
                                  className={`h-9 w-9 rounded-xl inline-flex items-center justify-center shrink-0 text-xs font-bold ${
                                    completed
                                      ? 'bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-200'
                                      : rec
                                        ? 'bg-gold/20 text-gold-deep dark:text-gold'
                                        : 'bg-black/[0.05] text-muted dark:bg-white/10'
                                  }`}
                                >
                                  {completed ? <Check className="h-4 w-4" /> : lesson.code}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <p className="text-sm font-semibold text-fg leading-snug">{lesson.title}</p>
                                    {isNew && (
                                      <Pill tone="burgundy" className="text-[9px] px-1.5 py-0">
                                        <Sparkles className="h-2.5 w-2.5" /> Novo {lesson.release === '1.3' ? '1.3' : '1.2'}
                                      </Pill>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-muted line-clamp-1 mt-0.5">{lesson.summary}</p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="hidden sm:inline text-[11px] text-muted tabular-nums">~{lesson.durationMin} min</span>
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
