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
import {
  ACADEMY_BLOCK_ORDER,
  countUniqueAcademyLemmas,
  getAcademyBlockPct,
  getAcademyNextBlock,
  groupAcademyLessonsByUnit,
  selectAcademyCurrentLesson,
} from '../lib/academy/curriculumProgress';
import type { AcademyBlockId, AcademyCourseId } from '../lib/academy/types';

const BLOCK_SHORT: Record<AcademyBlockId, string> = {
  objetivos: 'Objetivos',
  exposicao: 'Exposição',
  voz_alta: 'Voz alta',
  lexico: 'Léxico',
  analise: 'Análise',
  workbook: 'Workbook',
  leitura: 'Leitura',
  avaliacao: 'Avaliação',
};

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

  const current = selectAcademyCurrentLesson(ACADEMY_LESSONS, snapshot.academyProgress);
  const model = current.lesson ?? ACADEMY_LESSONS[0]!;
  const rec = current.record;
  const nextBlock = current.nextBlock;
  const nextBlockNumber = ACADEMY_BLOCK_ORDER.indexOf(nextBlock) + 1;
  const doneSet = useMemo(() => new Set(rec?.completedBlocks ?? []), [rec?.completedBlocks]);

  const unitGroups = useMemo(() => groupAcademyLessonsByUnit(ACADEMY_LESSONS), []);
  const activeCourseIds = useMemo(() => {
    const seen: AcademyCourseId[] = [];
    for (const l of ACADEMY_LESSONS) if (!seen.includes(l.courseId)) seen.push(l.courseId);
    return seen;
  }, []);

  const semesters = useMemo(() => {
    const m = new Map<number, typeof ACADEMY_COURSES[number][]>();
    for (const c of ACADEMY_COURSES) m.set(c.semester, [...(m.get(c.semester) ?? []), c]);
    return [...m.entries()];
  }, []);

  const heroCta = rec?.completed
    ? current.allCompleted
      ? `Rever ${model.code}`
      : `Rever lição concluída`
    : rec
      ? `Continuar · bloco ${nextBlockNumber} (${BLOCK_SHORT[nextBlock]})`
      : `Começar ${model.code}`;

  return (
    <div className="space-y-6 break-words">
      <PageHeader
        eyebrow="Currículo por semestres · 6 semestres · 19 cursos"
        title="Academia de Grego Koiné"
        subtitle="Aprendizagem intencional sem gamificação de regras: ler em voz alta desde o dia 1, decompor formas reais do NT, produzir sentido e validar domínio por competência — com estudo local e apoios opcionais online."
        right={<Pill tone="gold"><Sparkles className="h-3 w-3" /> {current.completedCount}/{current.totalCount} lições · {countUniqueAcademyLemmas(ACADEMY_LESSONS)} lemas</Pill>}
      />

      <Callout title="Horizonte: NT, Septuaginta e Pais da Igreja" icon={BookOpenCheck}>
        O objetivo é desenvolver leitura autónoma, tradução, exegese e ensino com prática e revisão. Hoje o corpus de leitura é do NT; Septuaginta e textos patrísticos são etapas planeadas, ainda não disponíveis como corpus integral. Na Leitura Contínua pode praticar primeiro sem apoios e depois comparar.
      </Callout>

      <Link to="/academia/cartas/2joao" className="group block"><Card interactive className="p-5 space-y-2"><div className="flex items-center gap-2"><BookOpenCheck className="h-5 w-5 text-burgundy dark:text-gold" /><h2 className="font-display text-xl font-bold">Ler e traduzir cartas · 2 João</h2><Pill tone="gold">Piloto em revisão</Pill></div><p className="text-sm text-muted">Estude a carta por trechos e abra as mesmas lições da Academia por assunto. Disponível em revisão: 2 João 1:1–13.</p><span className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">Abrir percurso por texto →</span></Card></Link>

      <Link to="/academia/cartas/1joao" className="group block"><Card interactive className="p-5 space-y-2"><div className="flex flex-wrap items-center gap-2"><BookOpenCheck className="h-5 w-5 text-burgundy dark:text-gold" /><h2 className="font-display text-xl font-bold">Ler e traduzir cartas · 1 João</h2><Pill tone="gold">Em revisão</Pill></div><p className="text-sm text-muted">Carta completa disponível em revisão, com pausas de prática e tradução aberta. As lições são partilhadas com a Academia.</p><span className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">Abrir 1 João →</span></Card></Link>
      <Link to="/academia/cartas/3joao" className="group block"><Card interactive className="p-5 space-y-2"><div className="flex flex-wrap items-center gap-2"><BookOpenCheck className="h-5 w-5 text-burgundy dark:text-gold" /><h2 className="font-display text-xl font-bold">Ler e traduzir cartas · 3 João</h2><Pill tone="gold">Em revisão</Pill></div><p className="text-sm text-muted">Os 15 versículos desta edição, com tradução aberta e lições partilhadas.</p><span className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">Abrir 3 João →</span></Card></Link>
      <Link to="/academia/cartas/filemom" className="group block"><Card interactive className="p-5 space-y-2"><div className="flex flex-wrap items-center gap-2"><BookOpenCheck className="h-5 w-5 text-burgundy dark:text-gold" /><h2 className="font-display text-xl font-bold">Ler e traduzir cartas · Filemom</h2><Pill tone="gold">Em revisão</Pill></div><p className="text-sm text-muted">Os 25 versículos com teoria, prática e tradução aberta.</p><span className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">Abrir Filemom →</span></Card></Link>
      <Link to="/academia/cartas/1pedro" className="group block"><Card interactive className="p-5 space-y-2"><div className="flex flex-wrap items-center gap-2"><BookOpenCheck className="h-5 w-5 text-burgundy dark:text-gold" /><h2 className="font-display text-xl font-bold">Ler e traduzir cartas · 1 Pedro</h2><Pill tone="gold">Em revisão</Pill></div><p className="text-sm text-muted">Leia 1 Pedro 1:1–5:14, com teoria e prática em revisão.</p><span className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">Abrir 1 Pedro →</span></Card></Link>
      <Link to="/academia/cartas/2pedro" className="group block"><Card interactive className="p-5 space-y-2"><div className="flex flex-wrap items-center gap-2"><BookOpenCheck className="h-5 w-5 text-burgundy dark:text-gold" /><h2 className="font-display text-xl font-bold">Ler e traduzir cartas · 2 Pedro</h2><Pill tone="gold">Em revisão</Pill></div><p className="text-sm text-muted">2 Pedro 1:1–3:18, com teoria e prática em revisão.</p><span className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">Abrir 2 Pedro →</span></Card></Link>
      <Link to="/academia/cartas/judas" className="group block"><Card interactive className="p-5 space-y-2"><div className="flex flex-wrap items-center gap-2"><BookOpenCheck className="h-5 w-5 text-burgundy dark:text-gold" /><h2 className="font-display text-xl font-bold">Ler e traduzir cartas · Judas</h2><Pill tone="gold">Em revisão</Pill></div><p className="text-sm text-muted">Judas 1:1–25 disponível em revisão. Teoria e prática com as lições partilhadas.</p><span className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">Abrir Judas →</span></Card></Link>

      {/* Próxima lição da trilha (primeira ainda não concluída; última quando todas concluídas) */}
      <Card className="overflow-hidden">
        <div className="bg-navy text-parchment p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="gold" onDark className="max-w-full !whitespace-normal">{model.courseId} · {model.unitTitle}</Pill>
            <Pill tone="neutral" onDark>{model.code} · {model.id === 'gr101-u1-l1' ? 'modelo aprovado' : current.allCompleted ? 'trilho atual revisto' : 'próxima na trilha'}</Pill>
            {rec?.completed && <Pill tone="success" onDark><CheckCircle2 className="h-3 w-3" /> Concluída · {rec.bestOverallPct}%</Pill>}
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end">
            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">{model.title}</h2>
              <p className="text-sm text-on-dark-muted max-w-2xl leading-relaxed">{model.subtitle}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <Pill tone="neutral" onDark>{model.anchorLabel ?? model.unitTitle}</Pill>
                <Pill tone="neutral" onDark>{model.blocks.lexico.items.length} lemas · frequências reais</Pill>
                <Pill tone="neutral" onDark>{model.blocks.avaliacao.items.length} itens · ≥{model.blocks.avaliacao.passPct}% + competências</Pill>
              </div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-on-dark-muted">{rec?.completedBlocks.length ?? 0}/8 blocos percorridos</span>
                <span className="font-mono font-bold text-gold-light">{current.blockPct}%</span>
              </div>
              <ProgressBar value={current.blockPct} className="bg-white/15" />
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/academia/${model.id}/${nextBlock}`}
                  className="min-h-11 flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-4 text-sm font-bold text-navy hover:bg-gold-light transition-colors"
                >
                  {rec?.completed ? <RotateCcw className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                  {heroCta}
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ACADEMY_BLOCK_ORDER.map((id, i) => {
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
                {BLOCK_SHORT[id]}
              </Link>
            );
          })}
        </div>
      </Card>

      <Card className="p-4 sm:p-5 space-y-3">
        <h2 className="font-display text-xl font-bold">Estudo integrado à lição atual</h2>
        <p className="text-sm text-muted">Siga os blocos em ordem, pratique o léxico com revisão espaçada e leia os versos no contexto. Oficinas são apoios opcionais, não substituem as avaliações.</p>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-bold text-burgundy dark:text-gold">
          <Link className="min-h-10 inline-flex items-center underline" to={`/academia/${model.id}/lexico`}>Léxico de {model.code}</Link>
          <Link className="min-h-10 inline-flex items-center underline" to={`/academia/${model.id}/leitura`}>Leitura de {model.code}</Link>
          <Link className="min-h-10 inline-flex items-center underline" to="/treino/percurso">Frequência e percurso de prática</Link>
        </div>
        <p className="text-xs text-muted">As faixas organizam o léxico curado pela frequência no corpus do NT; revisão agendada não é prova de domínio. GR201 continua em revisão especializada.</p>
      </Card>

      {/* Trilho publicado unidade a unidade */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-fg">Trilho da Academia · Semestres 1–2</h2>
            <p className="text-xs text-muted mt-0.5">{unitGroups.map((g) => `${g.courseId} U${g.unitIndex} (${g.lessons.length} ${g.lessons.length === 1 ? 'lição' : 'lições'})`).join(' · ')} — lições disponibilizadas para estudo; GR201 está em revisão especializada.</p>
          </div>
          <Pill tone="neutral">{countUniqueAcademyLemmas(ACADEMY_LESSONS)} lemas Strong distintos · SM-2 idempotente</Pill>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {unitGroups.map((g) => {
            const doneInGroup = g.lessons.filter((l) => snapshot.academyProgress[l.id]?.completed).length;
            return (
              <Card key={g.key} className="p-5 space-y-3 self-start" data-testid={`academy-unit-${g.courseId}-${g.unitIndex}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-burgundy dark:text-gold">{g.courseId} · Semestre {g.semester}</p>
                    <h3 className="font-display text-lg font-bold text-fg mt-0.5">{g.unitTitle}</h3>
                  </div>
                  <Pill tone={doneInGroup === g.lessons.length ? 'success' : 'gold'}>{doneInGroup}/{g.lessons.length} neste tramo</Pill>
                </div>
                <div className="space-y-2">
                  {g.lessons.map((l) => {
                    const r = snapshot.academyProgress[l.id];
                    const pct = getAcademyBlockPct(r);
                    const nb = getAcademyNextBlock(r);
                    return (
                      <div
                        key={l.id}
                        data-testid={`academy-lesson-card-${l.id}`}
                        className={`rounded-xl border p-3.5 space-y-2.5 ${r?.completed ? 'border-success/35 bg-success-soft/25' : 'border-line/80'}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] font-mono font-bold text-burgundy dark:text-gold">{l.code}{l.status === 'model_for_review' ? ' · modelo em validação' : ''}{l.legacyReviewLessonId ? ' · rev. rápida ligada' : ''}</p>
                            <p className="text-sm font-bold text-fg leading-snug mt-0.5">{l.title}</p>
                          </div>
                          <Pill tone={r?.completed ? 'success' : r ? 'gold' : 'neutral'}>
                            {r?.completed ? `${r.bestOverallPct}% ✓` : r ? `${r.completedBlocks.length}/8 blocos` : 'Disponível'}
                          </Pill>
                        </div>
                        <p className="text-[11px] text-muted">
                          {l.anchorLabel ?? l.subtitle} · {l.blocks.lexico.items.length} lemas · ~{l.blocks.objetivos.estimatedMin} min
                        </p>
                        <div className="flex items-center gap-3">
                          <ProgressBar value={pct} tone={r?.completed ? 'success' : 'burgundy'} className="h-1.5 flex-1" />
                          <Link
                            to={`/academia/${l.id}/${nb}`}
                            className="min-h-9 inline-flex shrink-0 items-center gap-1 rounded-lg border border-line px-3 text-xs font-bold text-fg hover:border-burgundy/50 dark:hover:border-gold/50"
                          >
                            {r?.completed ? 'Rever' : r ? 'Continuar' : 'Abrir'} <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[11px] text-muted">
                  {g.lessons[0]?.unitSummaryPt ?? g.lessons.map((l) => `${l.code}: ${l.anchorLabel ?? l.title}`).join(' · ')}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* Painéis de competências das cadeiras ativas */}
        <div className="min-w-0 space-y-4">
          {activeCourseIds.map((courseId) => {
            const comps = COMPETENCIES.filter((c) => c.courseId === courseId);
            const courseUnits = unitGroups.filter((g) => g.courseId === courseId);
            const firstUnitIdx = courseUnits[0]?.unitIndex ?? 1;
            const lastUnitIdx = courseUnits[courseUnits.length - 1]?.unitIndex ?? firstUnitIdx;
            const unitScopeLabel = lastUnitIdx > firstUnitIdx ? `Unidades ${firstUnitIdx}–${lastUnitIdx}` : `Unidade ${firstUnitIdx}`;
            return (
              <Card key={courseId} className="p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl font-bold text-fg flex items-center gap-2">
                      <BookOpenCheck className="h-5 w-5 text-burgundy dark:text-gold" /> Competências de {courseId} · {unitScopeLabel}
                    </h2>
                    <p className="text-xs text-muted mt-0.5">Domínio exigido ≥80%; média exponencial 40/60 entre rondas e revisão espaçada (+1d / +7d / +14d).</p>
                  </div>
                  <Pill tone="neutral">{comps.length} competências</Pill>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {comps.map((c) => {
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
            );
          })}
        </div>

        {/* Método + Revisão Rápida preservada */}
        <div className="min-w-0 space-y-4">
          <Card className="p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-fg flex items-center gap-2"><Layers3 className="h-5 w-5 text-burgundy dark:text-gold" /> Quatro fios em cada lição (Nation)</h2>
            <ul className="space-y-2 text-xs leading-relaxed">
              <li><strong className="text-fg">1 · Input compreensível:</strong> exposição curta + trechos reais de Jo 1 e 1 Jo 1 por blocos de sentido.</li>
              <li><strong className="text-fg">2 · Foco na forma:</strong> segmentos fonológicos e morfológicos explicados antes de decorar.</li>
              <li><strong className="text-fg">3 · Produção com sentido:</strong> GR→PT às cegas com rubrica, PT→GR controlado e explicar-forma na voz de professor.</li>
              <li><strong className="text-fg">4 · Fluência:</strong> eco lento/normal em voz alta e leitura corrida com Reader seletivo (&lt;30× nesta fase).</li>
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

      <Callout title="GR102 concluído · GR201 em validação" icon={GraduationCap}>
        Com <strong>GR101 Unidade 1</strong> e <strong>GR102 Unidades 1–3 concluídas</strong> — U1: frase nuclear e copular, artigo, 1.ª/2.ª declinações, adjetivos e três posições, pronomes/relativos, preposições de 1–3 casos; U2: <strong>2.1–2.2</strong> 3.ª declinação I–II e τίς/τις, <strong>2.3</strong> πᾶς, πολύς/μέγας e graus de comparação, <strong>2.4</strong> grupos nominais complexos, aposição e ἥτις; U3: <strong>3.1</strong> numerais εἷς–τέσσαρες, οὐδείς/μηδείς, reflexos e ἀλλήλων, <strong>3.2</strong> ἄλλος/ἕτερος e possessivos (Jo 14:15–21; Mc 3:31–35), <strong>3.3</strong> correlativos e usos especiais do artigo (Mc 12:28–34; Mt 16:13–17) e <strong>3.4</strong> síntese exegética cumulativa (1 Jo 3:1–10; Mc 10:42–45) — o trilho reúne <strong>15 lições</strong> em Semestre 1 (GR102 completo com 12 lições). As lições <strong>GR201 · 1.1–1.9</strong> estão disponíveis para validação: presente, imperfeito, futuro, primeiro e segundo aoristo ativo e introdução ao presente e imperfeito médio-passivos e aos aoristos passivo e médio, em 1 João, Marcos e João. O restante sistema verbal entra progressivamente após revisão. Companheiros: Mounce · Merkle &amp; Plummer · Kibuuka. Nenhuma lição futura entra antes de redigida e verificada no corpus.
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

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {semesters.filter(([s]) => semFilter === 'all' || s === 1).map(([sem, courses]) => (
            <Card key={sem} className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-fg">{SEMESTER_NAMES[sem]}</h3>
                <Pill tone={sem === 1 ? 'gold' : 'neutral'}>Sem. {sem}</Pill>
              </div>
              <div className="space-y-2.5">
                {courses.map((c) => {
                  const pub = ACADEMY_LESSONS.filter((l) => l.courseId === c.id);
                  const target = pub.find((l) => !snapshot.academyProgress[l.id]?.completed) ?? pub[0];
                  return (
                    <div key={c.id} className={`rounded-xl border p-3.5 ${pub.length > 0 ? 'border-gold/50 bg-gold/[0.07]' : 'border-line/80'}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-fg"><span className="font-mono text-burgundy dark:text-gold mr-1.5">{c.id}</span>{c.title}</p>
                        {target ? (
                          <Link to={`/academia/${target.id}/${getAcademyNextBlock(snapshot.academyProgress[target.id])}`}>
                            <Pill tone="gold" className="hover:border-gold">{pub.length} {pub.length === 1 ? 'lição ativa' : 'lições ativas'} →</Pill>
                          </Link>
                        ) : (
                          <Pill tone="neutral"><Lock className="h-3 w-3" /> Planeado</Pill>
                        )}
                      </div>
                      <p className="text-[11px] text-fg/80 mt-1 leading-relaxed">{c.focus}</p>
                      <p className="text-[10px] text-muted mt-1">Companheiros: {c.companions}</p>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {current.isFresh && (
        <div className="flex justify-center pb-2">
          <PrimaryButton onClick={() => navigate(`/academia/${model.id}/${nextBlock}`)}>
            Começar {model.code} <ArrowRight className="h-4 w-4" />
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
