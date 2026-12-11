import { useState } from 'react';
import { Link } from 'react-router';
import { Card } from '../ui/primitives';
import { CASE_LABEL, gradeDeclension } from '../../lib/declension';
import { AGREEMENT_CASES, AGREEMENT_CONTEXT_QUESTIONS, AGREEMENT_TABLES, GENDER_LABEL, GENDERS, NUMBER_LABEL, SYNCRETISM_QUESTIONS, analyzeModelForm, sameAnalyses, type AgreementAnalysis, type AgreementModelId, type Gender } from '../../lib/nominalAgreement';
import { getBookByOrder } from '../../data/ntBooks';

const secondary = 'min-h-11 rounded-xl border border-line bg-card px-4 py-2 text-sm font-bold text-fg hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';
const primary = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';
const field = 'min-h-11 rounded-xl border border-line bg-card px-3 py-2 text-fg focus-visible:outline-2 focus-visible:outline-gold';
const labelAnalysis = (code: AgreementAnalysis) => `${CASE_LABEL[code[0] as keyof typeof CASE_LABEL]} · ${NUMBER_LABEL[code[1] as 'S' | 'P']} · ${GENDER_LABEL[code[2] as Gender]}`;

function AgreementModels() {
  const [model, setModel] = useState<AgreementModelId>('article');
  const [gender, setGender] = useState<Gender>('M');
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState('');
  const [grade, setGrade] = useState<ReturnType<typeof gradeDeclension> | null>(null);
  const [showTable, setShowTable] = useState(false);
  const total = model === 'article' ? 8 : 10;
  const caseCode = AGREEMENT_CASES[Math.floor(step / 2)]!;
  const number = step % 2 === 0 ? 'S' : 'P';
  const expected = AGREEMENT_TABLES[model][caseCode]![number][gender];
  const reset = () => { setStep(0); setAnswer(''); setGrade(null); setShowTable(false); };
  return <section className="space-y-3" aria-labelledby="agreement-model-title">
    <h3 id="agreement-model-title" className="text-lg font-bold">Artigo e adjetivo em três géneros</h3>
    <p className="text-sm text-muted">Modelos didáticos: artigo definido e ἀγαθός, ἀγαθή, ἀγαθόν («bom»). Escolha um género para comparar singular e plural. No texto, o acento final agudo pode passar a grave.</p>
    <div className="flex flex-wrap gap-3"><label className="flex flex-col text-sm font-bold gap-1">Paradigma<select aria-label="Paradigma de concordância" className={field} value={model} onChange={(e) => { setModel(e.target.value as AgreementModelId); reset(); }}><option value="article">Artigo ὁ, ἡ, τό</option><option value="agathos">Adjetivo ἀγαθός</option></select></label>
      <label className="flex flex-col text-sm font-bold gap-1">Género<select aria-label="Género do paradigma" className={field} value={gender} onChange={(e) => { setGender(e.target.value as Gender); reset(); }}>{GENDERS.map((g) => <option value={g} key={g}>{GENDER_LABEL[g]}</option>)}</select></label></div>
    <form className="space-y-2 rounded-xl border border-line p-3" onSubmit={(e) => { e.preventDefault(); setGrade(gradeDeclension(answer, [expected])); }}>
      <p className="text-xs font-bold text-muted">Produção · célula {step + 1} de {total}</p>
      <label htmlFor="agreement-answer" className="block text-sm font-bold">Escreva {CASE_LABEL[caseCode].toLowerCase()} {NUMBER_LABEL[number]} {GENDER_LABEL[gender]} de <span lang="grc" className="font-greek text-lg">{model === 'article' ? 'ὁ, ἡ, τό' : 'ἀγαθός, ἀγαθή, ἀγαθόν'}</span></label>
      <div className="flex flex-wrap gap-2"><input id="agreement-answer" lang="grc" autoCapitalize="none" autoCorrect="off" className={`${field} min-w-0 flex-1`} value={answer} onChange={(e) => { setAnswer(e.target.value); setGrade(null); }} placeholder="Forma grega" /><button className={primary} type="submit">Verificar forma</button></div>
      <div aria-live="polite" className="text-sm">{grade === 'empty' && <p>Escreva uma forma antes de verificar.</p>}{grade === 'exact' && <p className="font-bold text-success">Correto! {expected}</p>}{grade === 'diacritics' && <p>Reveja acento, espírito, iota subscrito ou grafia: <span lang="grc" className="font-greek font-bold text-lg">{expected}</span>.</p>}{grade === 'wrong' && <p>Compare com a forma do modelo: <span lang="grc" className="font-greek font-bold text-lg">{expected}</span>.</p>}</div>
      <button type="button" className={secondary} onClick={() => { setStep((step + 1) % total); setAnswer(''); setGrade(null); }}>{step === total - 1 ? 'Recomeçar produção' : 'Próxima forma'}</button>
    </form>
    <button type="button" className={secondary} aria-expanded={showTable} onClick={() => setShowTable(!showTable)}>{showTable ? 'Ocultar quadro de concordância' : 'Mostrar quadro de concordância'}</button>
    {showTable && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><caption className="text-left text-muted pb-2">{model === 'article' ? 'Artigo definido' : 'Adjetivo ἀγαθός'} · {GENDER_LABEL[gender]} · formas paradigmáticas</caption><thead><tr><th className="p-2">Caso</th><th className="p-2">Singular</th><th className="p-2">Plural</th></tr></thead><tbody>{AGREEMENT_CASES.map((c) => <tr key={c} className="border-t border-line"><th scope="row" className="p-2">{CASE_LABEL[c]}</th>{(['S', 'P'] as const).map((n) => <td className="p-2 font-greek text-lg" lang="grc" key={n}>{AGREEMENT_TABLES[model][c]?.[n][gender] ?? '—'}</td>)}</tr>)}</tbody></table></div>}
    <p className="text-xs text-muted">O artigo não tem vocativo produtivo neste quadro. ὦ é uma partícula de chamamento, não uma forma do artigo. Os paradigmas não garantem que todas as células ocorram no NT.</p>
    <Link to={`/academia/${model === 'article' ? 'gr102-u1-l1' : 'gr102-u1-l2'}`} className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">Rever a lição na Academia →</Link>
  </section>;
}

