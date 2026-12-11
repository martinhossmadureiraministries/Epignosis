import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Card, PageHeader, Pill } from '../components/ui/primitives';
import { VerbCorpusExplorer } from '../components/verb/VerbCorpusExplorer';
import { ConjugationPilot } from '../components/verb/ConjugationPilot';
import { getAcademyLessonById } from '../data/academy';
import { parseLessonReturn } from '../lib/academy/practiceIntegration';
import { gradeDeclension } from '../lib/declension';
import { resolveLetterReturn } from '../lib/letterRoutes';
import { VERB_CONTEXT_QUESTIONS, VERB_MODELS, VERB_PERSON_LABEL, VERB_PERSONS, personsForModelForm, sameVerbPersons, type VerbModel, type VerbPerson } from '../lib/verbWorkshop';

const primary = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold dark:bg-gold dark:text-navy';
const secondary = 'min-h-11 rounded-xl border border-line bg-card px-4 py-2 text-sm font-bold text-fg hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';
const field = 'min-h-11 w-full min-w-0 rounded-xl border border-line bg-card px-3 py-2 text-fg focus-visible:outline-2 focus-visible:outline-gold';

function ParadigmPractice({ model }: { model: VerbModel }) {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState('');
  const [grade, setGrade] = useState<ReturnType<typeof gradeDeclension> | null>(null);
  const [showTable, setShowTable] = useState(false);
  const person = VERB_PERSONS[step]!;
  const answers = model.cells[person];
  const next = () => { setStep((step + 1) % VERB_PERSONS.length); setAnswer(''); setGrade(null); };
  return <Card className="p-4 sm:p-5 space-y-4">
    <div><h2 className="font-display text-2xl font-bold">1 · Produzir o paradigma</h2><p className="text-sm text-muted mt-1">Complete as seis pessoas do modelo selecionado. Aceitam-se apenas as variantes aqui apresentadas; outros verbos podem seguir padrões diferentes.</p></div>
    <p className="text-sm">{model.clue}</p>
    <form className="space-y-3 rounded-xl border border-line p-3" onSubmit={(event) => { event.preventDefault(); setGrade(gradeDeclension(answer, answers)); }}>
      <p className="text-xs font-bold text-muted">Forma {step + 1} de 6 · {model.title}</p>
      <label htmlFor="verb-answer" className="block text-sm font-bold">Escreva a {VERB_PERSON_LABEL[person]}:</label>
      <div className="flex flex-wrap gap-2"><input id="verb-answer" lang="grc" autoCapitalize="none" autoCorrect="off" className={`${field} flex-1`} value={answer} onChange={(event) => { setAnswer(event.target.value); setGrade(null); }} placeholder="Forma grega" /><button type="submit" className={primary}>Verificar forma</button></div>
      <div role="status" className="text-sm">{grade === 'empty' && 'Escreva uma forma antes de verificar.'}{grade === 'exact' && <strong className="text-success">Correto! {answers.join(' / ')}</strong>}{grade === 'diacritics' && <>Reveja os acentos ou espíritos: <strong lang="grc" className="font-greek text-lg">{answers.join(' / ')}</strong>.</>}{grade === 'wrong' && <>Compare com o modelo: <strong lang="grc" className="font-greek text-lg">{answers.join(' / ')}</strong>.</>}</div>
      <button type="button" className={secondary} onClick={next}>{step === 5 ? 'Recomeçar produção' : 'Próxima pessoa'}</button>
    </form>
    <button type="button" className={secondary} aria-expanded={showTable} onClick={() => setShowTable(!showTable)}>{showTable ? 'Ocultar paradigma' : 'Mostrar paradigma'}</button>
    {showTable && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><caption className="text-left pb-2 text-muted">{model.title} · modelo didático</caption><thead><tr><th className="p-2">Pessoa</th><th className="p-2">Singular</th><th className="p-2">Plural</th></tr></thead><tbody>{([1, 2, 3] as const).map((n) => <tr className="border-t border-line" key={n}><th scope="row" className="p-2">{n}.ª</th>{(['S', 'P'] as const).map((number) => <td key={number} className="font-greek text-lg p-2" lang="grc">{model.cells[`${n}${number}`].join(' / ')}</td>)}</tr>)}</tbody></table></div>}
  </Card>;
}

