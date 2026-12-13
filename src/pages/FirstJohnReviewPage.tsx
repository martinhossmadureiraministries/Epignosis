import { useState } from 'react';
import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';
import { ONE_JOHN_REVIEW, ONE_JOHN_REVIEW_2, ONE_JOHN_REVIEW_3, ONE_JOHN_REVIEW_4, ONE_JOHN_REVIEW_5, ONE_JOHN_REVIEW_6 } from '../data/letters/oneJohnReview';

const mapPath = '/academia/cartas/1joao';
const primary = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white dark:bg-gold dark:text-navy';
const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';
export default function FirstJohnReviewPage({ part = 1 }: { part?: 1 | 2 | 3 | 4 | 5 | 6 }) {
  const questions = part === 1 ? ONE_JOHN_REVIEW : part === 2 ? ONE_JOHN_REVIEW_2 : part === 3 ? ONE_JOHN_REVIEW_3 : part === 4 ? ONE_JOHN_REVIEW_4 : part === 5 ? ONE_JOHN_REVIEW_5 : ONE_JOHN_REVIEW_6;
  const returnQuery = `?${new URLSearchParams({ retomar: `${mapPath}/revisao${part}` }).toString()}`;
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [notice, setNotice] = useState('');
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = questions[index]!;
  const check = () => {
    if (selected === null) { setNotice('Escolha uma resposta antes de verificar.'); return; }
    setNotice(''); setChecked(true);
    if (selected === question.correct) setScore(value => value + 1);
  };
  const next = () => {
    if (index + 1 === questions.length) { setFinished(true); return; }
    setIndex(value => value + 1); setSelected(null); setChecked(false); setNotice('');
  };
  const restart = () => { setIndex(0); setSelected(null); setChecked(false); setNotice(''); setScore(0); setFinished(false); };
  return <div className="space-y-5 min-w-0">
    <PageHeader backTo={mapPath} eyebrow="Academia · pausa de consolidação" title={part === 1 ? "Desafio · 1 João 1" : part === 2 ? "Desafio · 1 João 2:1–11" : part === 3 ? "Desafio · 1 João 2:12–29" : part === 4 ? "Desafio · 1 João 3" : part === 5 ? "Desafio · 1 João 4" : "Desafio · 1 João 5"} subtitle="Reveja formas e relações em seis citações antes de continuar, ou avance quando quiser." right={<Pill tone="gold">Em revisão</Pill>} />
    <Link className={link} to={mapPath}>← Voltar ao mapa de 1 João</Link>
    <Card className="p-4 sm:p-5 space-y-4">
      {!finished ? <><p className="text-sm font-bold">Questão {index + 1} de {questions.length} · {question.ref}</p><p lang="grc" className="font-greek text-2xl leading-relaxed break-words">{question.greek}</p><fieldset disabled={checked}><legend className="font-bold text-sm">{question.question}</legend>{question.options.map((option, i) => <label key={option} className="flex gap-2 items-center min-h-11 text-sm"><input type="radio" name="review-1john" value={i} checked={selected === i} onChange={() => { setSelected(i); setNotice(''); }} />{option}</label>)}</fieldset>
        {!checked ? <button type="button" className={primary} onClick={check}>Verificar resposta</button> : <button type="button" className={primary} onClick={next}>{index + 1 === questions.length ? 'Ver resultado' : 'Próxima questão'}</button>}
        <p role="status" className="text-sm">{notice || (checked ? `${selected === question.correct ? 'Correto!' : 'Ainda não.'} ${question.feedback}` : '')}</p></> : <><h2 className="font-display text-2xl font-bold">Revisão concluída nesta sessão</h2><p role="status">{score} de {questions.length} respostas certas na primeira tentativa.</p><p className="text-sm">Use o resultado para escolher o que rever, não como medida de domínio. Pode jogar novamente ou continuar a carta.</p><button type="button" className={primary} onClick={restart}>Jogar novamente</button></>}
      <p className="text-xs text-muted">Prática opcional de sessão: ao sair ou recarregar, o desafio recomeça. Não guarda respostas nem altera XP, lições, cartões SM-2 ou rascunhos.</p>
    </Card>
    <Card className="p-4 sm:p-5 space-y-2"><h2 className="font-display text-xl font-bold">Rever na Academia</h2><p className="text-sm">Abra as mesmas lições por assunto e regresse a esta revisão.</p><div className="flex flex-col items-start"><Link className={link} to={`/academia/gr201-u1-l1/exposicao${returnQuery}`}>Pessoa, modo e condições · GR201 1.1 →</Link><Link className={link} to={`/academia/gr201-u1-l2/exposicao${returnQuery}`}>Imperfeito e perfeito · GR201 1.2 →</Link>{(part === 4 || part === 5) && <Link className={link} to={`/academia/gr201-u1-l1/workbook${returnQuery}`}>Exercícios sobre amor em contexto · GR201 1.1 →</Link>}</div></Card>
    <Link className={link} to={`${mapPath}/vocabulario`}>Explorar vocabulário contextual dos cinco capítulos →</Link>
    <div className="flex flex-wrap gap-x-6"><Link className={link} to={`${mapPath}/${part === 1 ? 'confissao' : part === 2 ? 'mandamento' : part === 3 ? 'permanecer' : part === 4 ? 'confianca' : part === 5 ? 'permanecer-amor' : 'final'}`}>← {part === 1 ? 'Rever 1 João 1:8–10' : part === 2 ? 'Rever 1 João 2:7–11' : part === 3 ? 'Rever 1 João 2:24–29' : part === 4 ? 'Rever 1 João 3:19–24' : part === 5 ? 'Rever 1 João 4:13–21' : 'Rever 1 João 5:13–21'}</Link><Link className={link} to={part === 6 ? '/academia/cartas/3joao' : `${mapPath}/${part === 1 ? 'conhecer' : part === 2 ? 'mundo' : part === 3 ? 'filhos' : part === 4 ? 'espiritos' : 'fe'}`}>{part === 1 ? 'Continuar para 1 João 2:1–6' : part === 2 ? 'Continuar para 1 João 2:12–17' : part === 3 ? 'Continuar para 1 João 3:1–3' : part === 4 ? 'Continuar para 1 João 4:1–6' : part === 5 ? 'Continuar para 1 João 5:1–5' : 'Continuar para 3 João'} →</Link></div>
  </div>;
}
