import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  GraduationCap,
  History,
  Layers3,
  Lock,
  PlayCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { Callout, Card, PageHeader, Pill, PrimaryButton, ProgressBar, SegmentedControl } from '../components/ui/primitives';
import { ACADEMY_LESSONS } from '../data/academy';
import { useProgress } from '../hooks/useProgress';
import { ACADEMY_COURSES, COMPETENCIES } from '../lib/academy/competencies';
import type { AcademyBlockId } from '../lib/academy/types';

const BLOCK_SHORT: Array<[AcademyBlockId, string]> = [
  ['objetivos', 'Objetivos'],
  ['exposicao', 'Exposição'],
  ['voz_alta', 'Voz alta'],
  ['lexico', 'Léxico'],
  ['analise', 'Análise'],
  ['workbook', 'Workbook'],
  ['leitura', 'Leitura'],
  ['avaliacao', 'Avaliação'],
];

const SEMESTER_NAMES: Record<number, string> = {
  1: 'Semestre 1 · Fundamentos & Frase Nominal',
  2: 'Semestre 2 · Sistema Verbal & Leitura I',
  3: 'Semestre 3 · Sintaxe Exegética & 1 João / Mc 1–8',
  4: 'Semestre 4 · Períodos, Aspeto em Contexto & Paulo',
  5: 'Semestre 5 · Semântica, Aspeto & Discurso',
  6: 'Semestre 6 · Filologia, Crítica Textual, Exegese & Tradução',
};

