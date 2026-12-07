import { useState } from 'react';
import { Award, Check, Compass, X } from 'lucide-react';
import { useNavigate } from 'react-router';
import { GreekRichText } from '../components/GreekRichText';
import { PhaseJumpCard } from '../components/PhaseJumpCard';
import { Card, PageHeader, Pill, PrimaryButton, ProgressBar } from '../components/ui/primitives';
import { CURRICULUM_LEVELS, PLACEMENT_QUESTIONS, buildLessonPath, evaluatePlacement } from '../data/curriculum';
import { useProgress } from '../hooks/useProgress';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';

export default function PlacementTestPage() {
  const navigate = useNavigate();
  const { repo, snapshot } = useProgress();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Array<number | null>>(() => PLACEMENT_QUESTIONS.map(() => null));
  const [result, setResult] = useState<(ReturnType<typeof evaluatePlacement> & { xpAwarded: number }) | null>(null);

  const q = PLACEMENT_QUESTIONS[Math.min(idx, PLACEMENT_QUESTIONS.length - 1)]!;
  const picked = answers[idx] ?? null;

  const choose = (optIdx: number) => {
    if (picked !== null) return;
    const next = [...answers];
    next[idx] = optIdx;
    setAnswers(next);
    if (optIdx === q.correctIndex) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
  };

  const finish = async () => {
    const evaluation = evaluatePlacement(answers);
    const { xpAwarded } = await repo.savePlacement(evaluation.recommendedLevel);
    audioService.sfx('win');
    setResult({ ...evaluation, xpAwarded });
  };

  if (result) {
    const lvl = CURRICULUM_LEVELS.find((l) => l.number === result.recommendedLevel)!;
    const firstLesson = lvl.modules[0]?.lessons[0];
    return (
      <div className="max-w-xl mx-auto space-y-5">
        <Card className="p-6 sm:p-8 text-center space-y-4">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-gold/20 text-gold-deep dark:text-gold flex items-center justify-center">
            <Award className="h-8 w-8" />
          </div>
          <Pill tone="gold">{result.correctCount}/{PLACEMENT_QUESTIONS.length} respostas certas</Pill>
          <h1 className="font-display text-3xl font-bold text-fg">
            Nível recomendado: {lvl.number} · {lvl.shortTitle}
          </h1>
          <p className="text-sm text-muted">{lvl.description}</p>
          {result.xpAwarded > 0 && (
            <p className="text-sm font-bold text-success dark:text-emerald-300">+{result.xpAwarded} XP de diagnóstico!</p>
          )}

          <div className="grid grid-cols-5 gap-1.5 pt-2">
            {Object.entries(result.byLevel).map(([n, b]) => (
              <div key={n} className="rounded-xl border border-line bg-card-alt/30 p-2">
                <span className="block text-[10px] text-muted">N{n}</span>
                <strong className="font-mono text-sm text-fg">{b.correct}/{b.total}</strong>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <PrimaryButton
              onClick={() => {
                if (firstLesson) {
                  void navigate(
                    buildLessonPath({ levelId: lvl.id, moduleId: lvl.modules[0]!.id, lessonId: firstLesson.id }),
                  );
                } else {
                  void navigate('/licoes');
                }
              }}
            >
              Começar no Nível {lvl.number} →
            </PrimaryButton>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <PageHeader
        eyebrow="Diagnóstico · 10 perguntas"
        title="Teste de Nivelamento"
        subtitle="Duas perguntas por nível (da fonética à crítica textual). Sem penalização — serve para recomendar por onde começar."
        backTo="/licoes"
        right={
          snapshot.placementLevel ? <Pill tone="neutral">Atual: N{snapshot.placementLevel}</Pill> : undefined
        }
      />

      <div className="flex items-center justify-between gap-2">
        <Pill tone="burgundy">
          Pergunta {idx + 1}/{PLACEMENT_QUESTIONS.length} · Bloco Nível {q.targetLevel}
        </Pill>
        <Compass className="h-4 w-4 text-burgundy dark:text-gold" />
      </div>
      <ProgressBar value={idx} max={PLACEMENT_QUESTIONS.length} tone="burgundy" />
      {idx === 0 && picked === null && <PhaseJumpCard compact />}

      <Card className="p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-fg"><GreekRichText text={q.prompt} /></h2>
        {q.greekSnippet && (
          <div className="rounded-xl border border-line bg-parchment-card dark:bg-navy p-4 text-center font-greek text-3xl font-bold text-fg">
            {q.greekSnippet}
          </div>
        )}

        <div className="grid grid-cols-1 gap-2">
          {q.options.map((opt, i) => {
            const isCorrect = i === q.correctIndex;
            const isPicked = i === picked;
            let cls = 'border-line bg-card text-fg hover:border-burgundy/50';
            if (picked !== null) {
              if (isCorrect) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
              else if (isPicked) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
              else cls = 'border-line bg-card text-muted opacity-55';
            }
            const hasGreek = /[\u0370-\u03FF\u1F00-\u1FFF]/.test(opt);
            return (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => choose(i)}
                className={`min-h-12 rounded-xl border-2 px-4 py-2.5 text-left flex items-center justify-between gap-3 ${cls}`}
              >
                <span className={hasGreek ? 'font-greek text-xl' : 'text-sm font-semibold'}><GreekRichText text={opt} /></span>
                {picked !== null && isCorrect && <Check className="h-5 w-5" />}
                {picked !== null && isPicked && !isCorrect && <X className="h-5 w-5" />}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="pt-3 border-t border-line space-y-3">
            <p className="text-sm text-fg/90 leading-relaxed"><GreekRichText text={q.explanation} /></p>
            <div className="flex justify-end">
              <PrimaryButton
                onClick={() => {
                  if (idx + 1 < PLACEMENT_QUESTIONS.length) setIdx((i) => i + 1);
                  else void finish();
                }}
              >
                {idx + 1 < PLACEMENT_QUESTIONS.length ? 'Próxima →' : 'Ver recomendação'}
              </PrimaryButton>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
