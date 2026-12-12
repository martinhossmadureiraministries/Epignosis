import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Card } from '../ui/primitives';
import type { CompactVerse } from '../../lib/declension';
import { gradeDeclension } from '../../lib/declension';
import { decodeMorphCode } from '../../lib/morphGntParser';
import { collectCorpusVerbForms, corpusVerbGroups, corpusVerbDirectory, filterCorpusVerbDirectory, findCorpusVerbs, isFiniteVerbGroup, presentPersons, verbGroupLabel, type VerbCorpusForm, type VerbLexiconIndex } from '../../lib/verbCorpus';
import { VERB_PERSON_LABEL, VERB_PERSONS } from '../../lib/verbWorkshop';

type CorpusData = { verses: CompactVerse[]; lexicon: VerbLexiconIndex };
async function loadCorpus(): Promise<CorpusData> {
  const [verses, lexicon] = await Promise.all([import('../../data/generated/ntCompactCorpus.json'), import('../../data/generated/strongsIndex.json')]);
  return { verses: verses.default as CompactVerse[], lexicon: lexicon.default as VerbLexiconIndex };
}
const primary = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold dark:bg-gold dark:text-navy';
const secondary = 'min-h-11 rounded-xl border border-line bg-card px-4 py-2 text-sm font-bold text-fg hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';
const field = 'min-h-11 w-full min-w-0 rounded-xl border border-line bg-card px-3 py-2 text-fg focus-visible:outline-2 focus-visible:outline-gold';

function FormEntry({ form, detail = false }: { form: VerbCorpusForm; detail?: boolean }) {
  return <li className="text-sm break-words"><span lang="grc" className="font-greek text-lg font-bold">{form.surface}</span> {detail && <span>{decodeMorphCode('', form.morphCode)} · </span>}<span className="font-mono text-xs">{form.morphCode}</span> · {form.count}× · <Link to={`/leitura?verso=${form.source.verseId}`} className="font-bold underline text-burgundy dark:text-gold" aria-label={`Abrir capítulo de ${form.source.label}`}>{form.source.label}</Link></li>;
}

function CorpusRecall({ forms }: { forms: VerbCorpusForm[] }) {
  const persons = presentPersons(forms);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState('');
  const [grade, setGrade] = useState<ReturnType<typeof gradeDeclension> | null>(null);
  const person = persons[step]!;
  const answers = [...new Set(forms.filter((form) => form.person === person).map((form) => form.surface))];
  const next = () => { setStep((step + 1) % persons.length); setAnswer(''); setGrade(null); };
  return <section className="rounded-xl border border-line p-3 space-y-3" aria-labelledby="verb-corpus-recall">
    <h4 id="verb-corpus-recall" className="font-bold">Praticar formas encontradas</h4>
    <p className="text-xs text-muted">Só aparecem pessoas com pelo menos uma forma nesta combinação. Escreva uma forma encontrada no corpus: outra forma válida que não consta aqui não pode ser avaliada.</p>
    <p className="text-xs font-bold text-muted">Pessoa {step + 1} de {persons.length}</p>
    <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); setGrade(gradeDeclension(answer, answers)); }}>
      <label className="block text-sm font-bold" htmlFor="verb-corpus-answer">Escreva uma forma para {VERB_PERSON_LABEL[person]}:</label>
      <div className="flex flex-wrap gap-2"><input className={`${field} flex-1`} id="verb-corpus-answer" lang="grc" value={answer} onChange={(event) => { setAnswer(event.target.value); setGrade(null); }} autoCapitalize="none" autoCorrect="off" /><button className={primary} type="submit">Verificar no corpus</button></div>
      <div role="status" className="text-sm">{grade === 'empty' && 'Escreva uma forma antes de verificar.'}{grade === 'exact' && <strong className="text-success">Forma encontrada nesta etiqueta do corpus.</strong>}{grade === 'diacritics' && <>Grafia próxima: reveja acentos e espíritos. Forma(s) encontrada(s): <span className="font-greek" lang="grc">{answers.join(' / ')}</span>.</>}{grade === 'wrong' && <>Não coincide com as formas encontradas nesta etiqueta; isso não prova que seja incorreta. Forma(s) encontrada(s): <span className="font-greek" lang="grc">{answers.join(' / ')}</span>.</>}</div>
      <button className={secondary} type="button" onClick={next}>{step + 1 === persons.length ? 'Recomeçar pessoas encontradas' : 'Próxima pessoa encontrada'}</button>
    </form>
  </section>;
}

