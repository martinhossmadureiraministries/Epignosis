import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, BookOpen, Search } from 'lucide-react';
import { Card, PageHeader, Pill } from '../components/ui/primitives';
import { AgreementWorkshop } from '../components/declension/AgreementWorkshop';
import { NounFamilyGuide } from '../components/declension/NounFamilyGuide';
import { getBookByOrder } from '../data/ntBooks';
import { getAcademyLessonById } from '../data/academy';
import { getNominalPractice, parseLessonReturn } from '../lib/academy/practiceIntegration';
import { CASE_LABEL, CASE_ORDER, DECLENSION_MODELS, collectAttestedForms, findLemmaMatches, gradeDeclension, type CompactVerse, type LexiconIndex } from '../lib/declension';

type CorpusData = { verses: CompactVerse[]; lexicon: LexiconIndex };
async function loadCorpus(): Promise<CorpusData> {
  const [verses, lexicon] = await Promise.all([
    import('../data/generated/ntCompactCorpus.json'),
    import('../data/generated/strongsIndex.json'),
  ]);
  return { verses: verses.default as CompactVerse[], lexicon: lexicon.default as LexiconIndex };
}

const button = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-50';
const secondary = 'min-h-11 rounded-xl border border-line bg-card px-4 py-2 text-sm font-bold text-fg hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';
const field = 'min-h-11 w-full min-w-0 rounded-xl border border-line bg-card px-3 py-2 text-fg focus-visible:outline-2 focus-visible:outline-gold';

function ModelTrainer({ modelId, onModelChange }: { modelId: string; onModelChange: (id: string) => void }) {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState('');
  const [grade, setGrade] = useState<ReturnType<typeof gradeDeclension> | null>(null);
  const [showTable, setShowTable] = useState(false);
  const model = DECLENSION_MODELS.find((item) => item.id === modelId)!;
  const caseCode = CASE_ORDER[Math.floor(step / 2)]!;
  const number = step % 2 === 0 ? 'singular' : 'plural';
  const answers = model.cells[caseCode][number];
  const reset = () => { setStep(0); setAnswer(''); setGrade(null); setShowTable(false); };
  return (
    <Card className="p-4 sm:p-5 space-y-4">
      <div><h2 className="font-display text-2xl font-bold">2 · Treinar modelos</h2>
        <p className="text-sm text-muted mt-1">Pratique dez células de um modelo; depois compare com o texto. Os paradigmas são didáticos, não necessariamente atestados no NT.</p></div>
      <label className="block text-sm font-bold" htmlFor="decl-model">Escolha o modelo</label>
      <select id="decl-model" className={field} value={modelId} onChange={(e) => { onModelChange(e.target.value); reset(); }}>
        {DECLENSION_MODELS.map((item) => <option key={item.id} value={item.id}>{item.title} — {item.description}</option>)}
      </select>
      <p className="text-sm text-muted">{model.clue} <Link className="font-bold text-burgundy dark:text-gold underline" to={`/academia/${model.lesson}`}>Estudar na Academia</Link></p>
      <form className="space-y-3 rounded-xl border border-line bg-card-alt/25 p-4" onSubmit={(e) => { e.preventDefault(); setGrade(gradeDeclension(answer, answers)); }}>
        <p className="text-xs text-muted font-bold">Célula {step + 1} de 10 · {model.description}</p>
        <label className="block text-base font-bold" htmlFor="decl-answer">Escreva {CASE_LABEL[caseCode].toLowerCase()} {number} de <span className="font-greek text-xl" lang="grc">{model.title}</span></label>
        <div className="flex flex-wrap gap-2"><input id="decl-answer" className={`${field} flex-1`} lang="grc" autoCapitalize="none" autoCorrect="off" value={answer} onChange={(e) => { setAnswer(e.target.value); setGrade(null); }} placeholder="Escreva a forma grega" />
          <button className={button} type="submit">Verificar</button></div>
        <div aria-live="polite" className="text-sm">
          {grade === 'empty' && <p>Escreva uma forma antes de verificar.</p>}
          {grade === 'exact' && <p className="font-bold text-success">Correto! {answers.join(' / ')}</p>}
          {grade === 'diacritics' && <p>A forma aproxima-se, mas reveja a grafia, o acento, o espírito e o iota subscrito. Modelo: <span lang="grc" className="font-greek font-bold text-lg">{answers.join(' / ')}</span>.</p>}
          {grade === 'wrong' && <p>Não corresponde a esta célula do modelo. Compare: <span lang="grc" className="font-greek font-bold text-lg">{answers.join(' / ')}</span>. {model.clue}</p>}
        </div>
        <button type="button" className={secondary} onClick={() => { setStep((step + 1) % 10); setAnswer(''); setGrade(null); }}>{step === 9 ? 'Recomeçar modelo' : 'Próxima célula'}</button>
      </form>
      <button className={secondary} type="button" aria-expanded={showTable} onClick={() => setShowTable(!showTable)}>{showTable ? 'Ocultar paradigma' : 'Mostrar paradigma didático'}</button>
      {showTable && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><caption className="text-left text-muted pb-2">Modelo didático de {model.title}; não é uma lista de ocorrências.</caption><thead><tr><th className="p-2">Caso</th><th className="p-2">Singular</th><th className="p-2">Plural</th></tr></thead><tbody>{CASE_ORDER.map((c) => <tr key={c} className="border-t border-line"><th scope="row" className="p-2">{CASE_LABEL[c]}</th><td lang="grc" className="p-2 font-greek text-lg">{model.cells[c].singular.join(' / ')}</td><td lang="grc" className="p-2 font-greek text-lg">{model.cells[c].plural.join(' / ')}</td></tr>)}</tbody></table></div>}
    </Card>
  );
}

