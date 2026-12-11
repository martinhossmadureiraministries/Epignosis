import { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarCheck,
  Dumbbell,
  Gamepad2,
  Languages,
  PenLine,
  ScrollText,
  Sun,
  Target,
} from 'lucide-react';
import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';
import { ALL_LESSONS } from '../data/curriculum';
import { useProgress } from '../hooks/useProgress';
import { COMPETENCY_MAP } from '../lib/academy/competencies';
import { toLocalDateKey } from '../db/koineDb';
import { isCardDue } from '../lib/sm2';

export default function TrainingPage() {
  const { snapshot } = useProgress();
  const todayKey = toLocalDateKey();
  const daily = snapshot.dailyChallenges[todayKey];

  const dueCount = useMemo(
    () => Object.values(snapshot.srsCards).filter((c) => Boolean(c.lastReviewed) && isCardDue(c)).length,
    [snapshot.srsCards],
  );
  const unstartedCount = useMemo(
    () => Object.values(snapshot.srsCards).filter((c) => !c.lastReviewed).length,
    [snapshot.srsCards],
  );

  const weakCompetencies = useMemo(() => {
    const now = new Date(`${todayKey}T23:59:59`).getTime();
    return Object.values(snapshot.competencyMastery)
      .filter((m) => m.masteryPct < 80 || m.dueAt <= now)
      .sort((a, b) => a.masteryPct - b.masteryPct || a.dueAt - b.dueAt);
  }, [snapshot.competencyMastery, todayKey]);

  const lessonsDone = Object.values(snapshot.completedLessons).filter((l) => l.completed).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Prática diária · sem economia paralela de XP"
        title="Treino"
        subtitle="Reúna num só sítio a fila SM-2, o desafio do dia, a tradução às cegas, as competências a consolidar e a Arena transversal."
        right={<Pill tone="gold"><Dumbbell className="h-3 w-3" /> {snapshot.xpTotal.toLocaleString('pt-PT')} XP</Pill>}
      />

      {/* Fila imediata de hoje */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link to="/vocabulario/sm2" className="group">
          <Card interactive className="p-5 h-full space-y-3">
            <div className="flex items-center justify-between">
              <span className="h-10 w-10 rounded-xl bg-burgundy-soft text-burgundy dark:bg-burgundy/40 dark:text-gold inline-flex items-center justify-center"><Brain className="h-5 w-5" /></span>
              <Pill tone={dueCount > 0 ? 'burgundy' : 'neutral'}>{dueCount} para rever</Pill>
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-fg">Revisão Espaçada SM-2</h2>
              <p className="text-xs text-muted mt-1">{unstartedCount} cartões por estrear (curadoria PT + Academia/Leitura) · {Object.keys(snapshot.srsCards).length} na fila.</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-burgundy dark:text-gold group-hover:underline">Abrir sessão SM-2 <ArrowRight className="h-3.5 w-3.5" /></span>
          </Card>
        </Link>

        <Link to="/jogos/diario" className="group">
          <Card interactive className="p-5 h-full space-y-3">
            <div className="flex items-center justify-between">
              <span className="h-10 w-10 rounded-xl bg-gold/20 text-gold-deep dark:text-gold inline-flex items-center justify-center"><CalendarCheck className="h-5 w-5" /></span>
              <Pill tone={daily ? 'success' : 'gold'}>{daily ? `${daily.score}/${daily.totalItems} hoje` : '7 perguntas'}</Pill>
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-fg">Desafio Diário</h2>
              <p className="text-xs text-muted mt-1">{daily ? `Concluído hoje (+${daily.xpAwarded} XP). Pode rever sem farm de XP.` : 'Mistura diária de letras, léxico e morfologia com XP único diário.'}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-burgundy dark:text-gold group-hover:underline">{daily ? 'Rever desafio' : 'Jogar o desafio de hoje'} <ArrowRight className="h-3.5 w-3.5" /></span>
          </Card>
        </Link>

        <Link to="/traducao" className="group sm:col-span-2 lg:col-span-1">
          <Card interactive className="p-5 h-full space-y-3">
            <div className="flex items-center justify-between">
              <span className="h-10 w-10 rounded-xl bg-success-soft text-success inline-flex items-center justify-center"><PenLine className="h-5 w-5" /></span>
              <Pill tone="neutral">{Object.keys(snapshot.blindTranslations).length} trechos</Pill>
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-fg">Tradução às Cegas</h2>
              <p className="text-xs text-muted mt-1">Traduza capítulos inteiros do NT antes de revelar glossas e referência; rascunhos guardados localmente.</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-burgundy dark:text-gold group-hover:underline">Abrir laboratório <ArrowRight className="h-3.5 w-3.5" /></span>
          </Card>
        </Link>
      </div>

      {/* Competências da Academia a consolidar */}
      <Card className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-fg flex items-center gap-2"><Target className="h-5 w-5 text-burgundy dark:text-gold" /> Consolidação por competência</h2>
            <p className="text-xs text-muted">Competências abaixo de 80% ou com revisão vencida entram automaticamente nesta fila.</p>
          </div>
          <Link to="/academia" className="text-xs font-bold text-burgundy dark:text-gold hover:underline min-h-9 inline-flex items-center">Ver painel na Academia →</Link>
        </div>
        {weakCompetencies.length === 0 ? (
          <p className="text-sm text-muted py-2">
            {Object.keys(snapshot.competencyMastery).length === 0
              ? 'Ainda sem avaliações da Academia. Conclua o bloco 8 de uma lição (começando em GR101 · 1.1) para iniciar o acompanhamento por competência.'
              : 'Nenhuma competência vencida ou abaixo de 80%. Mantenha a leitura em voz alta e o SM-2 em dia.'}
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {weakCompetencies.map((m) => (
              <Link key={m.competencyId} to={`/academia/${m.lastLessonId}/avaliacao`} className="rounded-xl border border-gold/40 bg-gold/[0.06] p-3.5 flex items-center justify-between gap-3 hover:border-gold">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-fg truncate">{COMPETENCY_MAP.get(m.competencyId)?.title ?? m.competencyId}</p>
                  <p className="text-[11px] text-muted mt-0.5">{m.masteryPct}% · {m.lastLessonId} · rev. {new Date(m.dueAt).toLocaleDateString('pt-PT')}</p>
                </div>
                <Pill tone={m.masteryPct < 80 ? 'danger' : 'gold'}>{m.masteryPct < 80 ? 'Remediar' : 'Rever'}</Pill>
              </Link>
            ))}
          </div>
        )}
      </Card>

      {/* Ferramentas transversais preservadas */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-fg">Prática transversal & referência rápida</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { to: '/academia/cartas/2joao', icon: BookOpen, title: 'Ler e traduzir cartas', desc: 'Estude 2 João por trechos com as lições existentes da Academia.', badge: 'Piloto' },
            { to: '/academia/cartas/1joao', icon: BookOpen, title: 'Ler e traduzir 1 João', desc: 'Estude o capítulo 1 e 2:1–11; o restante está planeado.', badge: 'Em revisão' },
            { to: '/academia/cartas/1joao/revisao1', icon: Gamepad2, title: 'Desafio de 1 João 1', desc: 'Pause a tradução e reveja palavras e formas do primeiro capítulo.', badge: 'Sessão' },
            { to: '/treino/percurso', icon: Target, title: 'Percurso de Grego', desc: 'Una gramática, vocabulário frequente, declinações e leitura num plano de estudo.', badge: 'Plano' },
            { to: '/treino/verbos', icon: BookOpen, title: 'Oficina de Verbos', desc: 'Produza paradigmas, reconheça pessoas e interprete formas em contexto nas lições GR201.', badge: 'Oficina' },
            { to: '/treino/declinacoes', icon: Languages, title: 'Oficina de Declinações', desc: 'Treine paradigmas e consulte formas nominais atestadas no NT por lema, forma ou Strong.', badge: 'Oficina' },
            { to: '/jogos', icon: Gamepad2, title: 'Arena · 19 jogos', desc: 'Treino lúdico congelado em 19 jogos; erros recomendam lições de Revisão Rápida.', badge: '19 jogos' },
            { to: '/jogos/palavra-do-dia', icon: Sun, title: 'Palavra do Dia', desc: 'Um lema curado em PT com nota exegética, ocorrências reais e voz.', badge: 'Diário' },
            { to: '/licoes', icon: BookOpen, title: 'Revisão Rápida N1–N5', desc: `${lessonsDone}/${ALL_LESSONS.length} lições anteriores concluídas · consulta modular e salto de fase.`, badge: `${lessonsDone}/${ALL_LESSONS.length}` },
            { to: '/vocabulario/lexico', icon: Languages, title: 'Dicionário Strong', desc: '546 lemas curados em português e pesquisa nos 5.332 lemas do NT.', badge: '5.332' },
            { to: '/vocabulario/interlinear', icon: ScrollText, title: 'Interlinear clássico', desc: 'Vista palavra a palavra dos 27 livros com inspetor morfológico completo.', badge: '27 livros' },
            { to: '/leitura', icon: Dumbbell, title: 'Fluência na Leitura', desc: 'Leitura contínua com Reader seletivo e pré-estudo de palavras raras.', badge: '1Jo → Mc' },
          ].map((item) => (
            <Link key={item.to} to={item.to} className="group">
              <Card interactive className="p-4 h-full flex gap-3">
                <item.icon className="h-5 w-5 shrink-0 text-burgundy dark:text-gold mt-0.5" />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-fg">{item.title}</h3>
                    <span className="text-[10px] font-mono text-muted">{item.badge}</span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed">{item.desc}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
