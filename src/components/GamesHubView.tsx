import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Clock,
  Columns3,
  Droplet,
  Ear,
  FileText,
  Grid3X3,
  Keyboard,
  Layers,
  Lock,
  Puzzle,
  Search,
  Sparkles,
  Stethoscope,
  Trophy,
  Type,
  Waves,
} from 'lucide-react';
import { Link } from 'react-router';
import { toLocalDateKey } from '../db/koineDb';
import { GAME_REGISTRY, UPCOMING_GAMES } from '../games/registry';
import { useProgress } from '../hooks/useProgress';
import { APP_VERSION_LABEL } from '../lib/appVersion';
import { getGameRelatedLessons, lessonPathFor } from '../lib/lessonRemediation';
import { RecentLessonSuggestions } from './LessonSuggestionCard';
import { Card, PageHeader, Pill } from './ui/primitives';

const GAME_ICONS: Record<string, typeof Droplet> = {
  tinta: Droplet,
  leituras: BookOpen,
  word_search: Grid3X3,
  word_order: Layers,
  memory: Layers,
  blitz: Keyboard,
  roots: Sparkles,
  diario: CalendarCheck,
  'palavra-do-dia': Sparkles,
  a1: Type,
  a3: Waves,
  a4: AlertTriangle,
  c1: Puzzle,
  b2: Search,
  d1: FileText,
  a2: Ear,
  b1: Stethoscope,
  b3: Columns3,
};

const CATEGORIES = ['Todos', 'Novos 1.4', 'Diário', 'Alfabeto & Fonética', 'Morfologia', 'Vocabulário & Semântica', 'Sintaxe & Exegese'] as const;

const ACCENT_HEADER: Record<string, string> = {
  burgundy: 'from-burgundy to-[#2B0710]',
  navy: 'from-navy to-[#132B52]',
  gold: 'from-[#7A5312] to-[#4A0D18]',
  success: 'from-[#2E5B3E] to-[#183423]',
};