function VerbResults({ strongs, forms, lexicon }: { strongs: string; forms: VerbCorpusForm[]; lexicon: VerbLexiconIndex }) {
  const groups = useMemo(() => corpusVerbGroups(forms), [forms]);
  const [group, setGroup] = useState(groups[0] ?? '');
  const selected = forms.filter((form) => form.group === group);
  const [showForms, setShowForms] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const finite = isFiniteVerbGroup(group);
  return <section className="space-y-4" aria-label="Formas do verbo selecionado">
    <div><h3 className="font-display text-xl font-bold"><span lang="grc" className="font-greek">{lexicon[strongs]?.l || 'Lema não disponível'}</span> · {strongs}</h3><p className="text-sm text-muted">{forms.reduce((total, form) => total + form.count, 0)} ocorrências verbais etiquetadas · {forms.length} pares distintos de forma e análise neste corpus. O mesmo Strong pode incluir variantes lexicais ou associações que requerem verificação.</p></div>
    <label htmlFor="verb-corpus-group" className="block text-sm font-bold">Escolha tempo, voz e modo atestados</label>
    <select id="verb-corpus-group" className={field} value={group} onChange={(event) => { setGroup(event.target.value); setShowForms(false); }}>{groups.map((item) => <option key={item} value={item}>{item === 'outros' ? 'Outras etiquetas' : verbGroupLabel(item)} · {item}</option>)}</select>
    {finite && presentPersons(selected).length > 0 && <CorpusRecall key={group} forms={selected} />}
    <button type="button" className={secondary} aria-expanded={showForms} onClick={() => setShowForms(!showForms)}>{showForms ? 'Ocultar formas atestadas' : 'Mostrar formas atestadas'}</button>
    {showForms && (finite ? <div className="grid gap-2 sm:grid-cols-2">{VERB_PERSONS.map((person) => {
      const items = selected.filter((form) => form.person === person);
      return <div className="rounded-xl border border-line p-3 min-w-0" key={person}><h4 className="text-xs font-bold uppercase text-muted">{VERB_PERSON_LABEL[person]}</h4>{items.length ? <ul className="space-y-1 mt-1">{items.map((form) => <FormEntry key={`${form.surface}-${form.morphCode}`} form={form} />)}</ul> : <p className="text-sm text-muted mt-1">Não encontrada nesta combinação do corpus.</p>}</div>;
    })}</div> : <ul className="space-y-2 rounded-xl border border-line p-3">{selected.map((form) => <FormEntry key={`${form.surface}-${form.morphCode}`} form={form} detail />)}</ul>)}
    <div className="space-y-3"><button type="button" className={secondary} aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>{showAll ? 'Ocultar tabela de todas as etiquetas' : 'Ver tabela de todas as etiquetas encontradas'}</button>
    {showAll && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><caption className="pb-2 text-left text-muted">Formas encontradas por tempo, voz e modo; a etiqueta identifica pessoa ou flexão quando aplicável. Combinações ausentes não estão representadas.</caption><thead><tr><th className="p-2">Tempo · voz · modo</th><th className="p-2">Pessoa / forma e referência</th></tr></thead><tbody>{groups.map(item => <tr key={item} className="border-t border-line align-top"><th scope="row" className="p-2 min-w-32">{item === 'outros' ? 'Outras etiquetas' : verbGroupLabel(item)}<span className="block font-mono text-xs font-normal">{item}</span></th><td className="p-2"><ul className="space-y-1">{forms.filter(form => form.group === item).map(form => <FormEntry key={`${form.surface}-${form.morphCode}`} form={form} detail />)}</ul></td></tr>)}</tbody></table></div>}</div>
    <p className="text-xs text-muted">As contagens são ocorrências do SBLGNT/MorphGNT por forma e etiqueta. A ligação abre o capítulo de um exemplo, não necessariamente o versículo em destaque. Ausência no corpus não significa forma impossível; as etiquetas não resolvem todas as ambiguidades ou interpretações.</p>
  </section>;
}

