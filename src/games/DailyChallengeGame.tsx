import { useMemo, useRef, useState } from 'react';
import { CalendarCheck, Share2 } from 'lucide-react';
import { GreekRichText } from '../components/GreekRichText';
import { RunLessonSuggestions } from '../components/LessonSuggestionCard';
import {
  GameFeedback,
  GameHud,
  GameOptionButton,
  KeyboardHintBar,
  playAnswerFeedback,
  useGameKeyboard,
  useGreekScaleMultiplier,
} from '../components/game/GameUi';
import { Card, Pill, PrimaryButton, SecondaryButton } from '../components/ui/primitives';
import { toLocalDateKey } from '../db/koineDb';
import { useProgress } from '../hooks/useProgress';
import { generateDailyChallenge } from '../lib/dailyChallengeEngine';
import { dailyAnswersToMistakes } from '../lib/lessonRemediation';
import { audioService } from '../native/audio';
import { shareText } from '../native/share';

const ONLY_GREEK_RE = /^[\u0370-\u03FF\u1F00-\u1FFF\u0300-\u036F\s'’.,·()-]+$/;

export default function DailyChallengeGame() {
  const { repo, snapshot } = useProgress();
  const greekMult = useGreekScaleMultiplier();
  const dateKey = useMemo(() => toLocalDateKey(), []);
  const { seed, questions } = useMemo(() => generateDailyChallenge(dateKey), [dateKey]);
  const saved = snapshot.dailyChallenges[dateKey];

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);
  const [practiceMode, setPracticeMode] = useState(false);
  const [xpAwarded, setXpAwarded] = useState<number | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'already' | 'error'>('idle');
  const submitting = useRef(false);
  const pickedRef = useRef(false);
  const [shareMsg, setShareMsg] = useState('');

  const question = questions[Math.min(idx, questions.length - 1)]!;
  const checked = picked !== null;
  const ok = checked && picked === question.correctIndex;
  const displayAnswers = done || !saved ? answers : saved.answers;
  const finalScore = done || !saved ? answers.filter(Boolean).length : saved.score;
  const missedMistakes = dailyAnswersToMistakes(questions, displayAnswers);

  const choose = (optIdx: number) => {
    if (checked || pickedRef.current) return;
    pickedRef.current = true;
    setPicked(optIdx);
    const isOk = optIdx === question.correctIndex;
    playAnswerFeedback(isOk);
    setAnswers((prev) => [...prev, isOk]);
  };

  const saveResult = async (finalAnswers: boolean[]) => {
    if (submitting.current) return;
    submitting.current = true;
    setSaveStatus('saving');
    try {
      const res = await repo.completeDailyChallenge(dateKey, seed, finalAnswers, questions.length);
      setXpAwarded(res.xpAwarded);
      setSaveStatus(res.alreadyCompleted ? 'already' : 'saved');
    } catch {
      setSaveStatus('error');
    } finally {
      submitting.current = false;
    }
  };
  const next = () => {
    if (!checked || submitting.current || done) return;
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setPicked(null);
      pickedRef.current = false;
      return;
    }
    setDone(true);
    audioService.sfx('win');
    if (!practiceMode) void saveResult(answers);
  };

  useGameKeyboard({
    optionCount: question.options.length,
    canPick: !checked && !(saved && !done && !practiceMode) && !done,
    onPick: choose,
    canAdvance: checked && !done,
    onAdvance: () => void next(),
  });

  const handleShare = async () => {
    const squares = displayAnswers.map((v) => (v ? '🟨' : '⬛')).join('');
    const text = `Epignósis Koiné · Desafio Diário ${dateKey}\n${finalScore}/${questions.length}  ${squares}\nFonética · Morfologia · Léxico · Sintaxe`;
    const res = await shareText({ title: 'Desafio Diário — Epignósis Koiné', text });
    setShareMsg(res === 'shared' ? 'Partilhado!' : res === 'copied' ? 'Resumo copiado para a área de transferência!' : '');
  };

  if (saved && !done && !practiceMode) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <Card className="p-5 sm:p-6 space-y-4 text-center">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-gold/20 text-gold-deep dark:text-gold flex items-center justify-center">
            <CalendarCheck className="h-7 w-7" />
          </div>
          <Pill tone="success">Concluído hoje · {dateKey}</Pill>
          <h2 className="font-display text-3xl font-bold text-fg">
            {saved.score}/{saved.totalItems} no Desafio de hoje
          </h2>
          <div className="text-2xl tracking-wider" aria-label="Resultado em quadrados">
            {saved.answers.map((v, i) => (
              <span key={i}>{v ? '🟨' : '⬛'}</span>
            ))}
          </div>
          <p className="text-sm text-muted">
            Ganhou <strong>+{saved.xpAwarded} XP</strong>. Novo desafio à meia-noite (hora local). Pode treinar abaixo sem alterar o XP.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <SecondaryButton onClick={handleShare}>
              <Share2 className="h-4 w-4" /> Partilhar resultado
            </SecondaryButton>
            <PrimaryButton
              onClick={() => {
                setPracticeMode(true);
                pickedRef.current = false;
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
        <Card className="p-5 sm:p-6 space-y-4 text-center">
          <Pill tone="gold">Desafio Diário · {dateKey}</Pill>
          <h2 className="font-display text-4xl font-bold text-fg">
            {finalScore}/{questions.length}
          </h2>
          <div className="text-3xl tracking-wider">
            {answers.map((v, i) => (
              <span key={i}>{v ? '🟨' : '⬛'}</span>
            ))}
          </div>
          <p role="status" className="text-sm text-muted">
            {practiceMode ? 'Treino de sessão concluído, sem alterar o resultado ou XP do dia.'
              : saveStatus === 'saving' || saveStatus === 'idle' ? 'A guardar o resultado…'
              : saveStatus === 'error' ? 'Não foi possível guardar o resultado. Pode tentar novamente antes de sair.'
              : saveStatus === 'already' ? 'Já existe um resultado guardado para hoje; esta tentativa não o alterou.'
              : `+${xpAwarded ?? 0} XP registados no seu perfil!`}
          </p>
          {saveStatus === 'error' && <SecondaryButton onClick={() => void saveResult(answers)}>Tentar guardar novamente</SecondaryButton>}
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
    <div className="space-y-3 max-w-2xl mx-auto">
      <GameHud
        roundLabel={
          <>
            <Pill tone="gold">Pergunta {idx + 1}/{questions.length} · {question.category}</Pill>
            {practiceMode && <Pill tone="neutral">Treino (sem XP extra)</Pill>}
          </>
        }
        extra={<span className="hidden sm:inline font-mono text-[11px] text-muted">{dateKey}</span>}
        current={idx}
        total={questions.length}
        score={answers.filter(Boolean).length}
        tone="gold"
      />

      <KeyboardHintBar />

      <Card className="p-4 sm:p-5 space-y-3.5">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-fg leading-snug">
          <GreekRichText text={question.prompt} />
        </h2>
        {question.greekDisplay && (
          <div
            lang="grc"
            className="rounded-xl border border-line bg-parchment-card dark:bg-navy px-4 py-3 text-center font-greek font-bold text-fg"
            style={{ fontSize: `${(1.85 * greekMult).toFixed(2)}rem` }}
          >
            {question.greekDisplay}
          </div>
        )}

        <div className="grid grid-cols-1 gap-2">
          {question.options.map((opt, i) => {
            let state: 'idle' | 'correct' | 'wrong' | 'dimmed' = 'idle';
            if (checked) {
              if (i === question.correctIndex) state = 'correct';
              else if (i === picked) state = 'wrong';
              else state = 'dimmed';
            }
            const pureGreek = ONLY_GREEK_RE.test(opt);
            return (
              <GameOptionButton
                key={i}
                disabled={checked}
                onClick={() => choose(i)}
                state={state}
                keyIndex={i}
                greek={pureGreek}
                fontRem={pureGreek ? 1.45 : undefined}
                className={pureGreek ? '' : '!text-left !px-3.5'}
              >
                {pureGreek ? opt : <GreekRichText text={opt} />}
              </GameOptionButton>
            );
          })}
        </div>

        {checked && (
          <GameFeedback
            ok={ok}
            okTitle="Correto!"
            missTitle="Resposta:"
            correctText={question.options[question.correctIndex]}
            correctIsGreek={false}
            speakText={question.greekDisplay}
            pointsLabel={ok ? '✓' : '—'}
            explanation={question.explanation}
            nextLabel={idx + 1 < questions.length ? 'Próxima' : 'Ver resultado'}
            onNext={() => void next()}
          />
        )}
      </Card>
    </div>
  );
}