export default function GamesHubView() {
  const { snapshot } = useProgress();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Todos');
  const [query, setQuery] = useState('');
  const [showUpcoming, setShowUpcoming] = useState(false);
  const todayKey = useMemo(() => toLocalDateKey(), []);
  const dailyDone = Boolean(snapshot.dailyChallenges[todayKey]);

  const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt');
  const needle = normalize(query.trim());
  const playable = GAME_REGISTRY.filter(g => {
    const inCategory = category === 'Todos' || (category === 'Novos 1.4' ? g.release === '1.4' : g.category === category);
    return inCategory && (!needle || normalize(`${g.title} ${g.description} ${g.category}`).includes(needle));
  });
  const daily = playable.filter(g => g.category === 'Diário');
  const practice = playable.filter(g => g.category !== 'Diário');
  const playsTotal = Object.values(snapshot.gameStats).reduce((acc, g) => acc + g.plays, 0);

  const upcomingByRelease = useMemo(() => {
    const map = new Map<string, typeof UPCOMING_GAMES>();
    for (const g of UPCOMING_GAMES) {
      map.set(g.release, [...(map.get(g.release) ?? []), g]);
    }
    return [...map.entries()];
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Arena de Jogos · SBLGNT & Strong"
        title="Treino Grego sem Decoreba Cega"
        subtitle={`${GAME_REGISTRY.length} jogos jogáveis na ${APP_VERSION_LABEL} · Encontre jogos por tema. Alguns erros podem ajustar cartões existentes e sugerir lições; a prática de leitura não altera progresso.`}
        right={<Pill tone="gold">{playsTotal} {playsTotal === 1 ? 'partida registada' : 'partidas registadas'}</Pill>}
      />

      {/* Economia de XP */}
      <div className="rounded-2xl border border-gold/35 bg-gold/10 px-4 py-3 text-xs text-fg/90 flex flex-wrap items-center gap-x-5 gap-y-1.5">
        <span>
          <strong>XP em jogos:</strong> ⌊pontos ÷ 4⌋ (partidas ≥ 4s)
        </span>
        <span>Máx. <strong>120 XP/jogo/dia</strong> e <strong>300 XP/dia</strong> em todos os jogos</span>
        <span>Desafio Diário: <strong>até 75 XP</strong> 1× por dia</span>
      </div>

      <RecentLessonSuggestions limit={3} />

      <div className="space-y-1"><label htmlFor="game-search" className="block text-sm font-bold">Procurar jogos</label><input id="game-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Nome, tema ou descrição" className="w-full min-h-11 rounded-xl border border-line bg-card px-3 text-fg" /><p role="status" className="text-xs text-muted">{playable.length} {playable.length === 1 ? 'jogo encontrado' : 'jogos encontrados'}</p></div>
      {/* Filtros */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={`min-h-11 shrink-0 rounded-xl px-4 text-xs font-bold border ${
              category === c
                ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                : 'border-line bg-card text-muted hover:text-fg'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {daily.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-label="Ritual diário">
          {daily.map((g) => {
            const Icon = GAME_ICONS[g.id] ?? Sparkles;
            return (
              <Link
                key={g.id}
                to={`/jogos/${g.id}`}
                className="group relative overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-br from-navy to-[#2B0710] text-parchment p-5 shadow-md hover:border-gold transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="h-12 w-12 rounded-2xl bg-gold/20 text-gold-light inline-flex items-center justify-center">
                    <Icon className="h-6 w-6" />
                  </span>
                  {g.id === 'diario' && (
                    <Pill onDark tone={dailyDone ? 'success' : 'gold'}>{dailyDone ? 'Concluído hoje' : 'Novo hoje'}</Pill>
                  )}
                </div>
                <h2 className="font-display text-2xl font-bold mt-3">{g.title}</h2>
                <p className="text-sm text-on-dark-muted mt-1 leading-relaxed">{g.description}</p>
                <span className="mt-4 tap-target inline-flex items-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-navy group-hover:bg-gold-light">
                  Abrir <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </section>
      )}

      {playable.length === 0 && <p className="text-sm text-muted">Nenhum jogo encontrado. Experimente outro termo ou categoria.</p>}
      {practice.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-label="Jogos de treino">
          {practice.map((g) => {
            const stat = snapshot.gameStats[g.id];
            const Icon = GAME_ICONS[g.id] ?? Sparkles;
            return (
              <Card key={g.id} className="overflow-hidden flex flex-col">
                <div className={`bg-gradient-to-br ${ACCENT_HEADER[g.accent]} px-5 py-4 text-parchment flex items-center justify-between gap-2`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="h-10 w-10 rounded-xl bg-white/10 text-gold-light inline-flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-on-dark-muted">{g.category}</p>
                      <h2 className="font-display text-xl font-bold leading-tight truncate">{g.shortTitle}</h2>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {g.release === '1.4' && <Pill tone="gold" onDark>Novo</Pill>}
                    <Pill tone="neutral" onDark>N{g.recommendedLevel}+</Pill>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-sm text-fg/85 leading-relaxed">{g.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 flex-1 content-start">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted">
                      <BookOpen className="h-3 w-3" /> Lições:
                    </span>
                    {getGameRelatedLessons(g.id, 2).map((loc) => (
                      <Link
                        key={loc.lesson.code}
                        to={lessonPathFor(loc)}
                        title={`Lição ${loc.lesson.code} — ${loc.lesson.title}`}
                        className="min-h-7 inline-flex items-center rounded-md border border-burgundy/15 bg-burgundy/[0.04] px-2 text-[11px] font-bold text-burgundy hover:bg-burgundy/10 dark:border-gold/25 dark:bg-gold/[0.06] dark:text-gold dark:hover:bg-gold/15 transition-colors"
                      >
                        {loc.lesson.code}
                      </Link>
                    ))}
                  </div>
                  {g.id === 'leituras' ? <p className="mt-4 text-xs text-muted">Prática de sessão · sem XP nem recorde</p> : <div className="mt-4 flex items-center justify-between gap-2 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Trophy className="h-3.5 w-3.5 text-burgundy dark:text-gold" />
                      Recorde: <strong className="font-mono text-fg">{stat?.bestScore ?? 0}</strong>
                    </span>
                    <span>{stat?.plays ?? 0} partidas</span>
                  </div>}
                  <Link
                    to={`/jogos/${g.id}`}
                    className="mt-4 tap-target inline-flex items-center justify-center gap-2 rounded-xl bg-burgundy text-sm font-semibold text-parchment hover:bg-burgundy-hover dark:bg-gold dark:text-navy dark:hover:bg-gold-light transition-colors"
                  >
                    Jogar agora <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </section>
      )}

      {/* Roteiro v1.4–v1.5 */}
      <section className="rounded-2xl border border-line bg-card overflow-hidden">
        <button
          type="button"
          aria-expanded={showUpcoming}
          onClick={() => setShowUpcoming((v) => !v)}
          className="w-full min-h-16 px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-card-alt/20"
        >
          <div className="flex items-center gap-3">
            <Lock className="h-5 w-5 text-burgundy dark:text-gold" />
            <div>
              <h2 className="font-display text-xl font-bold text-fg">
                Arquivo de ideias · {UPCOMING_GAMES.length} protótipos suspensos
              </h2>
              <p className="text-xs text-muted">Ideias arquivadas: não estão disponíveis para jogar.</p>
            </div>
          </div>
          <span className="text-xs font-bold text-burgundy dark:text-gold shrink-0">
            {showUpcoming ? 'Ocultar' : 'Explorar →'}
          </span>
        </button>

        {showUpcoming && (
          <div className="border-t border-line p-5 space-y-5">
            {upcomingByRelease.map(([release, list]) => (
              <div key={release} className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-burgundy dark:text-gold inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> Atualização v{release}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {list.map((g) => (
                    <div key={g.id} className="rounded-xl border border-line bg-card-alt/20 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold text-muted">{g.category}</span>
                        <Pill tone="neutral">Arquivado</Pill>
                      </div>
                      <h4 className="font-display text-lg font-bold text-fg mt-0.5">{g.title}</h4>
                      <p className="text-xs text-muted mt-0.5">{g.description}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-muted">Preparar com:</span>
                        {getGameRelatedLessons(g.id, 2).map((loc) => (
                          <Link
                            key={loc.lesson.code}
                            to={lessonPathFor(loc)}
                            title={loc.lesson.title}
                            className="min-h-7 inline-flex items-center rounded-md border border-line px-2 text-[11px] font-bold text-burgundy dark:text-gold hover:border-burgundy/40"
                          >
                            Lição {loc.lesson.code}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
