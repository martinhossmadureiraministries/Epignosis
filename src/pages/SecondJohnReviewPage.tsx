import { useState } from 'react';
import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';
import { TWO_JOHN_REVIEW as questions } from '../data/letters/twoJohnReview';
import { TWO_JOHN_VOCABULARY } from '../data/letters/twoJohnVocabulary';
import { CURATED_BY_STRONGS } from '../data/curatedLexicon';
import { useProgress } from '../hooks/useProgress';

const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';
const primary = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white dark:bg-gold dark:text-navy';
const map = '/academia/cartas/2joao';
const returnQuery = `?${new URLSearchParams({ retomar: `${map}/revisao` })}`;
export default function SecondJohnReviewPage() {
  const { snapshot, repo } = useProgress();
  const [busy, setBusy] = useState<string | null>(null);
  const [srsMessage, setSrsMessage] = useState('');
  const addWord = async (strongs: string, surface: string, verseId: string) => {
    const entry = CURATED_BY_STRONGS.get(strongs); if (!entry || busy) return;
    setBusy(strongs); setSrsMessage('');
    try { await repo.addWordToSrs({ lemma: entry.lemma, strongs, glossPt: entry.glossPt, lexiconDef: entry.definitionPt, pos: entry.pos, freqNT: entry.freqNT, surface, exampleRef: `2 Jo 1:${verseId.split('.')[2]}` }); setSrsMessage(`${entry.lemma} está no seu SM-2; cartões existentes mantêm o histórico.`); }
    catch { setSrsMessage('Não foi possível adicionar o lema. Tente novamente.'); }
    finally { setBusy(null); }
  };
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
    <PageHeader backTo={map} eyebrow="Academia · pausa de consolidação" title="Desafio · 2 João" subtitle="Reveja formas nos 13 versículos ou avance quando quiser." right={<Pill tone="gold">Em revisão</Pill>} />
    <Link className={link} to={map}>← Voltar ao mapa de 2 João</Link>
    <Card className="p-4 sm:p-5 space-y-4">
      {!finished ? <><p className="text-sm font-bold">Questão {index + 1} de {questions.length} · 2 Jo 1:{question.verseId.split('.')[2]}</p><p lang="grc" className="font-greek text-2xl leading-relaxed break-words">{question.greek}</p><fieldset disabled={checked}><legend className="font-bold text-sm">{question.question}</legend>{question.options.map((option, i) => <label key={option} className="flex gap-2 items-center min-h-11 text-sm"><input type="radio" name="review-2john" checked={answer === i} onChange={() => { setAnswer(i); setNotice(''); }} />{option}</label>)}</fieldset>{!checked ? <button type="button" className={primary} onClick={check}>Verificar resposta</button> : <button type="button" className={primary} onClick={next}>{index + 1 === questions.length ? 'Ver resultado' : 'Próxima questão'}</button>}<p role="status" className="text-sm">{notice || (checked ? `${answer === question.correct ? 'Correto!' : 'Ainda não.'} ${question.feedback}` : '')}</p></> : <><h2 className="font-display text-2xl font-bold">Revisão concluída nesta sessão</h2><p role="status">{score} de {questions.length} respostas certas na primeira tentativa.</p><p className="text-sm">O resultado não mede domínio; releia a carta ou continue.</p><button type="button" className={primary} onClick={restart}>Jogar novamente</button></>}
      <p className="text-xs text-muted">Prática opcional de sessão: ao sair ou recarregar, recomeça. Não grava respostas nem altera XP, lições, cartões SM-2 ou rascunhos.</p>
    </Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-xl font-bold">Vocabulário da carta · SM-2 opcional</h2><p className="text-sm">Oito lemas em ocorrências da carta. Adicione apenas os que desejar: o cartão é partilhado por Strong com todo o aplicativo e não é reiniciado se já existir. A glossa depende do contexto.</p><ul className="space-y-2">{TWO_JOHN_VOCABULARY.map(item => { const entry = CURATED_BY_STRONGS.get(item.strongs); if (!entry) return null; const exists = Boolean(snapshot.srsCards[item.strongs]); return <li key={item.strongs} className="rounded-xl border border-line p-3 text-sm space-y-1"><p><strong lang="grc" className="font-greek text-lg">{item.surface}</strong> · {item.verseId.replaceAll('.', ' ')} · {item.strongs}</p><p lang="grc" className="font-greek text-lg break-words">{item.excerpt}</p><p><span lang="grc">{entry.lemma}</span> · {entry.glossPt}</p><Link className={link} to={`/leitura?verso=${item.verseId}`}>Ler versículo no leitor →</Link><br /><button type="button" className={primary} disabled={exists || busy !== null} onClick={() => void addWord(item.strongs, item.surface, item.verseId)}>{exists ? 'Já no SM-2' : busy === item.strongs ? 'A adicionar…' : 'Adicionar ao SM-2'}</button></li>; })}</ul><p role="status" className="text-sm">{srsMessage}</p><Link className={link} to="/vocabulario/sm2?carta=2joao">Rever cartões desta seleção →</Link><p className="text-xs text-muted">A revisão usa a fila habitual: apenas cartões existentes e devidos ou ainda não iniciados; classificá-los altera o seu agendamento e pode atribuir XP conforme as regras normais. Não conclui a carta nem lições.</p></Card>
    <Card className="p-4 sm:p-5 space-y-2"><h2 className="font-display text-xl font-bold">Rever na Academia</h2><p className="text-sm">As mesmas lições por assunto, com retorno a esta revisão.</p><div className="flex flex-col items-start"><Link className={link} to={`/academia/gr201-u1-l1/exposicao${returnQuery}`}>Pessoa e modo · GR201 1.1 →</Link><Link className={link} to={`/academia/gr201-u1-l6/exposicao${returnQuery}`}>Formas médias · GR201 1.6 →</Link><Link className={link} to={`/academia/gr201-u1-l3/workbook${returnQuery}`}>Exercício sobre o futuro · GR201 1.3 →</Link></div></Card>
    <div className="flex flex-wrap gap-x-6"><Link className={link} to={`${map}/despedida`}>← Rever 2 João 1:10–13</Link><Link className={link} to="/academia/cartas/1joao">Continuar para 1 João →</Link></div>
  </div>;
}
