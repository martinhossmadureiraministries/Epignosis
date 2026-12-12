import { useState } from 'react';
import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';
import { THREE_JOHN_REVIEW as questions } from '../data/letters/threeJohnReview';

const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';
const primary = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white dark:bg-gold dark:text-navy';
const map = '/academia/cartas/3joao';
const returnQuery = `?${new URLSearchParams({ retomar: `${map}/revisao` })}`;
export default function ThirdJohnReviewPage() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [notice, setNotice] = useState('');
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = questions[index]!;
  const check = () => {
    if (answer === null) { setNotice('Escolha uma resposta antes de verificar.'); return; }
    setNotice(''); setChecked(true); if (answer === question.correct) setScore(value => value + 1);
  };
  const next = () => {
    if (index + 1 === questions.length) { setFinished(true); return; }
    setIndex(value => value + 1); setAnswer(null); setChecked(false); setNotice('');
  };
  const restart = () => { setIndex(0); setAnswer(null); setChecked(false); setNotice(''); setScore(0); setFinished(false); };
  return <div className="space-y-5 min-w-0">
    <PageHeader backTo={map} eyebrow="Academia · pausa de consolidação" title="Desafio · 3 João" subtitle="Reveja formas em seis citações ou avance quando quiser." right={<Pill tone="gold">Em revisão</Pill>} />
    <Link className={link} to={map}>← Voltar ao mapa de 3 João</Link>
    <Card className="p-4 sm:p-5 space-y-4">
      {!finished ? <><p className="text-sm font-bold">Questão {index + 1} de {questions.length} · 3 Jo 1:{question.verseId.split('.')[2]}</p><p lang="grc" className="font-greek text-2xl leading-relaxed break-words">{question.greek}</p><fieldset disabled={checked}><legend className="font-bold text-sm">{question.question}</legend>{question.options.map((option, i) => <label key={option} className="flex gap-2 items-center min-h-11 text-sm"><input type="radio" name="review-3john" checked={answer === i} onChange={() => { setAnswer(i); setNotice(''); }} />{option}</label>)}</fieldset>{!checked ? <button type="button" className={primary} onClick={check}>Verificar resposta</button> : <button type="button" className={primary} onClick={next}>{index + 1 === questions.length ? 'Ver resultado' : 'Próxima questão'}</button>}<p role="status" className="text-sm">{notice || (checked ? `${answer === question.correct ? 'Correto!' : 'Ainda não.'} ${question.feedback}` : '')}</p></> : <><h2 className="font-display text-2xl font-bold">Revisão concluída nesta sessão</h2><p role="status">{score} de {questions.length} respostas certas na primeira tentativa.</p><p className="text-sm">O resultado não mede domínio; releia a carta ou continue.</p><button type="button" className={primary} onClick={restart}>Jogar novamente</button></>}
      <p className="text-xs text-muted">Prática opcional de sessão: ao sair ou recarregar, recomeça. Não grava respostas nem altera XP, lições, cartões SM-2 ou rascunhos.</p>
    </Card>
    <Card className="p-4 sm:p-5 space-y-2"><h2 className="font-display text-xl font-bold">Rever na Academia</h2><p className="text-sm">As mesmas lições por assunto, com retorno a esta revisão.</p><div className="flex flex-col items-start"><Link className={link} to={`/academia/gr201-u1-l1/exposicao${returnQuery}`}>Modos e condições · GR201 1.1 →</Link><Link className={link} to={`/academia/gr201-u1-l6/exposicao${returnQuery}`}>Formas médias · GR201 1.6 →</Link></div></Card>
    <div className="flex flex-wrap gap-x-6"><Link className={link} to={`${map}/despedida`}>← Rever 3 João 1:9–15</Link><Link className={link} to="/academia/cartas/filemom">Continuar para Filemom →</Link></div>
  </div>;
}
