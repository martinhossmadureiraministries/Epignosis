import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, BookOpen, Brain, Languages, Target } from 'lucide-react';
import { Card, PageHeader, Pill } from '../components/ui/primitives';
import { ACADEMY_LESSONS } from '../data/academy';
import { useProgress } from '../hooks/useProgress';
import { selectAcademyCurrentLesson } from '../lib/academy/curriculumProgress';
import { STUDY_BANDS, curatedWordsForBand, summarizeStudyBand, wordReviewStatus, type StudyBand, type WordReviewStatus } from '../lib/studyPath';

const STATUS: Record<WordReviewStatus, string> = { 'sem-cartao': 'Sem cartão', 'por-iniciar': 'Por iniciar', 'a-rever': 'A rever', agendada: 'Revisão agendada' };
const action = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold dark:bg-gold dark:text-navy';
const secondary = 'min-h-11 rounded-xl border border-line bg-card px-4 py-2 text-sm font-bold text-fg hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-50';

export default function StudyPathPage() {
  const { snapshot } = useProgress();
  const [band, setBand] = useState<StudyBand>('50plus');
  const [page, setPage] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 60_000); return () => window.clearInterval(timer); }, []);
  const entries = useMemo(() => curatedWordsForBand(band), [band]);
  const summary = summarizeStudyBand(entries, snapshot.srsCards, now);
  const current = selectAcademyCurrentLesson(ACADEMY_LESSONS, snapshot.academyProgress);
  const pageCount = Math.max(1, Math.ceil(entries.length / 10));
  const words = entries.slice(page * 10, (page + 1) * 10);
  return <div className="space-y-5 min-w-0">
    <Link className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-burgundy dark:text-gold" to="/treino"><ArrowLeft className="w-4 h-4" /> Voltar ao treino</Link>
    <PageHeader eyebrow="Gramática · palavras · formas · leitura" title="Percurso de Grego" subtitle="Um plano integrado para aprender o vocabulário mais frequente e reconhecer as formas no seu contexto." right={<Pill tone="gold"><Target className="w-3 h-3" /> Estudo orientado</Pill>} />
    <Card className="p-4 sm:p-5 space-y-2 text-sm"><p className="font-bold">Objetivo: ler e compreender progressivamente</p><p>Combine o estudo da gramática com recordação ativa, revisão espaçada, paradigmas e leitura. O caminho é uma sugestão: distribua-o pelo tempo disponível e reveja o que ainda não recorda.</p><p className="text-muted">A app cobre o texto e o vocabulário do NT que inclui, não todo o grego de todas as épocas. O currículo completo está em desenvolvimento e algumas lições aguardam revisão. Um cartão revisto ou uma lição concluída não provam domínio permanente.</p></Card>
    <section className="space-y-3" aria-labelledby="study-routine"><h2 id="study-routine" className="font-display text-2xl font-bold">Uma rotina de quatro passos</h2><div className="grid gap-3 sm:grid-cols-2">
      <Card className="p-4 space-y-2"><h3 className="font-bold inline-flex items-center gap-2"><BookOpen className="w-4 h-4 text-burgundy dark:text-gold" /> 1 · Gramática</h3><p className="text-sm text-muted">Percorra a próxima lição e a sua avaliação. Depois volte aos pontos difíceis.</p>{current.lesson && <><p className="text-xs text-muted">{current.completedCount}/{current.totalCount} lições disponibilizadas concluídas · {current.lesson.code}{current.lesson.status === 'model_for_review' ? ' · em validação' : ''}</p><Link className={action} to={`/academia/${current.lesson.id}/${current.nextBlock}`}>{current.allCompleted ? 'Rever lição' : `Continuar ${current.lesson.code}`}</Link></>}</Card>
      <Card className="p-4 space-y-2"><h3 className="font-bold inline-flex items-center gap-2"><Brain className="w-4 h-4 text-burgundy dark:text-gold" /> 2 · Vocabulário</h3><p className="text-sm text-muted">Reveja cartões vencidos e inclua até 10 novos por sessão, em ordem de frequência. Escolha uma faixa abaixo.</p><Link className={action} to={`/vocabulario/sm2?faixa=${band}`}>Rever esta faixa</Link></Card>
      <Card className="p-4 space-y-2"><h3 className="font-bold inline-flex items-center gap-2"><Languages className="w-4 h-4 text-burgundy dark:text-gold" /> 3 · Formas e declinações</h3><p className="text-sm text-muted">Aprenda nominativo, genitivo e género dos substantivos; compare paradigmas e reconheça formas em contexto.</p><div className="flex flex-wrap gap-2"><Link className={action} to="/treino/declinacoes">Oficina nominal</Link><Link className={action} to="/treino/verbos">Oficina de verbos</Link></div></Card>
      <Card className="p-4 space-y-2"><h3 className="font-bold inline-flex items-center gap-2"><BookOpen className="w-4 h-4 text-burgundy dark:text-gold" /> 4 · Leitura em contexto</h3><p className="text-sm text-muted">Leia um trecho, tente identificar as formas e depois consulte a análise. Pode ocultar os apoios.</p><Link className={action} to="/leitura?verso=1JN.1.1">Ler 1 João 1</Link></Card>
    </div></section>
    <Card className="p-4 sm:p-5 space-y-4"><div><h2 className="font-display text-2xl font-bold">Vocabulário prioritário</h2><p className="text-sm text-muted mt-1">As faixas usam as frequências associadas a Strong no SBLGNT/MorphGNT e apenas as entradas curadas em português. A frequência não prova o sentido ou o domínio numa frase.</p></div>
      <label htmlFor="study-band" className="block text-sm font-bold">Escolha a faixa</label><select id="study-band" className="min-h-11 max-w-full w-full sm:w-auto rounded-xl border border-line bg-card px-3 py-2 text-fg" value={band} onChange={(e) => { setBand(e.target.value as StudyBand); setPage(0); }}>{STUDY_BANDS.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
      <p className="text-sm text-muted">{STUDY_BANDS.find((x) => x.id === band)?.description}</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm"><div className="rounded-xl border border-line p-2"><strong className="block text-lg">{summary.total}</strong> lemas na faixa</div><div className="rounded-xl border border-line p-2"><strong className="block text-lg">{summary['por-iniciar']}</strong> por iniciar</div><div className="rounded-xl border border-line p-2"><strong className="block text-lg">{summary['a-rever']}</strong> a rever</div><div className="rounded-xl border border-line p-2"><strong className="block text-lg">{summary.agendada}</strong> revisão agendada</div></div>
      {summary['sem-cartao'] > 0 && <p className="text-sm text-muted">{summary['sem-cartao']} entradas ainda não têm cartão disponível. Abra a entrada no dicionário para a adicionar.</p>}
      <Link className={action} to={`/vocabulario/sm2?faixa=${band}`}>Iniciar revisão desta faixa</Link>
      <p className="text-xs text-muted">Os estados usam os cartões locais existentes. A revisão é autoavaliada, não uma medição direta de memória ou domínio.</p>
      <div className="space-y-2"><h3 className="font-bold">Palavras da faixa · por frequência</h3><ol start={page * 10 + 1} className="space-y-2">{words.map((word, idx) => <li key={word.strongs} className="rounded-xl border border-line p-3 space-y-2 min-w-0"><div className="flex flex-wrap justify-between gap-2"><div className="min-w-0"><span className="text-xs text-muted">{page * 10 + idx + 1} · {word.strongs} · {word.freqNT}× no NT</span><p lang="grc" className="font-greek text-xl font-bold break-words">{word.lemma}</p><p className="text-sm break-words">{word.glossPt}</p><p className="text-xs text-muted mt-1">{word.pos} · {STATUS[wordReviewStatus(snapshot.srsCards[word.strongs], now)]}</p></div></div><div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold"><Link className="min-h-10 inline-flex items-center text-burgundy dark:text-gold underline" to={`/vocabulario/lexico?strongs=${word.strongs}`}>Abrir no dicionário</Link>{word.pos.toLocaleLowerCase('pt').startsWith('verbo') ? <Link className="min-h-10 inline-flex items-center text-burgundy dark:text-gold underline" to={`/treino/verbos?strongs=${word.strongs}`}>Pesquisar formas verbais no NT</Link> : <Link className="min-h-10 inline-flex items-center text-burgundy dark:text-gold underline" to={`/treino/declinacoes?strongs=${word.strongs}`}>Pesquisar formas no NT</Link>}</div></li>)}</ol></div>
      <div className="flex flex-wrap items-center gap-2"><button type="button" className={secondary} disabled={page === 0} onClick={() => setPage(page - 1)}>Página anterior</button><span className="text-sm text-muted" aria-live="polite">Página {page + 1} de {pageCount}</span><button type="button" className={secondary} disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)}>Próxima página</button></div>
      <p className="text-xs text-muted">Além desta lista curada, o dicionário permite consultar os restantes Strong do NT; glossas e formas requerem verificação. A Septuaginta e a literatura patrística não estão incluídas como corpus integral.</p>
    </Card>
  </div>;
}
