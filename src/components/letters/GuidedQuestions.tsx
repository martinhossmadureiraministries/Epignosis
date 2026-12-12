import { useState } from 'react';

export interface GuidedQuestion {
  id: string;
  verseId: string;
  greek: string;
  question: string;
  options: readonly string[];
  correct: number;
  feedback: string;
}

/** Exercícios independentes de sessão: não gravam respostas nem atribuem progresso. */
export default function GuidedQuestions({ questions }: { questions: readonly GuidedQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  return <details className="rounded-xl border border-line p-3 space-y-3">
    <summary className="cursor-pointer min-h-11 flex items-center font-bold">Perguntas de exploração · {questions.length} atividades</summary>
    <p className="text-sm text-muted">Leia a citação, escolha e verifique. Pode alterar a resposta; ao sair, a prática recomeça e não altera XP nem cartões.</p>
    <div className="space-y-4">{questions.map((q, index) => <div key={q.id} className="rounded-lg border border-line p-3 space-y-2">
      <p className="text-xs font-bold">Questão {index + 1} · {q.verseId.replaceAll('.', ' ')}</p>
      <p className="font-greek text-xl break-words" lang="grc">{q.greek}</p>
      <fieldset><legend className="text-sm font-bold">{q.question}</legend>{q.options.map((option, i) => <label key={option} className="flex gap-2 items-center min-h-11 text-sm"><input type="radio" name={`guided-${q.id}`} checked={answers[q.id] === i} onChange={() => { setAnswers(previous => ({ ...previous, [q.id]: i })); setChecked(previous => ({ ...previous, [q.id]: false })); }} />{option}</label>)}</fieldset>
      <button type="button" className="min-h-11 rounded-xl border border-line px-4 py-2 text-sm font-bold" onClick={() => setChecked(previous => ({ ...previous, [q.id]: true }))}>Verificar questão {index + 1}</button>
      <p role="status" className="text-sm">{checked[q.id] && (answers[q.id] === undefined ? 'Escolha uma resposta.' : `${answers[q.id] === q.correct ? 'Correto!' : 'Ainda não.'} ${q.feedback}`)}</p>
    </div>)}</div>
  </details>;
}
