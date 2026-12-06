import type { CourseModule } from '../data/courseData';
import type { LexiconEntry } from '../data/lexiconData';
import {
  lookupSrsCard,
  type BlindTranslationRecord,
  type DailyActivityRecord,
  type GameStatRecord,
  type LessonProgressRecord,
} from '../db/koineDb';
import type { SrsCardState } from './sm2';

export interface DailyProgressPoint {
  dateKey: string;
  shortLabel: string;
  reviewsCount: number;
  lessonsCompleted: number;
  translationsSaved: number;
  gamesPlayed: number;
  totalActions: number;
}

export interface ModuleProficiency {
  moduleId: string;
  number: number;
  title: string;
  lessonsDone: number;
  lessonsTotal: number;
  avgQuizScore: number;
  proficiencyPct: number;
  levelLabel: 'Iniciante' | 'Aprendiz' | 'Intermediário' | 'Proficiente' | 'Exegeta';
}

export interface BadgeStatus {
  id: string;
  title: string;
  description: string;
  category: 'Curso' | 'Vocabulário Strong' | 'Exegese' | 'Jogos' | 'Constância';
  unlocked: boolean;
  progressCurrent: number;
  progressTarget: number;
}

function formatDateKeyLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildDailySeries(
  activityByDate: Record<string, DailyActivityRecord>,
  days = 14,
  referenceDate = new Date()
): DailyProgressPoint[] {
  const result: DailyProgressPoint[] = [];
  const base = new Date(referenceDate);
  base.setHours(12, 0, 0, 0);

  for (let offset = days - 1; offset >= 0; offset--) {
    const d = new Date(base);
    d.setDate(base.getDate() - offset);
    const dateKey = formatDateKeyLocal(d);
    const rec = activityByDate[dateKey];
    const reviewsCount = rec?.reviewsCount ?? 0;
    const lessonsCompleted = rec?.lessonsCompleted ?? 0;
    const translationsSaved = rec?.translationsSaved ?? 0;
    const gamesPlayed = rec?.gamesPlayed ?? 0;
    const totalActions = reviewsCount + lessonsCompleted * 3 + translationsSaved * 2 + gamesPlayed;
    const dayStr = String(d.getDate()).padStart(2, '0');
    const monthStr = String(d.getMonth() + 1).padStart(2, '0');

    result.push({
      dateKey,
      shortLabel: `${dayStr}/${monthStr}`,
      reviewsCount,
      lessonsCompleted,
      translationsSaved,
      gamesPlayed,
      totalActions,
    });
  }

  return result;
}