export function VerbCorpusExplorer({ initialQuery = '' }: { initialQuery?: string }) {
  const [data, setData] = useState<CorpusData | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [submitted, setSubmitted] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [directoryQuery, setDirectoryQuery] = useState('');
  const [page, setPage] = useState(0);
  const directory = useMemo(() => data ? corpusVerbDirectory(data.verses, data.lexicon) : [], [data]);
  const filtered = useMemo(() => filterCorpusVerbDirectory(directory, directoryQuery), [directory, directoryQuery]);
  const matches = useMemo(() => data && submitted ? findCorpusVerbs(submitted, data.verses, data.lexicon) : [], [data, submitted]);
  const forms = useMemo(() => data && selected ? collectCorpusVerbForms(selected, data.verses) : [], [data, selected]);
  const search = async () => {
    if (!query.trim()) { setSubmitted(''); setSelected(null); return; }
    setLoading(true); setError(false); setSelected(null);
    try { const corpus = data ?? await loadCorpus(); setData(corpus); setSubmitted(query.trim()); }
    catch { setSubmitted(''); setError(true); }
    finally { setLoading(false); }
  };
  return <Card className="p-4 sm:p-5 space-y-4" id="consulta-verbos">
    <div><h2 className="font-display text-2xl font-bold">Consultar e praticar verbos do NT</h2><p className="text-sm text-muted mt-1">Pesquise pelo lema grego, uma forma exata, transliteração do índice ou número Strong. A pesquisa ignora acentos; os resultados mantêm as grafias e análises distintas.</p></div>
    <p className="text-sm">A consulta mostra <strong>formas efetivamente etiquetadas no texto</strong>, não um conjugador completo. Para aprender também formas que não ocorrem no NT, é necessário consultar um paradigma fiável e os temas próprios do verbo.</p>
    <details className="rounded-xl border border-line p-3 text-sm"><summary className="cursor-pointer font-bold">Como abordar um verbo desconhecido?</summary><ol className="mt-2 ml-5 list-decimal space-y-1 text-muted"><li>Identifique o lema e procure as suas partes principais e padrões em recursos fiáveis: presente, futuro, aoristo e perfeito podem ter temas diferentes.</li><li>Observe tempo, modo, voz e, nas formas finitas, pessoa e número; compare terminações com modelos adequados.</li><li>Confira a forma e o contexto. Contrações, compostos, verbos em -μι e outras irregularidades não se resolvem acrescentando terminações ao lema.</li></ol><p className="text-xs text-muted mt-2">Esta consulta não fornece automaticamente todas as partes principais nem gera formas ausentes.</p></details>
    <div className="space-y-3"><button type="button" disabled={loading} className={secondary} aria-expanded={directoryOpen} onClick={() => { if (directoryOpen) { setDirectoryOpen(false); return; } setLoading(true); setError(false); void (data ? Promise.resolve(data) : loadCorpus()).then(corpus => { setData(corpus); setDirectoryOpen(true); }).catch(() => setError(true)).finally(() => setLoading(false)); }}> {directoryOpen ? 'Ocultar índice de verbos' : 'Abrir índice completo de verbos do NT'} </button>
    {directoryOpen && <section aria-label="Índice de verbos do NT" className="space-y-3"><p className="text-sm">{directory.length.toLocaleString('pt-PT')} associações Strong etiquetadas como verbais no corpus; uma associação não garante um lema independente. Selecione uma para consultar as formas.</p><label htmlFor="verb-directory-search" className="block text-sm font-bold">Filtrar índice por lema, transliteração ou Strong</label><input id="verb-directory-search" className={field} value={directoryQuery} onChange={event => { setDirectoryQuery(event.target.value); setPage(0); }} /><p role="status" className="text-xs text-muted">{filtered.length} resultados · página {Math.min(page + 1, Math.max(1, Math.ceil(filtered.length / 30)))} de {Math.max(1, Math.ceil(filtered.length / 30))}</p><div className="overflow-x-auto"><table className="w-full text-left text-sm"><caption className="sr-only">Associações verbais por Strong</caption><thead><tr><th className="p-2">Strong</th><th className="p-2">Lema no índice</th><th className="p-2">Ocorrências</th></tr></thead><tbody>{filtered.slice(page * 30, (page + 1) * 30).map(entry => <tr key={entry.strongs} className="border-t border-line"><td className="p-2"><button type="button" className="min-h-11 font-bold underline text-burgundy dark:text-gold" onClick={() => { setSelected(entry.strongs); setSubmitted(''); setDirectoryOpen(false); }}>{entry.strongs}</button></td><td className="p-2"><span lang="grc" className="font-greek text-lg">{entry.lemma || 'Sem lema no índice'}</span></td><td className="p-2">{entry.count}</td></tr>)}</tbody></table></div><div className="flex flex-wrap gap-2"><button className={secondary} type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Página anterior</button><button className={secondary} type="button" disabled={(page + 1) * 30 >= filtered.length} onClick={() => setPage(page + 1)}>Página seguinte</button></div></section>}</div>
    <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); void search(); }}><label htmlFor="verb-corpus-search" className="block text-sm font-bold">Lema, forma, transliteração ou Strong</label><div className="flex flex-wrap gap-2"><input id="verb-corpus-search" className={`${field} flex-1`} value={query} onChange={(event) => setQuery(event.target.value)} autoCapitalize="none" autoCorrect="off" placeholder="ex.: ἀγαπάω, ἔλαβον, lambano, G1510" /><button type="submit" disabled={loading} className={`${primary} disabled:opacity-50`}>{loading ? 'A consultar…' : 'Pesquisar verbo'}</button></div></form>
    {loading && <p role="status" className="text-sm text-muted">A abrir o corpus local…</p>}
    {error && <p role="alert" className="text-sm text-danger">Não foi possível carregar o corpus. Tente novamente.</p>}
    {submitted && !error && <section className="space-y-2"><h3 className="text-sm font-bold">{matches.length} {matches.length === 1 ? 'verbo encontrado' : 'verbos encontrados'} para «{submitted}»</h3>{matches.length === 0 ? <p className="text-sm text-muted">Nenhuma associação verbal encontrada. Experimente um lema, forma completa, transliteração exata ou Strong do NT. A ausência não demonstra que o verbo não exista.</p> : <div className="flex flex-wrap gap-2">{matches.map((id) => <button className={`${secondary} text-left`} type="button" key={id} aria-pressed={selected === id} onClick={() => setSelected(id)}><span lang="grc" className="font-greek text-lg">{data?.lexicon[id]?.l}</span> · {id}</button>)}</div>}</section>}
    {data && selected && <VerbResults key={selected} strongs={selected} forms={forms} lexicon={data.lexicon} />}
  </Card>;
}