function CorpusLookup({ initialQuery }: { initialQuery: string }) {
  const [data, setData] = useState<CorpusData | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [submitted, setSubmitted] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const results = useMemo(() => data && submitted ? findLemmaMatches(submitted, data.verses, data.lexicon) : [], [data, submitted]);
  const forms = useMemo(() => data && selected ? collectAttestedForms(selected, data.verses) : [], [data, selected]);
  const search = async () => {
    if (!query.trim()) { setSubmitted(''); setSelected(null); return; }
    setLoading(true); setError(false); setSelected(null);
    try { const corpus = data ?? await loadCorpus(); setData(corpus); setSubmitted(query.trim()); }
    catch { setError(true); setSubmitted(''); }
    finally { setLoading(false); }
  };
  return <Card className="p-4 sm:p-5 space-y-4">
    <div><h2 className="font-display text-2xl font-bold">4 · Consultar o NT</h2><p className="text-sm text-muted mt-1">Pesquise um lema grego, uma forma exata ou um número Strong (por exemplo λόγος, λόγου ou G3056). A pesquisa ignora acentos e espíritos; escolha a entrada quando houver ambiguidade.</p></div>
    <form onSubmit={(e) => { e.preventDefault(); void search(); }} className="space-y-2"><label htmlFor="decl-search" className="text-sm font-bold block">Lema, forma ou Strong</label><div className="flex flex-wrap gap-2"><input id="decl-search" className={`${field} flex-1`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="λόγος · λόγου · G3056" autoCapitalize="none" /><button className={`${button} inline-flex gap-2 items-center`} disabled={loading}><Search className="w-4 h-4" />{loading ? 'A carregar…' : 'Pesquisar'}</button></div></form>
    {error && <p role="alert">Não foi possível carregar o corpus. Tente novamente.</p>}
    {submitted && !loading && <div aria-live="polite" className="space-y-2"><p className="text-sm font-bold">{results.length} {results.length === 1 ? 'entrada encontrada' : 'entradas encontradas'} para «{submitted}»</p>
      {!results.length && <p className="text-sm text-muted">Não encontrada nesta pesquisa do NT. Pode estar ausente do corpus ou ter outra grafia; isto não prova que a palavra não exista.</p>}
      {results.length > 0 && <div className="flex flex-wrap gap-2">{results.map((id) => <button key={id} type="button" onClick={() => setSelected(id)} aria-pressed={selected === id} className={`${secondary} ${selected === id ? '!border-gold ring-2 ring-gold' : ''}`}><span lang="grc" className="font-greek text-lg">{data!.lexicon[id]!.l}</span> · {id} · {data!.lexicon[id]!.p}</button>)}</div>}
    </div>}
    {selected && data && <section className="space-y-3" aria-label="Formas atestadas"><h3 className="font-bold text-lg"><span lang="grc" className="font-greek">{data.lexicon[selected]!.l}</span> · {selected}</h3>
      <p className="text-xs text-muted">Formas nominais etiquetadas no SBLGNT/MorphGNT, agrupadas por forma e código completo. A etiqueta Strong é uma associação do corpus e pode agrupar lemas diferentes; confirme sempre o contexto. Particípios mantêm tempo e voz no código; comparativos e superlativos mantêm o sufixo C/S. As frequências contam ocorrências, não possibilidades gramaticais.</p>
      {!forms.length ? <p className="text-sm">Nenhuma forma nominal reconhecida para esta entrada. Pode ser indeclinável, verbo sem particípios etiquetados ou outro tipo de palavra; não é prova de impossibilidade.</p> : <div className="space-y-3">{CASE_ORDER.map((c) => <div key={c} className="rounded-xl border border-line p-3"><h4 className="font-bold">{CASE_LABEL[c]}</h4><div className="grid gap-3 sm:grid-cols-2 mt-2">{(['S', 'P'] as const).map((n) => {
        const cell = forms.filter((item) => item.grammaticalCase === c && item.number === n);
        return <div key={n} className="min-w-0"><h5 className="text-xs uppercase tracking-wide font-bold text-muted">{n === 'S' ? 'Singular' : 'Plural'}</h5>{!cell.length ? <p className="text-sm text-muted mt-1">Não atestado nesta pesquisa.</p> : <ul className="space-y-2 mt-1">{cell.map((item) => { const book = getBookByOrder(item.source.bookOrder); return <li key={`${item.surface}-${item.morphCode}`} className="text-sm break-words"><span lang="grc" className="font-greek font-bold text-lg">{item.surface}</span> <span className="font-mono text-xs">{item.morphCode}</span> · {item.count}× · {book && <Link className="text-burgundy dark:text-gold underline font-semibold" to={`/leitura?verso=${book.code}.${item.source.chapter}.${item.source.verse}`} aria-label={`Abrir capítulo de ${item.source.label}`}>{item.source.label}</Link>}</li>; })}</ul>}</div>;
      })}</div></div>)}</div>}
      <p className="text-xs text-muted">«Não atestado» refere-se apenas à associação e etiquetas deste corpus do Novo Testamento; não significa que uma forma seja impossível ou inexistente. A referência abre o capítulo, onde pode localizar o versículo.</p>
    </section>}
  </Card>;
}

export default function DeclensionPage() {
  const [params] = useSearchParams();
  const requestedModel = DECLENSION_MODELS.find((model) => model.id === params.get('modelo'))?.id;
  const [modelId, setModelId] = useState(requestedModel ?? DECLENSION_MODELS[0]!.id);
  const returnTarget = parseLessonReturn(params.get('retomar'));
  const returnLesson = returnTarget && getAcademyLessonById(returnTarget.lessonId);
  const validReturn = returnTarget && returnLesson && getNominalPractice(returnLesson, returnTarget.block) ? returnTarget : null;
  const focus = params.get('foco');
  useEffect(() => {
    if (focus === 'modelo' || focus === 'concordancia') {
      document.getElementById(focus === 'modelo' ? 'decl-model' : 'agreement-model-title')?.scrollIntoView({ block: 'start' });
    }
  }, [focus]);
  const linkedStrong = /^G[1-9]\d{0,4}$/i.test(params.get('strongs') ?? '') ? params.get('strongs')!.toUpperCase() : '';
  const chooseModel = (id: string) => {
    setModelId(id);
    window.setTimeout(() => { document.getElementById('decl-model')?.focus(); }, 0);
  };
  return <div className="space-y-5 min-w-0"><Link className="inline-flex items-center gap-1 text-sm font-bold text-burgundy dark:text-gold min-h-10" to="/treino"><ArrowLeft className="w-4 h-4" /> Voltar ao treino</Link>
    <PageHeader eyebrow="Morfologia · prática e evidência" title="Oficina de Declinações" subtitle="Aprenda padrões, teste a escrita e investigue o que está efetivamente registado no texto grego do Novo Testamento." right={<Pill tone="gold"><BookOpen className="w-3 h-3" /> Grego koiné</Pill>} />
    <Card className="p-4 text-sm space-y-2"><p className="font-bold">Um caminho para dominar as formas, sem adivinhações</p><p>Comece pelos modelos, pratique cada caso e número, e confira ocorrências em contexto. Uma mesma forma pode servir a várias funções. Para nomes novos, aprenda nominativo, genitivo e género; adjetivos, pronomes e particípios exigem paradigmas e análises próprios.</p><p className="text-muted">A consulta cobre apenas o NT incluído, não todas as palavras gregas. Não gera declinações completas de palavras desconhecidas. Não mede nem garante domínio completo.</p></Card>
    {validReturn && <div className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm"><Link className="inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold" to={`/academia/${validReturn.lessonId}/${validReturn.block}`}>← Voltar ao bloco da lição</Link><p className="text-muted">Esta prática é complementar e não altera a conclusão da lição.</p></div>}
    {linkedStrong && <div className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm">Consulta de {linkedStrong} pré-preenchida. <button type="button" className="font-bold underline text-burgundy dark:text-gold" onClick={() => document.getElementById('decl-search')?.focus()}>Ir à pesquisa no NT</button> e toque em Pesquisar.</div>}
    <NounFamilyGuide onChooseModel={chooseModel} /><ModelTrainer key={modelId} modelId={modelId} onModelChange={setModelId} /><AgreementWorkshop /><CorpusLookup key={linkedStrong} initialQuery={linkedStrong} />
  </div>;
}