export default function AcademyPage() {
  const { snapshot } = useProgress();
  const navigate = useNavigate();
  const [semFilter, setSemFilter] = useState<'current' | 'all'>('current');

  const model = ACADEMY_LESSONS[0]!;
  const rec = snapshot.academyProgress[model.id];
  const doneSet = useMemo(() => new Set(rec?.completedBlocks ?? []), [rec?.completedBlocks]);
  const nextBlock: AcademyBlockId = BLOCK_SHORT.find(([id]) => !doneSet.has(id))?.[0] ?? 'avaliacao';
  const blockPct = rec?.completed ? 100 : Math.round(((rec?.completedBlocks.length ?? 0) / 8) * 100);

  const semesters = useMemo(() => {
    const m = new Map<number, typeof ACADEMY_COURSES[number][]>();
    for (const c of ACADEMY_COURSES) m.set(c.semester, [...(m.get(c.semester) ?? []), c]);
    return [...m.entries()];
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Currículo por semestres · 6 semestres · 19 cursos"
        title="Academia de Grego Koiné"
        subtitle="Aprendizagem intencional sem gamificação de regras: ler em voz alta desde o dia 1, decompor formas reais do NT, produzir sentido e validar domínio por competência — tudo 100% offline."
        right={<Pill tone="gold"><Sparkles className="h-3 w-3" /> v1.4 · Lição-modelo GR101</Pill>}
      />

      {/* Lição-modelo ativa para validação do utilizador */}
      <Card className="overflow-hidden">
        <div className="bg-navy text-parchment p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="gold" onDark>{model.courseId} · {model.unitTitle}</Pill>
            <Pill tone="neutral" onDark>Lição {model.code} · para a sua validação</Pill>
            {rec?.completed && <Pill tone="success" onDark><CheckCircle2 className="h-3 w-3" /> Concluída · {rec.bestOverallPct}%</Pill>}
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:items-end">
            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">{model.title}</h2>
              <p className="text-sm text-on-dark-muted max-w-2xl leading-relaxed">{model.subtitle}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <Pill tone="neutral" onDark>Jo 1:1–4 · 1 Jo 1:5</Pill>
                <Pill tone="neutral" onDark>{model.blocks.lexico.items.length} lemas · {model.blocks.lexico.band}</Pill>
                <Pill tone="neutral" onDark>{model.blocks.avaliacao.items.length} itens · {model.blocks.avaliacao.passPct}% + competências</Pill>
              </div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-on-dark-muted">{rec?.completedBlocks.length ?? 0}/8 blocos percorridos</span>
                <span className="font-mono font-bold text-gold-light">{blockPct}%</span>
              </div>
              <ProgressBar value={blockPct} className="bg-white/15" />
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/academia/${model.id}/${rec?.completed ? 'objetivos' : nextBlock}`}
                  className="min-h-11 flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-4 text-sm font-bold text-navy hover:bg-gold-light transition-colors"
                >
                  {rec?.completed ? <RotateCcw className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                  {rec ? (rec.completed ? 'Rever lição-modelo' : `Continuar · bloco ${BLOCK_SHORT.findIndex(([id]) => id === nextBlock) + 1}`) : 'Abrir lição-modelo GR101.1'}
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {BLOCK_SHORT.map(([id, label], i) => {
            const done = doneSet.has(id) || (id === 'avaliacao' && Boolean(rec?.completed));
            return (
              <Link
                key={id}
                to={`/academia/${model.id}/${id}`}
                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold flex items-center gap-2 transition-colors ${
                  done ? 'border-success/40 bg-success-soft/50 text-fg' : 'border-line hover:border-burgundy/40 text-muted hover:text-fg'
                }`}
              >
                <span className={`h-5 w-5 rounded-full inline-flex items-center justify-center text-[10px] font-bold ${done ? 'bg-success text-white' : 'bg-black/[0.05] dark:bg-white/10'}`}>
                  {done ? '✓' : i + 1}
                </span>
                {label}
              </Link>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        {/* Painel de competências da Unidade 1 */}
        <Card className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-fg flex items-center gap-2"><BookOpenCheck className="h-5 w-5 text-burgundy dark:text-gold" /> Competências de GR101 · Unidade 1</h2>
              <p className="text-xs text-muted mt-0.5">Domínio exigido ≥80%; média exponencial 40/60 entre rondas e revisão espaçada (+1d / +7d / +14d).</p>
            </div>
            <Pill tone="neutral">{COMPETENCIES.length} competências</Pill>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {COMPETENCIES.map((c) => {
              const m = snapshot.competencyMastery[c.id];
              const pct = m?.masteryPct ?? 0;
              const mastered = pct >= c.masteryPct;
              return (
                <div key={c.id} className="rounded-xl border border-line p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-fg leading-snug">{c.title}</p>
                    <Pill tone={mastered ? 'success' : m ? 'gold' : 'neutral'}>{m ? `${pct}%` : 'Por avaliar'}</Pill>
                  </div>
                  <p className="text-[11px] text-muted leading-relaxed">{c.description}</p>
                  <ProgressBar value={pct} tone={mastered ? 'success' : 'burgundy'} className="h-1.5" />
                  {m && (
                    <p className="text-[10px] font-mono text-muted">
                      {m.correct}/{m.seen} acertos · {m.lapses} falha(s) · rev. {new Date(m.dueAt).toLocaleDateString('pt-PT')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Método + Revisão Rápida preservada */}
        <div className="space-y-4">
          <Card className="p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-fg flex items-center gap-2"><Layers3 className="h-5 w-5 text-burgundy dark:text-gold" /> Quatro fios em cada lição (Nation)</h2>
            <ul className="space-y-2 text-xs leading-relaxed">
              <li><strong className="text-fg">1 · Input compreensível:</strong> exposição curta + Jo 1:1–4 e 1 Jo 1:5 por blocos de sentido.</li>
              <li><strong className="text-fg">2 · Foco na forma:</strong> segmentos morfológicos e silábicos explicados antes de decorar.</li>
              <li><strong className="text-fg">3 · Produção com sentido:</strong> GR→PT às cegas, PT→GR curto e explicar-forma na voz de professor.</li>
              <li><strong className="text-fg">4 · Fluência:</strong> eco lento/normal em voz alta e leitura corrida com Reader seletivo.</li>
            </ul>
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-burgundy dark:text-gold" />
              <h2 className="font-display text-lg font-bold text-fg">Revisão Rápida (ed. anterior)</h2>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              As 41 lições anteriores (N1–N5) continuam intactas com o seu progresso, servindo de revisão modular, mapa de salto de fase N4/N5 e ponte com a Arena.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/licoes" className="min-h-10 inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 text-xs font-bold text-fg hover:border-burgundy/40">
                Abrir 41 lições <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/nivelamento" className="min-h-10 inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 text-xs font-semibold text-muted hover:text-fg">
                <Compass className="h-3.5 w-3.5" /> Nivelamento / saltar fase
              </Link>
            </div>
          </Card>
        </div>
      </div>

      <Callout title="Escalonamento unidade por unidade" icon={GraduationCap}>
        GR101.1 é a <strong>lição-modelo completa</strong> para validar estrutura, densidade e voz antes de multiplicar o padrão pelas restantes unidades de GR101 e GR102 (Mounce · Merkle &amp; Plummer · Kibuuka). Nenhum conteúdo futuro é desbloqueado artificialmente antes de estar redigido e verificado contra o corpus.
      </Callout>

      {/* Mapa dos 6 semestres */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-fg">Mapa de 6 semestres</h2>
            <p className="text-xs text-muted">Da primeira leitura em voz alta até à crítica textual, exegese de períodos e tradução/didática.</p>
          </div>
          <SegmentedControl
            value={semFilter}
            onChange={setSemFilter}
            ariaLabel="Filtrar semestres"
            options={[
              { value: 'current', label: 'Semestre atual' },
              { value: 'all', label: 'Ver 6 semestres (19 cursos)' },
            ]}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {semesters.filter(([s]) => semFilter === 'all' || s === 1).map(([sem, courses]) => (
            <Card key={sem} className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-fg">{SEMESTER_NAMES[sem]}</h3>
                <Pill tone={sem === 1 ? 'gold' : 'neutral'}>Sem. {sem}</Pill>
              </div>
              <div className="space-y-2.5">
                {courses.map((c) => (
                  <div key={c.id} className={`rounded-xl border p-3.5 ${c.status === 'active_model' ? 'border-gold/50 bg-gold/[0.07]' : 'border-line/80'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-fg"><span className="font-mono text-burgundy dark:text-gold mr-1.5">{c.id}</span>{c.title}</p>
                      {c.status === 'active_model' ? <Pill tone="gold">Lição 1 ativa</Pill> : <Pill tone="neutral"><Lock className="h-3 w-3" /> Planeado</Pill>}
                    </div>
                    <p className="text-[11px] text-fg/80 mt-1 leading-relaxed">{c.focus}</p>
                    <p className="text-[10px] text-muted mt-1">Companheiros: {c.companions}</p>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {!rec && (
        <div className="flex justify-center pb-2">
          <PrimaryButton onClick={() => navigate(`/academia/${model.id}/objetivos`)}>
            Começar validação de GR101.1 <ArrowRight className="h-4 w-4" />
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
