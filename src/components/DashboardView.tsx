import { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  BookOpenText,
  Brain,
  CalendarCheck,
  Flame,
  Gamepad2,
  GraduationCap,
  Sparkles,
  Volume2,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router';
import { RecentLessonSuggestions } from './LessonSuggestionCard';
import { useSettings } from '../contexts/SettingsContext';
import { ACADEMY_LESSONS } from '../data/academy';
import { ALL_LESSONS, ALL_MODULES, getContinueLocation, getLessonRecord, isLessonCompleted } from '../data/curriculum';
import { toLocalDateKey } from '../db/koineDb';
import { useProgress } from '../hooks/useProgress';
import { selectAcademyCurrentLesson } from '../lib/academy/curriculumProgress';
import { buildDailySeries, calculateModuleProficiencies, calculateStreak, evaluateBadges } from '../lib/dashboardMetrics';
import { isCardDue } from '../lib/sm2';
import { getWordOfTheDay } from '../lib/wordOfTheDay';
import { ttsAdapter } from '../native/tts';
import { APP_VERSION_LABEL, CURRENT_PHASE } from '../lib/appVersion';
import heroImg from '../assets/images/koine-manuscript-hero.webp';
import { Card, Pill, ProgressBar } from './ui/primitives';

const QUICK_LINKS = [
  { to: '/leitura', icon: BookOpenText, label: 'Leitura Contínua', desc: '1Jo → Mc · Reader <30×→<12×' },
  { to: '/vocabulario/sm2', icon: Brain, label: 'Revisão SM-2', desc: 'Cartões Strong devidos hoje' },
  { to: '/bancada', icon: Wrench, label: 'Bancada & Caderno', desc: 'Glossário EN→PT · Anti-Falácias' },
  { to: '/jogos', icon: Gamepad2, label: 'Arena de Jogos', desc: '19 treinos interativos offline' },
];

export default function DashboardView() {
  const { snapshot } = useProgress();
  const { settings } = useSettings();
  const todayKey = useMemo(() => toLocalDateKey(), []);

  const { entry: wotd } = useMemo(() => getWordOfTheDay(todayKey), [todayKey]);
  const continueInfo = useMemo(
    () => getContinueLocation(snapshot.completedLessons, snapshot.placementLevel),
    [snapshot.completedLessons, snapshot.placementLevel],
  );
  const lessonsDone = useMemo(
    () => ALL_LESSONS.filter((l) => isLessonCompleted(snapshot.completedLessons, l)).length,
    [snapshot.completedLessons],
  );
  const streak = useMemo(
    () => calculateStreak(snapshot.dailyActivity, new Date()),
    [snapshot.dailyActivity],
  );
  const dueCount = useMemo(
    () => Object.values(snapshot.srsCards).filter((c) => Boolean(c.lastReviewed) && isCardDue(c)).length,
    [snapshot.srsCards],
  );
  const newCardsCount = useMemo(
    () => snapshot.lexicon.filter((e) => !snapshot.srsCards[e.strongs]?.lastReviewed).length,
    [snapshot.lexicon, snapshot.srsCards],
  );
  const dailySeries = useMemo(() => buildDailySeries(snapshot.dailyActivity, 7), [snapshot.dailyActivity]);
  const maxDailyActions = Math.max(1, ...dailySeries.map((d) => d.totalActions));
  const proficiencies = useMemo(
    () => calculateModuleProficiencies(ALL_MODULES, snapshot.completedLessons, snapshot.lexicon, snapshot.srsCards),
    [snapshot.completedLessons, snapshot.lexicon, snapshot.srsCards],
  );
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
  const unlockedBadges = badges.filter((b) => b.unlocked).length;
  const dailySaved = snapshot.dailyChallenges[todayKey];
  const overallPct = ALL_LESSONS.length ? Math.round((lessonsDone / ALL_LESSONS.length) * 100) : 0;

  const continueRecord = getLessonRecord(snapshot.completedLessons, continueInfo.location.lesson);
  const academyCurrent = selectAcademyCurrentLesson(ACADEMY_LESSONS, snapshot.academyProgress);
  const modelAcademyLesson = academyCurrent.lesson;
  const academyRec = academyCurrent.record;
  const academyBlocksDone = academyRec?.completedBlocks.length ?? 0;
  const academyNextBlock = academyCurrent.nextBlock;

  return (
    <div className="space-y-6">
      {/* HERO — Códice & Scriptorium */}
      <section className="relative overflow-hidden rounded-3xl border border-navy-border bg-navy text-parchment shadow-lg">
        <img
          src={heroImg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-35 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06142E] via-[#06142E]/90 to-[#4A0D18]/55" />
        <div className="relative z-10 p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 items-center">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="gold" onDark>{CURRENT_PHASE.codename} · {APP_VERSION_LABEL}</Pill>
              {snapshot.placementLevel ? (
                <Link to="/licoes">
                  <Pill tone="neutral" onDark className="hover:border-gold/50 transition-colors">
                    Fase N{snapshot.placementLevel} · alterar →
                  </Pill>
                </Link>
              ) : (
                <Link to="/licoes">
                  <Pill tone="neutral" onDark className="hover:border-gold/50 transition-colors">
                    Já sabe grego? Saltar para N4/N5 →
                  </Pill>
                </Link>
              )}
            </div>
            <div>
              <p className="font-greek text-2xl sm:text-3xl text-gold-light">ἐπίγνωσις τῆς ἀληθείας</p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.08] mt-1 [text-wrap:balance]">
                Bem-vindo ao seu Scriptorium, {settings.displayName}.
              </h1>
              <p className="mt-2 text-sm sm:text-base text-on-dark-muted max-w-xl leading-relaxed">
                Leia o Novo Testamento no grego original: fonética, morfologia, sintaxe exegética e crítica textual — 100% offline.
              </p>
            </div>

            <Link
              to={modelAcademyLesson ? (academyRec?.completed ? `/academia/${modelAcademyLesson.id}` : `/academia/${modelAcademyLesson.id}/${academyNextBlock}`) : '/academia'}
              className="group block rounded-2xl border border-gold/45 bg-gradient-to-br from-[#3B0A14]/90 to-[#0D2142]/90 backdrop-blur-sm p-4 max-w-xl hover:border-gold transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-light">
                  Academia · {modelAcademyLesson?.code ?? 'GR101 · 1.1'} · {academyCurrent.completedCount}/{academyCurrent.totalCount} na trilha
                </span>
                <Pill tone="gold" onDark>{academyRec?.completed ? `${academyRec.bestOverallPct}% ✓` : `${academyBlocksDone}/8 blocos`}</Pill>
              </div>
              <p className="font-display text-lg font-bold text-parchment mt-1.5 leading-snug">{modelAcademyLesson?.title ?? 'Academia de Grego Koiné'}</p>
              <p className="text-xs text-parchment/75 mt-1">
                {modelAcademyLesson
                  ? `${modelAcademyLesson.blocks.lexico.items.length} lemas reais · ${modelAcademyLesson.anchorLabel ?? modelAcademyLesson.unitTitle} · ≥80% global + competências`
                  : 'Voz alta, análise decomposta e leitura guiada no NT.'}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-gold-light group-hover:underline">
                {academyRec
                  ? academyRec.completed
                    ? `Rever ${modelAcademyLesson?.code ?? 'lição'}`
                    : 'Continuar na Academia'
                  : `Começar ${modelAcademyLesson?.code ?? 'na Academia'}`} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-sm p-4 max-w-xl opacity-95">
              <div className="flex items-center justify-between gap-2 text-xs text-on-dark-muted">
                <span className="font-semibold text-parchment/85">
                  Revisão Rápida · Nível {continueInfo.location.level.number} · Lição {continueInfo.location.lesson.code}
                </span>
                <span>{lessonsDone}/{ALL_LESSONS.length} lições</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-parchment mt-1">
                {continueInfo.location.lesson.title}
              </h2>
              <ProgressBar value={overallPct} className="mt-2.5" label="Progresso global do curso" />
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Link
                  to={continueInfo.path}
                  className="tap-target inline-flex items-center gap-2 rounded-xl bg-gold px-5 text-sm font-bold text-navy hover:bg-gold-light transition-colors shadow"
                >
                  {continueRecord?.completed ? 'Rever lição' : lessonsDone === 0 ? `Começar em N${continueInfo.location.level.number}` : 'Continuar lição'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/nivelamento"
                  className="tap-target inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 text-xs font-semibold text-parchment hover:bg-white/10"
                >
                  <GraduationCap className="h-4 w-4" />
                  {snapshot.placementLevel ? 'Nivelamento (10 Qs)' : 'Teste de nivelamento (10 Qs)'}
                </Link>
              </div>
            </div>
          </div>

          {/* Academia + Cartões diários */}
          <div className="grid grid-cols-1 gap-3">
            <Link
              to="/jogos/palavra-do-dia"
              className="group rounded-2xl border border-gold/35 bg-[#2B0710]/75 backdrop-blur-sm p-4 hover:border-gold transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-light">
                  Palavra do Dia · {wotd.strongs}
                </span>
                <button
                  type="button"
                  aria-label={`Ouvir ${wotd.lemma}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void ttsAdapter.speak({ text: wotd.lemma, lang: 'el-GR', fallbackSystem: settings.pronunciation });
                  }}
                  className="h-9 w-9 rounded-lg border border-gold/30 text-gold-light inline-flex items-center justify-center hover:bg-white/10"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-1 flex items-baseline gap-3 flex-wrap">
                <span className="font-greek text-4xl font-bold text-parchment">{wotd.lemma}</span>
                <span className="font-display italic text-lg text-gold-light">{wotd.transliteration}</span>
              </div>
              <p className="text-sm text-parchment/85 mt-1 line-clamp-1">{wotd.glossPt}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-gold-light group-hover:underline">
                Ver nota exegética <ArrowRight className="h-3 w-3" />
              </span>
            </Link>

            <Link
              to="/jogos/diario"
              className="group rounded-2xl border border-white/15 bg-[#0D2142]/85 backdrop-blur-sm p-4 hover:border-gold/60 transition-colors"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="h-11 w-11 rounded-xl bg-gold/15 text-gold-light inline-flex items-center justify-center shrink-0">
                    <CalendarCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-on-dark-muted">
                      Desafio Diário · 7 perguntas
                    </p>
                    <p className="font-display text-xl font-bold text-parchment">
                      {dailySaved ? `${dailySaved.score}/${dailySaved.totalItems} hoje (+${dailySaved.xpAwarded} XP)` : 'Ainda por jogar hoje'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-gold-light group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* KPIs reais do IndexedDB */}
      <section aria-label="Resumo de progresso" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: Sparkles, label: 'XP Total', value: snapshot.xpTotal.toLocaleString('pt-PT'), sub: 'Economia anti-farm ativa' },
          { icon: Flame, label: 'Sequência', value: `${streak} ${streak === 1 ? 'dia' : 'dias'}`, sub: `Recorde: ${Math.max(streak, snapshot.longestStreak)} dias` },
          { icon: Brain, label: 'SM-2 devidos', value: String(dueCount), sub: `${newCardsCount} novos por estrear no léxico` },
          { icon: BookOpen, label: 'Lições', value: `${lessonsDone}/${ALL_LESSONS.length}`, sub: `${ALL_MODULES.length} módulos · 5 níveis` },
        ].map((kpi) => (
          <Card key={kpi.label} className="p-3.5 sm:p-4 bg-gradient-to-br from-card to-card-alt/20">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted">{kpi.label}</span>
              <kpi.icon className="h-4 w-4 text-burgundy dark:text-gold" />
            </div>
            <p className="font-display text-3xl font-bold text-fg mt-1 tabular-nums">{kpi.value}</p>
            <p className="text-[11px] text-muted mt-0.5">{kpi.sub}</p>
          </Card>
        ))}
      </section>

      {/* Atalhos rápidos */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {QUICK_LINKS.map((q) => (
          <Link
            key={q.to}
            to={q.to}
            className="group rounded-2xl border border-line bg-card p-4 shadow-card hover:border-burgundy/50 hover:shadow-pop dark:hover:border-gold/60 transition-[border-color,box-shadow]"
          >
            <span className="h-10 w-10 rounded-xl bg-burgundy-soft text-burgundy dark:bg-gold/15 dark:text-gold inline-flex items-center justify-center">
              <q.icon className="h-5 w-5" />
            </span>
            <h3 className="font-display text-lg font-bold text-fg mt-2.5 flex items-center justify-between gap-1">
              {q.label}
              <ArrowRight className="h-4 w-4 text-muted group-hover:translate-x-0.5 transition-transform" />
            </h3>
            <p className="text-xs text-muted mt-0.5">{q.desc}</p>
          </Link>
        ))}
      </section>

      <RecentLessonSuggestions
        limit={1}
        title="Sugerido pelos seus erros nos jogos"
        subtitle="A prioridade de estudo detetada pela Arena antes da próxima partida."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Atividade dos últimos 7 dias */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-fg">Ritmo do Escriba</h2>
              <p className="text-xs text-muted">Ações de estudo nos últimos 7 dias (revisões, lições, traduções e jogos)</p>
            </div>
            <Pill tone="gold">{dailySeries.reduce((a, d) => a + d.totalActions, 0)} ações</Pill>
          </div>
          <div className="grid grid-cols-7 gap-2 h-40 items-end pt-2">
            {dailySeries.map((d) => {
              const h = d.totalActions === 0 ? 6 : Math.max(14, Math.round((d.totalActions / maxDailyActions) * 100));
              return (
                <div key={d.dateKey} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="font-mono text-[11px] text-fg font-semibold">{d.totalActions || ''}</span>
                  <div
                    title={`${d.dateKey}: ${d.reviewsCount} revisões, ${d.lessonsCompleted} lições, ${d.translationsSaved} traduções, ${d.gamesPlayed} jogos`}
                    style={{ height: `${h}%` }}
                    className={`w-full max-w-9 rounded-t-lg transition-all ${
                      d.totalActions > 0
                        ? 'bg-gradient-to-t from-burgundy to-gold dark:from-[#7A5312] dark:to-gold-light'
                        : 'bg-black/10 dark:bg-white/10'
                    }`}
                  />
                  <span className="text-[10px] font-semibold text-muted">{d.shortLabel}</span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Proficiência por módulo */}
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-fg">Proficiência por Módulo</h2>
              <p className="text-xs text-muted">Combina conclusão (75%), média no quiz (15%) e léxico SM-2 (10%)</p>
            </div>
            <Link to="/licoes" className="text-xs font-bold text-burgundy dark:text-gold hover:underline min-h-9 inline-flex items-center">
              Ver curso →
            </Link>
          </div>
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {proficiencies.map((p) => (
              <div key={p.moduleId} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-fg truncate">
                    M{p.number} · {p.title}
                  </span>
                  <span className="text-muted shrink-0">
                    {p.levelLabel} · <strong className="text-fg">{p.proficiencyPct}%</strong>
                  </span>
                </div>
                <ProgressBar value={p.proficiencyPct} className="h-1.5" tone="burgundy" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Medalhas */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-fg inline-flex items-center gap-2">
              <Award className="h-5 w-5 text-burgundy dark:text-gold" /> Medalhas do Scriptorium
            </h2>
            <p className="text-xs text-muted">Conquistas calculadas a partir do seu progresso real local</p>
          </div>
          <Pill tone="gold">
            {unlockedBadges}/{badges.length}
          </Pill>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-xl border p-3.5 ${
                b.unlocked
                  ? 'border-gold/50 bg-gold/10'
                  : 'border-line bg-card-alt/20 opacity-80'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">{b.category}</span>
                {b.unlocked ? <Pill tone="success">Desbloqueada</Pill> : (
                  <span className="font-mono text-[10px] text-muted">
                    {b.progressCurrent}/{b.progressTarget}
                  </span>
                )}
              </div>
              <h3 className="font-display text-lg font-bold text-fg mt-1">{b.title}</h3>
              <p className="text-xs text-muted mt-0.5 leading-snug">{b.description}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
