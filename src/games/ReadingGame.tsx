import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Card, Pill, PrimaryButton, SecondaryButton } from '../components/ui/primitives';
import { GreekRichText } from '../components/GreekRichText';
import { useGameKeyboard } from '../components/game/GameUi';
import { makeReadingGame, readingHint, type ReadingGameSource } from '../lib/readingGame';
import { useSessionSeed } from '../hooks/useSessionSeed';
import type { GameComponentProps } from './types';

/** Reutiliza os exercícios das cartas: só estado de sessão, sem XP ou SM-2. */
export default function ReadingGame({ paused = false }: GameComponentProps) {
  const baseSeed = useSessionSeed('leituras');
  const [level, setLevel] = useState<'orientado' | 'normal' | 'desafio'>('normal');
  const [hint, setHint] = useState(false);
  const [source, setSource] = useState<ReadingGameSource>('todas');
  const [started, setStarted] = useState(false);
  const [run, setRun] = useState(0);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [review, setReview] = useState<Array<{ questionId: string; correct: boolean }>>([]);
  const lock = useRef(false);
  const advancing = useRef(false);
  const questions = useMemo(() => makeReadingGame(source, baseSeed + run * 9137, level === 'orientado' ? 4 : level === 'normal' ? 8 : 12), [source, baseSeed, run, level]);
  const q = questions[index]!;
  const options = q.options.map((option, i) => ({ option, i })).filter(({ i }) => level !== 'orientado' || i === q.correct || i === q.options.findIndex((_, n) => n !== q.correct));
  const start = () => { lock.current = false; advancing.current = false; setIndex(0); setPicked(null); setScore(0); setDone(false); setReview([]); setHint(false); setRun(value => value + 1); setStarted(true); };
  const choose = (i: number) => {
    if (paused || lock.current || picked !== null || done) return;
    lock.current = true; advancing.current = false; setPicked(i);
    setReview(previous => [...previous, { questionId: q.id, correct: i === q.correct }]);
    if (i === q.correct) setScore(value => value + 1);
  };
  const next = () => {
    if (paused || picked === null || done || advancing.current) return;
    advancing.current = true;
    if (index + 1 === questions.length) { setDone(true); return; }
    setIndex(value => value + 1); setPicked(null); setHint(false); lock.current = false;
  };
  useGameKeyboard({ optionCount: options.length, canPick: started && !done && picked === null, onPick: (i) => { const option = options[i]; if (option) choose(option.i); }, canAdvance: started && !done && picked !== null, onAdvance: next, paused });

  return <div className="max-w-2xl mx-auto space-y-4">
    {!started ? <Card className="p-4 sm:p-5 space-y-4"><h2 className="font-display text-2xl font-bold">Desafio de leitura</h2><p className="text-sm text-muted">Leia citações de 1, 2 e 3 João, Judas, Filemom, 2 Pedro e 1 Pedro, compare formas e receba explicações. As perguntas reutilizam os materiais das cartas.</p>
      <fieldset><legend className="text-sm font-bold">Escolha as leituras</legend>{([
        ['todas', 'As sete cartas'], ['1joao', 'Só 1 João'], ['2joao', 'Só 2 João'], ['judas', 'Só Judas'], ['filemom', 'Só Filemom'], ['3joao', 'Só 3 João'], ['2pedro', 'Só 2 Pedro'], ['1pedro', 'Só 1 Pedro'],
      ] as const).map(([value, label]) => <label key={value} className="flex gap-2 items-center min-h-11 text-sm"><input type="radio" name="reading-source" checked={source === value} onChange={() => setSource(value)} />{label}</label>)}</fieldset>
      <fieldset><legend className="text-sm font-bold">Nível da sessão</legend>{([
        ['orientado', 'Orientado · 4 questões e 2 opções'], ['normal', 'Intermédio · até 8 questões'], ['desafio', 'Desafio · até 12 questões, sem pista'],
      ] as const).map(([value, label]) => <label key={value} className="flex gap-2 items-center min-h-11 text-sm"><input type="radio" name="reading-level" checked={level === value} onChange={() => setLevel(value)} />{label}</label>)}</fieldset>
      <p className="text-xs text-muted">O número depende das questões disponíveis na carta. Os níveis alteram o apoio e o tamanho da sessão, não a dificuldade filológica de cada pergunta. Sem cronómetro. A pontuação é apenas desta sessão: não grava respostas, não atribui XP nem altera cartões ou aulas.</p><PrimaryButton onClick={start} disabled={paused}>Começar desafio</PrimaryButton></Card>
      : done ? <Card className="p-4 sm:p-5 space-y-4"><Pill tone="gold">Sessão terminada</Pill><h2 className="font-display text-2xl font-bold">{score} de {questions.length} respostas certas</h2><p className="text-sm text-muted">O resultado não mede domínio e não foi guardado. Reveja os trechos e tente novamente.</p><details className="rounded-xl border border-line p-3"><summary className="cursor-pointer font-bold text-sm">Rever as respostas desta sessão</summary><ol className="mt-3 space-y-3">{review.map((item, i) => { const question = questions.find(entry => entry.id === item.questionId)!; return <li key={item.questionId} className="text-sm border-t border-line pt-2"><p><strong>{i + 1}. {item.correct ? 'Correta' : 'A rever'} · {question.verseId}</strong></p><p><GreekRichText text={question.feedback} /></p><Link className="inline-flex min-h-10 items-center underline font-bold text-burgundy dark:text-gold" to={question.passagePath}>Abrir trecho na Academia →</Link></li>; })}</ol></details><div className="flex flex-wrap gap-2"><PrimaryButton onClick={start} disabled={paused}>Jogar novamente</PrimaryButton><SecondaryButton onClick={() => setStarted(false)} disabled={paused}>Escolher leituras</SecondaryButton></div></Card>
      : <Card className="p-4 sm:p-5 space-y-4"><div className="flex flex-wrap gap-2"><Pill tone="gold">Questão {index + 1}/{questions.length}</Pill><Pill tone="neutral">{q.verseId.replaceAll('.', ' ')}</Pill><Pill tone="neutral">{score} acertos</Pill></div><progress className="w-full" value={index} max={questions.length} aria-label="Progresso da sessão" /><p lang="grc" className="font-greek text-2xl leading-relaxed break-words">{q.greek}</p>{level !== 'desafio' && picked === null && <div><SecondaryButton onClick={() => setHint(!hint)} disabled={paused} aria-expanded={hint}> {hint ? 'Ocultar pista' : 'Mostrar pista'} </SecondaryButton>{hint && <p className="mt-2 text-sm text-muted">{readingHint(q.question)}</p>}</div>}<fieldset disabled={picked !== null || paused}><legend className="font-bold text-sm"><GreekRichText text={q.question} /></legend>{options.map(({ option, i }) => <label key={option} className="flex items-center gap-2 min-h-11 text-sm"><input type="radio" name="reading-answer" checked={picked === i} onChange={() => choose(i)} /><GreekRichText text={option} /></label>)}</fieldset>
      {picked !== null && <div role="status" className="rounded-xl border border-line p-3 text-sm space-y-2"><p><strong>{picked === q.correct ? 'Correto!' : 'Ainda não.'}</strong> <GreekRichText text={q.feedback} /></p><Link className="inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold" to={q.passagePath}>Abrir o trecho na Academia →</Link><p className="text-xs text-muted">Ao sair, esta sessão recomeça.</p></div>}
      {picked !== null && <PrimaryButton onClick={next} disabled={paused}>{index + 1 === questions.length ? 'Ver resultado' : 'Próxima questão'}</PrimaryButton>}
      <p className="text-xs text-muted">Sem cronómetro, XP ou alterações aos cartões.</p></Card>}
  </div>;
}