export function calculateStreak(
  activityByDate: Record<string, DailyActivityRecord>,
  referenceDate = new Date()
): number {
  const base = new Date(referenceDate);
  base.setHours(12, 0, 0, 0);

  const hasActivity = (dateKey: string) => {
    const r = activityByDate[dateKey];
    if (!r) return false;
    return r.reviewsCount + r.lessonsCompleted + r.translationsSaved + r.gamesPlayed > 0;
  };

  let streak = 0;
  let offset = 0;
  // Allow streak to continue if user hasn't studied today yet but studied yesterday
  const todayKey = formatDateKeyLocal(base);
  if (!hasActivity(todayKey)) {
    offset = 1;
  }

  for (; offset < 365; offset++) {
    const d = new Date(base);
    d.setDate(base.getDate() - offset);
    if (hasActivity(formatDateKeyLocal(d))) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function getProficiencyLabel(pct: number): ModuleProficiency['levelLabel'] {
  if (pct >= 95) return 'Exegeta';
  if (pct >= 80) return 'Proficiente';
  if (pct >= 50) return 'Intermediário';
  if (pct >= 20) return 'Aprendiz';
  return 'Iniciante';
}

export function calculateModuleProficiencies(
  modules: CourseModule[],
  completedLessons: Record<string, LessonProgressRecord>,
  lexicon: LexiconEntry[],
  srsCards: Record<string, SrsCardState>
): ModuleProficiency[] {
  const reviewedStrongCount = lexicon.filter((e) => {
    const card = lookupSrsCard(srsCards, e);
    return Boolean(card && (card.repetitions >= 1 || card.lastReviewed));
  }).length;
  const vocabRatio = lexicon.length > 0 ? Math.min(1, reviewedStrongCount / Math.min(20, lexicon.length)) : 0;

  return modules.map((mod) => {
    const lessonsTotal = mod.lessons.length;
    const completedInMod = mod.lessons
      .map((l) => completedLessons[l.id])
      .filter((r): r is LessonProgressRecord => Boolean(r && r.completed));
    const lessonsDone = completedInMod.length;

    const avgQuizScore =
      lessonsDone > 0
        ? Math.round(completedInMod.reduce((acc, r) => acc + r.quizScore, 0) / lessonsDone)
        : 0;

    const lessonRatio = lessonsTotal > 0 ? lessonsDone / lessonsTotal : 0;
    const quizFactor = avgQuizScore / 100;
    const rawPct =
      lessonsDone === 0 && reviewedStrongCount === 0
        ? 0
        : Math.round(lessonRatio * 75 + quizFactor * 15 + vocabRatio * 10);
    const proficiencyPct = Math.max(0, Math.min(100, rawPct));

    return {
      moduleId: mod.id,
      number: mod.number,
      title: mod.title,
      lessonsDone,
      lessonsTotal,
      avgQuizScore,
      proficiencyPct,
      levelLabel: getProficiencyLabel(proficiencyPct),
    };
  });
}

export function evaluateBadges(params: {
  modules: CourseModule[];
  completedLessons: Record<string, LessonProgressRecord>;
  lexicon: LexiconEntry[];
  srsCards: Record<string, SrsCardState>;
  blindTranslations: Record<string, BlindTranslationRecord>;
  gameStats: Record<string, GameStatRecord>;
  dailyActivity: Record<string, DailyActivityRecord>;
}): BadgeStatus[] {
  const {
    modules,
    completedLessons,
    lexicon,
    srsCards,
    blindTranslations,
    gameStats,
    dailyActivity,
  } = params;

  const totalLessonsDone = Object.values(completedLessons).filter((l) => l.completed).length;
  const fullModulesDone = modules.filter(
    (m) => m.lessons.length > 0 && m.lessons.every((l) => completedLessons[l.id]?.completed)
  ).length;

  const reviewedStrongs = Object.values(srsCards).filter(
    (c) => c.repetitions >= 1 || Boolean(c.lastReviewed)
  ).length;
  const masteredStrongs = Object.values(srsCards).filter(
    (c) => c.repetitions >= 2 && c.interval >= 6
  ).length;

  const hapaxReviewed = lexicon.filter((entry) => {
    if (entry.freqNT !== 1) return false;
    const card = lookupSrsCard(srsCards, entry);
    return Boolean(card && (card.repetitions >= 1 || card.lastReviewed));
  }).length;

  const blindCount = Object.keys(blindTranslations).length;
  const topGameScore = Object.values(gameStats).reduce(
    (max, g) => Math.max(max, g.bestScore),
    0
  );
  const activeDays = Object.values(dailyActivity).filter(
    (d) => d.reviewsCount + d.lessonsCompleted + d.translationsSaved + d.gamesPlayed > 0
  ).length;

  return [
    {
      id: 'first_lesson',
      title: 'Primeiro Logos',
      description: 'Conclua sua primeira lição no curso progressivo de Grego Koiné.',
      category: 'Curso',
      unlocked: totalLessonsDone >= 1,
      progressCurrent: Math.min(1, totalLessonsDone),
      progressTarget: 1,
    },
    {
      id: 'module_master',
      title: 'Coluna do Seminário',
      description: 'Complete todas as lições de pelo menos um módulo inteiro do curso.',
      category: 'Curso',
      unlocked: fullModulesDone >= 1,
      progressCurrent: Math.min(1, fullModulesDone),
      progressTarget: 1,
    },
    {
      id: 'strongs_10',
      title: 'Guardião do Léxico',
      description: 'Revise 10 vocábulos do dicionário Strong no módulo de repetição espaçada SM-2.',
      category: 'Vocabulário Strong',
      unlocked: reviewedStrongs >= 10,
      progressCurrent: Math.min(10, reviewedStrongs),
      progressTarget: 10,
    },
    {
      id: 'strongs_master',
      title: 'Léxico Vivo',
      description: 'Alcance intervalo de 6+ dias (repetição ≥ 2) em 15 palavras do dicionário Strong.',
      category: 'Vocabulário Strong',
      unlocked: masteredStrongs >= 15,
      progressCurrent: Math.min(15, masteredStrongs),
      progressTarget: 15,
    },
    {
      id: 'hapax_hunter',
      title: 'Caçador de Hapax',
      description: 'Estude ao menos 1 hapax legomenon (palavra única no NT) no caderno SM-2.',
      category: 'Vocabulário Strong',
      unlocked: hapaxReviewed >= 1,
      progressCurrent: Math.min(1, hapaxReviewed),
      progressTarget: 1,
    },
    {
      id: 'blind_translator',
      title: 'Escriba da Koiné',
      description: 'Registre 3 traduções próprias no modo Tradução às Cegas.',
      category: 'Exegese',
      unlocked: blindCount >= 3,
      progressCurrent: Math.min(3, blindCount),
      progressTarget: 3,
    },
    {
      id: 'games_champion',
      title: 'Atleta da Morfologia',
      description: 'Atinja 100 pontos ou mais em qualquer jogo educativo de fixação.',
      category: 'Jogos',
      unlocked: topGameScore >= 100,
      progressCurrent: Math.min(100, topGameScore),
      progressTarget: 100,
    },
    {
      id: 'daily_consistency',
      title: 'Constância Exegética',
      description: 'Acumule atividade de estudo em pelo menos 3 dias registrados.',
      category: 'Constância',
      unlocked: activeDays >= 3,
      progressCurrent: Math.min(3, activeDays),
      progressTarget: 3,
    },
  ];
}
