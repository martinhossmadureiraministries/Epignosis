import { useMemo, useState } from 'react';
import { CalendarCheck, Check, Share2, X } from 'lucide-react';
import { Card, Pill, PrimaryButton, ProgressBar, SecondaryButton } from '../components/ui/primitives';
import { RunLessonSuggestions } from '../components/LessonSuggestionCard';
import { toLocalDateKey } from '../db/koineDb';
import { useProgress } from '../hooks/useProgress';
import { generateDailyChallenge } from '../lib/dailyChallengeEngine';
import { dailyAnswersToMistakes } from '../lib/lessonRemediation';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { shareText } from '../native/share';

export default function DailyChallengeGame() {
  const { repo, snapshot } = useProgress();
  const dateKey = useMemo(() => toLocalDateKey(), []);
  const { seed, questions } = useMemo(() => generateDailyChallenge(dateKey), [dateKey]);
  const saved = snapshot.dailyChallenges[dateKey];

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);
  const [practiceMode, setPracticeMode] = useState(false);
  const [xpAwarded, setXpAwarded] = useState<number | null>(null);
  const [shareMsg, setShareMsg] = useState('');

  const question = questions[Math.min(idx, questions.length - 1)]!;
  const displayAnswers = done || !saved ? answers : saved.answers;
  const finalScore = done || !saved ? answers.filter(Boolean).length : saved.score;
  const missedMistakes = dailyAnswersToMistakes(questions, displayAnswers);

  const choose = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    const ok = optIdx === question.correctIndex;
    if (ok) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
    setAnswers((prev) => [...prev, ok]);
  };

  const next = async () => {
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setPicked(null);
      return;
    }
    setDone(true);
    audioService.sfx('win');
    const res = await repo.completeDailyChallenge(dateKey, seed, answers, questions.length);
    setXpAwarded(res.xpAwarded);
  };

  const handleShare = async () => {
    const squares = displayAnswers.map((ok) => (ok ? '🟨' : '⬛')).join('');
    const text = `Epignósis Koiné · Desafio Diário ${dateKey}\n${finalScore}/${questions.length}  ${squares}\nFonética · Morfologia · Léxico · Sintaxe`;
    const res = await shareText({ title: 'Desafio Diário — Epignósis Koiné', text });
    setShareMsg(res === 'shared' ? 'Partilhado!' : res === 'copied' ? 'Resumo copiado para a área de transferência!' : '');
  };

  if (saved && !done && !practiceMode) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
      <Card className="p-6 space-y-4 text-center">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-gold/20 text-gold-deep dark:text-gold flex items-center justify-center">
          <CalendarCheck className="h-7 w-7" />
        </div>
        <Pill tone="success">Concluído hoje · {dateKey}</Pill>
        <h2 className="font-display text-3xl font-bold text-fg">
          {saved.score}/{saved.totalItems} no Desafio de hoje
        </h2>
        <div className="text-2xl tracking-wider" aria-label="Resultado em quadrados">
          {saved.answers.map((ok, i) => (
            <span key={i}>{ok ? '🟨' : '⬛'}</span>
          ))}
        </div>
        <p className="text-sm text-muted">
          Ganhou <strong>+{saved.xpAwarded} XP</strong>. Um novo desafio chega à meia-noite (hora local). Pode treinar novamente abaixo sem alterar o XP.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <SecondaryButton onClick={handleShare}>
            <Share2 className="h-4 w-4" /> Partilhar resultado
          </SecondaryButton>
          <PrimaryButton
            onClick={() => {
              setPracticeMode(true);
              setAnswers([]);
              setIdx(0);
              setPicked(null);
            }}
          >
            Treinar de novo
          </PrimaryButton>
        </div>
        {shareMsg && <p className="text-xs text-success font-semibold">{shareMsg}</p>}
      </Card>
      <RunLessonSuggestions gameId="diario" mistakes={missedMistakes} limit={2} />
      </div>
    );
  }

  if (done) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
      <Card className="p-6 space-y-4 text-center">
        <Pill tone="gold">Desafio Diário · {dateKey}</Pill>
        <h2 className="font-display text-4xl font-bold text-fg">
          {finalScore}/{questions.length}
        </h2>
        <div className="text-3xl tracking-wider">
          {answers.map((ok, i) => (
            <span key={i}>{ok ? '🟨' : '⬛'}</span>
          ))}
        </div>
        <p className="text-sm text-muted">
          {xpAwarded !== null && xpAwarded > 0
            ? `+${xpAwarded} XP registados no seu perfil!`
            : 'Treino concluído (XP do desafio de hoje já tinha sido atribuído).'}
        </p>
        <div className="flex justify-center">
          <PrimaryButton onClick={handleShare}>
            <Share2 className="h-4 w-4" /> Partilhar sem spoilers
          </PrimaryButton>
        </div>
        {shareMsg && <p className="text-xs text-success font-semibold">{shareMsg}</p>}
      </Card>
      <RunLessonSuggestions gameId="diario" mistakes={missedMistakes} limit={2} />
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-2">
        <Pill tone="gold">
          Pergunta {idx + 1}/{questions.length} · {question.category}
        </Pill>
        <span className="text-xs text-muted font-mono">{dateKey}</span>
      </div>
      <ProgressBar value={idx} max={questions.length} />

      <Card className="p-5 space-y-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-fg">{question.prompt}</h2>
        {question.greekDisplay && (
          <div className="rounded-xl border border-line bg-parchment-card dark:bg-navy px-4 py-3 text-center font-greek text-3xl font-bold text-fg">
            {question.greekDisplay}
          </div>
        )}

        <div className="grid grid-cols-1 gap-2">
          {question.options.map((opt, i) => {
            const isCorrect = i === question.correctIndex;
            const isPicked = i === picked;
            let cls = 'border-line bg-card text-fg hover:border-burgundy/50 dark:hover:border-gold/60';
            if (picked !== null) {
              if (isCorrect) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
              else if (isPicked) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
              else cls = 'border-line bg-card text-muted opacity-60';
            }
            const looksGreek = /[\u0370-\u03FF\u1F00-\u1FFF]/.test(opt);
            return (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => choose(i)}
                className={`min-h-12 rounded-xl border-2 px-4 py-2.5 text-left font-semibold transition-colors flex items-center justify-between gap-3 ${cls}`}
              >
                <span className={looksGreek ? 'font-greek text-xl' : 'text-sm'}>{opt}</span>
                {picked !== null && isCorrect && <Check className="h-5 w-5 shrink-0" />}
                {picked !== null && isPicked && !isCorrect && <X className="h-5 w-5 shrink-0" />}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="pt-3 border-t border-line space-y-3">
            <p className="text-sm text-fg/90">{question.explanation}</p>
            <div className="flex justify-end">
              <PrimaryButton onClick={() => void next()}>
                {idx + 1 < questions.length ? 'Próxima →' : 'Ver resultado'}
              </PrimaryButton>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