function SyncretismTrainer() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<AgreementAnalysis[]>([]);
  const [checked, setChecked] = useState(false);
  const q = SYNCRETISM_QUESTIONS[index]!;
  const correct = analyzeModelForm(q.model, q.form);
  const valid = sameAnalyses(selected, correct);
  const toggle = (code: AgreementAnalysis) => { setSelected((prior) => prior.includes(code) ? prior.filter((x) => x !== code) : [...prior, code]); setChecked(false); };
  const next = () => { setIndex((index + 1) % SYNCRETISM_QUESTIONS.length); setSelected([]); setChecked(false); };
  return <section className="space-y-3 rounded-xl border border-line bg-card-alt/25 p-4" aria-labelledby="syncretism-title">
    <h3 className="text-lg font-bold" id="syncretism-title">Uma forma, várias análises</h3>
    <p className="text-sm text-muted">Selecione <strong>todas</strong> as análises possíveis no paradigma indicado, antes de usar o contexto. São formas de dicionário; não incluem outros lemas ou variações de acento.</p>
    <p className="text-xs font-bold text-muted">Questão {index + 1} de {SYNCRETISM_QUESTIONS.length} · {q.model === 'article' ? 'Artigo' : 'Adjetivo ἀγαθός'}</p>
    <fieldset><legend className="font-bold mb-2">Como pode ser analisada <span lang="grc" className="font-greek text-2xl">{q.form}</span>?</legend><div className="grid gap-2 sm:grid-cols-2">{q.choices.map((choice) => <label key={choice} className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-card p-2 text-sm"><input type="checkbox" checked={selected.includes(choice)} onChange={() => toggle(choice)} className="h-5 w-5 shrink-0 accent-burgundy" />{labelAnalysis(choice)}</label>)}</div></fieldset>
    <div className="flex flex-wrap gap-2"><button type="button" className={primary} onClick={() => setChecked(true)}>Verificar análises</button><button type="button" className={secondary} onClick={next}>{index === SYNCRETISM_QUESTIONS.length - 1 ? 'Recomeçar análises' : 'Próxima análise'}</button></div>
    <div aria-live="polite" className="text-sm">{checked && (selected.length === 0 ? <p>Selecione pelo menos uma análise.</p> : <p><strong>{valid ? 'Correto!' : 'Reveja as possibilidades.'}</strong> {q.explanation} No modelo: {correct.map(labelAnalysis).join('; ')}.</p>)}</div>
  </section>;
}

function ContextTrainer() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const q = AGREEMENT_CONTEXT_QUESTIONS[index]!;
  const book = getBookByOrder(q.bookOrder);
  const next = () => { setIndex((index + 1) % AGREEMENT_CONTEXT_QUESTIONS.length); setSelected(null); setChecked(false); };
  return <section className="space-y-3 rounded-xl border border-line bg-card-alt/25 p-4" aria-labelledby="agreement-context-title">
    <h3 className="text-lg font-bold" id="agreement-context-title">Concordância em contexto</h3>
    <p className="text-sm text-muted">Compare género, número e caso, não apenas a semelhança das terminações. A análise segue a etiqueta do corpus neste versículo.</p>
    <p className="text-xs font-bold text-muted">Questão {index + 1} de {AGREEMENT_CONTEXT_QUESTIONS.length} · {q.ref}</p>
    <p className="font-greek text-2xl break-words" lang="grc">{q.phrase}</p>
    <fieldset><legend className="font-bold text-sm mb-2">{q.question}</legend><div className="space-y-2">{q.choices.map((choice, i) => <label key={choice} className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-card p-2 text-sm"><input type="radio" name="agreement-context" checked={selected === i} onChange={() => { setSelected(i); setChecked(false); }} className="h-5 w-5 shrink-0 accent-burgundy" />{choice}</label>)}</div></fieldset>
    <div className="flex flex-wrap gap-2"><button type="button" className={primary} onClick={() => setChecked(true)}>Verificar contexto</button><button type="button" className={secondary} onClick={next}>{index === AGREEMENT_CONTEXT_QUESTIONS.length - 1 ? 'Recomeçar contextos' : 'Próximo contexto'}</button></div>
    <div aria-live="polite" className="text-sm">{checked && (selected === null ? <p>Escolha uma resposta.</p> : <p><strong>{selected === q.correct ? 'Correto!' : `Reveja: ${q.choices[q.correct]}.`}</strong> {q.explanation}</p>)}</div>
    {book && <Link className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold" to={`/leitura?verso=${book.code}.${q.chapter}.${q.verse}`}>Abrir capítulo de {q.ref} →</Link>}
  </section>;
}

export function AgreementWorkshop() {
  return <Card className="p-4 sm:p-5 space-y-5"><div><h2 className="font-display text-2xl font-bold">3 · Artigo, adjetivo e concordância</h2><p className="text-sm text-muted mt-1">Amplie os modelos para três géneros e descubra como a frase ajuda a resolver ambiguidades.</p></div><AgreementModels /><SyncretismTrainer /><ContextTrainer /><p className="text-xs text-muted">Treino de sessão, sem pontuação de domínio ou registo SM-2. Outros adjetivos, pronomes e particípios têm paradigmas próprios.</p></Card>;
}