function RecognitionPractice({ model }: { model: VerbModel }) {
  const [step, setStep] = useState(0);
  const [selection, setSelection] = useState<VerbPerson[]>([]);
  const [checked, setChecked] = useState(false);
  const form = model.cells[VERB_PERSONS[step]!]![0]!;
  const correct = personsForModelForm(model, form);
  const toggle = (person: VerbPerson) => { setSelection((previous) => previous.includes(person) ? previous.filter((p) => p !== person) : [...previous, person]); setChecked(false); };
  const next = () => { setStep((step + 1) % VERB_PERSONS.length); setSelection([]); setChecked(false); };
  return <Card className="p-4 sm:p-5 space-y-3">
    <h2 className="font-display text-2xl font-bold">2 · Reconhecer pessoas possíveis</h2>
    <p className="text-sm text-muted">Considere apenas o paradigma selecionado. Fora dele, uma forma pode ter outras análises; procure o lema e o contexto antes de decidir.</p>
    <p className="text-xs font-bold text-muted">Forma {step + 1} de 6 · {model.title}</p>
    <fieldset><legend className="text-sm font-bold mb-2">Selecione todas as pessoas possíveis de <span lang="grc" className="font-greek text-xl">{form}</span> neste modelo:</legend><div className="grid gap-2 sm:grid-cols-2">{VERB_PERSONS.map((p) => <label key={p} className="flex min-h-11 items-center gap-2 rounded-lg border border-line p-2 text-sm"><input type="checkbox" className="h-5 w-5 shrink-0 accent-burgundy" checked={selection.includes(p)} onChange={() => toggle(p)} />{VERB_PERSON_LABEL[p]}</label>)}</div></fieldset>
    <div className="flex flex-wrap gap-2"><button type="button" className={primary} onClick={() => setChecked(true)}>Verificar pessoas</button><button type="button" className={secondary} onClick={next}>{step === 5 ? 'Recomeçar reconhecimento' : 'Próxima forma'}</button></div>
    <div role="status" className="text-sm">{checked && (selection.length === 0 ? 'Selecione pelo menos uma pessoa.' : <><strong>{sameVerbPersons(selection, correct) ? 'Correto!' : 'Reveja as possibilidades.'}</strong> Neste modelo: {correct.map((p) => VERB_PERSON_LABEL[p]).join(' e ')}.{correct.length > 1 && ' A frase pode ajudar a escolher.'}</>)}</div>
  </Card>;
}

function ContextPractice({ model }: { model: VerbModel }) {
  const question = VERB_CONTEXT_QUESTIONS.find((item) => item.lessonId === model.lessonId)!;
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  return <Card className="p-4 sm:p-5 space-y-3">
    <h2 className="font-display text-2xl font-bold">3 · Ler no contexto</h2>
    <p className="text-sm text-muted">Um exemplo da lição relacionada, com a análise do SBLGNT/MorphGNT. O verbo citado pode ter outro lema e outro padrão que o modelo acima.</p>
    <p className="text-xs font-bold text-muted">{question.ref} · G{question.strongs}</p>
    <p lang="grc" className="font-greek text-xl leading-relaxed break-words">{question.excerpt}</p>
    <fieldset><legend className="text-sm font-bold mb-2">{question.prompt}</legend><div className="space-y-2">{question.choices.map((choice, index) => <label key={choice} className="flex min-h-11 items-center gap-2 rounded-lg border border-line p-2 text-sm"><input type="radio" name="verb-context" className="h-5 w-5 shrink-0 accent-burgundy" checked={selected === index} onChange={() => { setSelected(index); setChecked(false); }} />{choice}</label>)}</div></fieldset>
    <button type="button" className={primary} onClick={() => setChecked(true)}>Verificar contexto</button>
    <div role="status" className="text-sm">{checked && (selected === null ? 'Escolha uma resposta.' : <><strong>{selected === question.correct ? 'Correto!' : 'Reveja a frase.'}</strong> {question.explanation} Etiqueta do corpus: <span className="font-mono">{question.morphCode}</span>.</>)}</div>
    <div className="flex flex-wrap gap-x-5"><Link to={`/leitura?verso=${question.verseId}`} className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">Abrir capítulo em {question.ref} →</Link><Link to={`/academia/${model.lessonId}/analise`} className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">Rever análise na Academia →</Link></div>
    <p className="text-xs text-muted">A leitura abre o capítulo; localize o versículo. As etiquetas descrevem o corpus, não todas as interpretações possíveis.</p>
  </Card>;
}

