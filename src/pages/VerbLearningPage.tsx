import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Card, PageHeader, Pill } from '../components/ui/primitives';
import { getAcademyLessonById } from '../data/academy';
import { getVerbPractice, parseLessonReturn } from '../lib/academy/practiceIntegration';
import { VERB_LEARNING_STEPS, VERB_PARTS_OVERVIEW, type VerbLearningStep } from '../lib/verbLearningPath';

const primary = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold dark:bg-gold dark:text-navy';
const secondary = 'min-h-11 rounded-xl border border-line bg-card px-4 py-2 text-sm font-bold text-fg hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-50';

function LearningStep({ step, index, onNext }: { step: VerbLearningStep; index: number; onNext: () => void }) {
  const [selection, setSelection] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  return <Card className="p-4 sm:p-5 space-y-4">
    <div><p className="text-xs font-bold text-muted">Etapa {index + 1} de {VERB_LEARNING_STEPS.length}</p><h2 className="font-display text-2xl font-bold">{step.title}</h2><p className="text-sm font-semibold mt-1">{step.objective}</p></div>
    <p className="text-sm leading-relaxed">{step.explanation}</p>
    <p className="text-sm rounded-xl border border-gold/40 bg-gold/10 p-3"><strong>Atenção:</strong> {step.caution}</p>
    <div className="space-y-2">{step.examples.map((example) => <div key={`${example.verseId}-${example.surface}`} className="rounded-xl border border-line p-3"><p className="text-xs font-bold text-muted">{example.ref} · G{example.strongs}</p><p lang="grc" className="font-greek text-xl leading-relaxed break-words">{example.excerpt}</p><Link to={`/leitura?verso=${example.verseId}`} className="inline-flex min-h-10 items-center text-xs font-bold underline text-burgundy dark:text-gold">Abrir capítulo de {example.ref} →</Link></div>)}</div>
    <fieldset><legend className="text-sm font-bold mb-2">{step.question}</legend><div className="space-y-2">{step.choices.map((choice, i) => <label key={choice} className="flex min-h-11 items-center gap-2 rounded-lg border border-line p-2 text-sm"><input type="radio" name="verb-learning-answer" className="h-5 w-5 shrink-0 accent-burgundy" checked={selection === i} onChange={() => { setSelection(i); setChecked(false); }} />{choice}</label>)}</div></fieldset>
    <div className="flex flex-wrap gap-2"><button type="button" className={primary} onClick={() => setChecked(true)}>Verificar resposta</button><button type="button" className={secondary} onClick={onNext}>{index + 1 === VERB_LEARNING_STEPS.length ? 'Recomeçar guia' : 'Próxima etapa'}</button></div>
    <div role="status" className="text-sm" aria-live="polite">{checked && (selection === null ? 'Escolha uma resposta.' : <><strong>{selection === step.correct ? 'Correto!' : 'Reveja a questão.'}</strong> {step.feedback} <span className="text-muted">{step.examples.map((example) => `${example.ref}: ${example.morphCode}`).join(' · ')}</span></>)}</div>
    <div className="flex flex-wrap gap-x-5"><Link className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold" to={`/academia/${step.lessonId}/exposicao`}>Estudar a lição relacionada →</Link><Link className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold" to={step.workshopStrong ? `/treino/verbos?strongs=${step.workshopStrong}&grupo=${step.workshopGroup ?? 'PAI'}` : `/treino/verbos?modelo=${step.workshopModel}`}>Praticar na oficina →</Link></div>
  </Card>;
}

export default function VerbLearningPage() {
  const [params] = useSearchParams();
  const requested = VERB_LEARNING_STEPS.findIndex((step) => step.id === params.get('passo'));
  const [index, setIndex] = useState(requested >= 0 ? requested : 0);
  const returnTarget = parseLessonReturn(params.get('retomar'));
  const lesson = returnTarget && getAcademyLessonById(returnTarget.lessonId);
  const validReturn = returnTarget && lesson && getVerbPractice(lesson, returnTarget.block) ? returnTarget : null;
  const step = VERB_LEARNING_STEPS[index]!;
  return <div className="space-y-5 min-w-0">
    <Link to="/treino/verbos" className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-burgundy dark:text-gold"><ArrowLeft className="h-4 w-4" /> Voltar à oficina de verbos</Link>
    <PageHeader eyebrow="Oficina · estudo orientado" title="Como estudar as formas verbais" subtitle="Um guia para reconhecer pessoas, comparar temas e interpretar formas no contexto." right={<Pill tone="gold"><BookOpen className="h-3 w-3" /> Grego koiné</Pill>} />
    {validReturn && <Link to={`/academia/${validReturn.lessonId}/${validReturn.block}`} className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">← Voltar ao bloco da lição</Link>}
    <Card className="p-4 text-sm space-y-2"><p className="font-bold">O que são partes principais?</p><p>São formas de referência usadas em muitos léxicos para apresentar temas de um verbo. A lista tradicional muitas vezes reúne: {VERB_PARTS_OVERVIEW.join('; ')}. O formato e as formas citadas podem variar conforme o léxico.</p><p className="text-muted">Nem todo verbo tem ou usa as seis formas, e uma ausência no NT não prova impossibilidade. Este guia não fornece uma lista completa nem gera formas para qualquer verbo. As lições e o piloto continuam em revisão especializada.</p></Card>
    <nav aria-label="Etapas do guia verbal" className="flex flex-wrap gap-2">{VERB_LEARNING_STEPS.map((item, i) => <button key={item.id} type="button" className={`${secondary} ${i === index ? 'border-gold ring-2 ring-gold' : ''}`} aria-current={i === index ? 'step' : undefined} onClick={() => setIndex(i)}>{i + 1} · {item.title}</button>)}</nav>
    <LearningStep key={step.id} step={step} index={index} onNext={() => setIndex((index + 1) % VERB_LEARNING_STEPS.length)} />
    <p className="text-xs text-muted">Atividade opcional de sessão: não grava respostas, não altera SM-2, competências, XP ou conclusão. Abrir uma referência leva ao capítulo; localize o versículo.</p>
  </div>;
}
