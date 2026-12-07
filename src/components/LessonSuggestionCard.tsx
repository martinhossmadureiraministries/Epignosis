import { useMemo } from 'react';
import { ArrowRight, BookOpenCheck, CheckCircle2, CornerDownRight, GraduationCap } from 'lucide-react';
import { Link } from 'react-router';
import type { GameMistake } from '../games/types';
import { useProgress } from '../hooks/useProgress';
import {
  getRecentRecommendations,
  recommendLessonsFromMistakes,
  type LessonRecommendation,
} from '../lib/lessonRemediation';
import { GreekRichText } from './GreekRichText';
import { Card, Pill } from './ui/primitives';

export function LessonSuggestionList({
  recommendations,
  title = 'Lições sugeridas pelos seus erros',
  subtitle = 'Cada erro na Arena aponta a regra exata a rever. Estudar a lição certa antes da próxima ronda consolida a base.',
  headingIcon: HeadingIcon = GraduationCap,
  className = '',
  fromGameId,
}: {
  recommendations: LessonRecommendation[];
  fromGameId?: string;
  title?: string;
  subtitle?: string;
  headingIcon?: typeof GraduationCap;
  className?: string;
}) {
  if (recommendations.length === 0) return null;

  return (
    <Card
      className={`border-burgundy/20 dark:border-gold/25 bg-gradient-to-br from-card via-card to-burgundy/[0.04] dark:to-gold/[0.04] p-4 sm:p-5 space-y-3.5 ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="h-10 w-10 shrink-0 rounded-xl bg-burgundy/10 text-burgundy dark:bg-gold/15 dark:text-gold inline-flex items-center justify-center">
          <HeadingIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-bold text-fg leading-tight">{title}</h2>
          <p className="text-xs text-muted mt-0.5 leading-relaxed">{subtitle}</p>
        </div>
        <span className="hidden sm:block shrink-0">
          <Pill tone="burgundy">Arena → Curso</Pill>
        </span>
      </div>

      <ul className="space-y-2.5">
        {recommendations.map((rec) => {
          const { lesson, level } = rec.location;
          return (
            <li
              key={lesson.code}
              className="rounded-xl border border-line bg-card/90 p-3.5 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Pill tone="gold">Lição {lesson.code}</Pill>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                    N{level.number} · {lesson.durationMin} min
                  </span>
                  {rec.completed ? (
                    <Pill tone="neutral">
                      Rever{rec.bestQuizScore !== undefined ? ` · recorde ${rec.bestQuizScore}%` : ''}
                    </Pill>
                  ) : (
                    <Pill tone="success">Por estudar</Pill>
                  )}
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-fg leading-snug">
                  <GreekRichText text={lesson.title} />
                </h3>
                <p className="text-xs text-muted leading-relaxed">{rec.reason}</p>
                {rec.samplePrompts[0] && (
                  <p
                    className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-card-alt/60 px-2.5 py-1 text-[11px] text-fg/80"
                    title={rec.samplePrompts.join('\n')}
                  >
                    <CornerDownRight className="h-3 w-3 shrink-0 text-burgundy dark:text-gold" />
                    <span className="truncate">
                      Errou em: <GreekRichText text={rec.samplePrompts[0]} />
                    </span>
                  </p>
                )}
              </div>
              <Link
                to={fromGameId ? `${rec.path}?fromGame=${encodeURIComponent(fromGameId)}` : rec.path}
                className={`min-h-11 shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold transition-colors ${
                  rec.completed
                    ? 'border border-burgundy/30 text-burgundy hover:bg-burgundy/5 dark:border-gold/40 dark:text-gold dark:hover:bg-gold/10'
                    : 'bg-burgundy text-parchment hover:bg-burgundy-hover dark:bg-gold dark:text-navy dark:hover:bg-gold-light shadow-sm'
                }`}
              >
                {rec.completed ? 'Rever lição' : 'Estudar lição'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** Mostrado no fim de uma partida com base nos erros DESSA partida. */
export function RunLessonSuggestions({
  gameId,
  mistakes,
  limit = 2,
}: {
  gameId: string;
  mistakes: GameMistake[];
  limit?: number;
}) {
  const { snapshot } = useProgress();
  const recommendations = useMemo(
    () => recommendLessonsFromMistakes([{ gameId, mistakes }], snapshot.completedLessons, limit),
    [gameId, mistakes, snapshot.completedLessons, limit],
  );

  if (mistakes.length === 0) {
    return (
      <div className="rounded-xl border border-success/30 bg-success/[0.07] px-4 py-3 text-left flex items-start gap-2.5">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-success mt-0.5" />
        <div>
          <p className="text-sm font-bold text-fg">Ronda limpa — nenhuma lacuna detetada!</p>
          <p className="text-xs text-muted mt-0.5">
            Acertou em todas as formas desta partida. Se quiser consolidar a teoria por trás deste jogo, veja as lições ligadas abaixo do título.
          </p>
        </div>
      </div>
    );
  }

  return (
    <LessonSuggestionList
      recommendations={recommendations}
      headingIcon={BookOpenCheck}
      title="Reforce o ponto onde errou"
      subtitle="Com base nos erros desta partida, recomendamos estudar antes da próxima tentativa:"
      fromGameId={gameId}
    />
  );
}

/** Diagnóstico transversal (últimas partidas com erros + Desafio Diário) para Arena / Curso. */
export function RecentLessonSuggestions({
  limit = 3,
  title = 'Plano de revisão · Da Arena para as Lições',
  subtitle = 'Gerado a partir dos seus erros recentes nos jogos e no Desafio Diário.',
  className = '',
}: {
  limit?: number;
  title?: string;
  subtitle?: string;
  className?: string;
}) {
  const { snapshot } = useProgress();
  const recommendations = useMemo(() => getRecentRecommendations(snapshot, limit), [snapshot, limit]);
  return (
    <LessonSuggestionList
      recommendations={recommendations}
      title={title}
      subtitle={subtitle}
      className={className}
    />
  );
}