export default function VerbWorkshopPage() {
  const [params] = useSearchParams();
  const requested = VERB_MODELS.find((model) => model.id === params.get('modelo'));
  const [modelId, setModelId] = useState(requested?.id ?? VERB_MODELS[0]!.id);
  const model = VERB_MODELS.find((item) => item.id === modelId)!;
  const returnToLetter = resolveLetterReturn(params.get('retomar'));
  const returnTarget = parseLessonReturn(params.get('retomar'));
  const returnLesson = returnTarget && getAcademyLessonById(returnTarget.lessonId);
  const validReturn = returnTarget && returnLesson && VERB_MODELS.some((item) => item.lessonId === returnLesson.id) ? returnTarget : null;
  return <div className="space-y-5 min-w-0">
    <Link to="/treino" className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-burgundy dark:text-gold"><ArrowLeft className="h-4 w-4" /> Voltar ao treino</Link>
    <PageHeader eyebrow="Morfologia · Academia GR201" title="Oficina de Verbos" subtitle="Produza paradigmas, reconheça pessoas possíveis e procure pistas no texto do Novo Testamento." right={<Pill tone="gold"><BookOpen className="h-3 w-3" /> Grego koiné</Pill>} />
    {returnToLetter && <Link to={returnToLetter.path} className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">← Voltar ao estudo de {returnToLetter.label}</Link>}
    {validReturn && <div className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm"><Link to={`/academia/${validReturn.lessonId}/${validReturn.block}`} className="inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold">← Voltar ao bloco da lição</Link></div>}
    <Card className="p-4 text-sm space-y-2"><p className="font-bold">Prática complementar, sem conclusão automática</p><p>Estes modelos didáticos cobrem formas selecionadas do indicativo: não geram a conjugação de qualquer verbo nem representam todos os modos, tempos, vozes ou variantes. As práticas são de sessão; não alteram cartões, XP, competências ou conclusão da Academia.</p><p className="text-muted">GR201 e estes materiais continuam em revisão especializada. A etiqueta morfológica não determina sozinha a tradução ou a duração de uma ação.</p></Card>
    <Card className="p-4 space-y-2"><h2 className="font-display text-xl font-bold">Aprender a conjugar passo a passo</h2><p className="text-sm text-muted">Estude pessoas, mudança de tema, ambiguidade, partes principais e voz com exemplos do NT.</p><Link className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold" to="/treino/verbos/temas">Abrir guia das formas verbais →</Link></Card>
    <ConjugationPilot workshopModel={requested?.id} initialStrong={params.get('strongs') ?? undefined} initialGroup={params.get('grupo') ?? undefined} />
    <VerbCorpusExplorer initialQuery={params.get('strongs') ?? ''} />
    <Card className="p-4 space-y-2"><label htmlFor="verb-model" className="block text-sm font-bold">Escolha o paradigma</label><select id="verb-model" className={field} value={modelId} onChange={(event) => setModelId(event.target.value)}>{VERB_MODELS.map((item) => <option value={item.id} key={item.id}>{item.title} · GR201 1.{item.lessonId.split('-l')[1]}</option>)}</select><p className="text-xs text-muted">Mudar de paradigma reinicia os exercícios desta sessão.</p></Card>
    <div key={model.id} className="space-y-5"><ParadigmPractice model={model} /><RecognitionPractice model={model} /><ContextPractice model={model} /></div>
  </div>;
}
