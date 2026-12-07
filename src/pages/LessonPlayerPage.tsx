import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import {
  Gamepad2,
  Award,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  GraduationCap,
  RotateCcw,
  ScrollText,
  Volume2,
  X,
} from 'lucide-react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { BlindTranslationCard } from '../components/BlindTranslationCard';
import { GreekRichText } from '../components/GreekRichText';
import { InterlinearReader } from '../components/InterlinearReader';
import { MorphologyLab } from '../components/labs/MorphologyLab';
import { OrthographyLab } from '../components/labs/OrthographyLab';
import { SyntaxLab } from '../components/labs/SyntaxLab';
import { Card, Pill, PrimaryButton, ProgressBar, ProgressRing, SecondaryButton } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import {
  buildLessonPath,
  findLessonLocation,
  getLessonRecord,
  type LessonLocation,
} from '../data/curriculum';
import { getGameById } from '../games/registry';
import type { GameDefinition } from '../games/types';
import { useProgress } from '../hooks/useProgress';
import { audioService } from '../native/audio';
import { hapticsAdapter } from '../native/haptics';
import { ttsAdapter } from '../native/tts';

type LessonStep = 'exposicao' | 'laboratorio' | 'leitura' | 'quiz';

const STEPS: Array<{ id: LessonStep; label: string; icon: typeof BookOpen }> = [
  { id: 'exposicao', label: 'Exposição', icon: BookOpen },
  { id: 'laboratorio', label: 'Laboratório', icon: FlaskConical },
  { id: 'leitura', label: 'Leitura', icon: ScrollText },
  { id: 'quiz', label: 'Quiz', icon: GraduationCap },
];

function isLessonStep(v: string | undefined): v is LessonStep {
  return v === 'exposicao' || v === 'laboratorio' || v === 'leitura' || v === 'quiz';
}

function nextPath(loc: LessonLocation): string | null {
  if (!loc.next) return null;
  return buildLessonPath({ levelId: loc.next.levelId, moduleId: loc.next.moduleId, lessonId: loc.next.lessonId });
}

function ExpositionStep({
  loc,
  onDone,
  pointIdx,
  setPointIdx,
}: {
  loc: LessonLocation;
  onDone: () => void;
  pointIdx: number;
  setPointIdx: Dispatch<SetStateAction<number>>;
}) {
  const { settings } = useSettings();
  const points = loc.lesson.keyPoints;
  const point = points[Math.min(pointIdx, points.length - 1)]!;
  const isLast = pointIdx + 1 >= points.length;

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <div className="bg-navy px-5 py-4 text-parchment flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-gold-light">
              Ponto {pointIdx + 1} de {points.length}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-0.5"><GreekRichText text={point.title} /></h2>
          </div>
          <div className="flex gap-1.5" aria-label="Navegar entre pontos da exposição">
            {points.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPointIdx(i)}
                aria-label={`Ir para o ponto ${i + 1}`}
                aria-current={i === pointIdx ? 'step' : undefined}
                className={`h-9 w-9 rounded-lg text-xs font-bold border ${
                  i === pointIdx
                    ? 'border-gold bg-gold text-navy'
                    : 'border-white/20 text-on-dark-muted hover:bg-white/10'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <p className="text-[15px] sm:text-lg text-fg/90 leading-relaxed"><GreekRichText text={point.detail} /></p>

          {point.greekExample && (
            <div className="rounded-2xl border border-gold/40 bg-parchment-card dark:bg-navy p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Exemplo grego</p>
                <p className="font-greek text-2xl sm:text-4xl font-bold text-burgundy dark:text-gold mt-1 leading-snug">
                  {point.greekExample}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void ttsAdapter.speak({
                    text: point.greekExample,
                    lang: 'el-GR',
                    fallbackSystem: settings.pronunciation,
                  })
                }
                aria-label="Ouvir exemplo grego"
                className="tap-target rounded-xl border border-burgundy/25 dark:border-gold/40 text-burgundy dark:text-gold hover:bg-burgundy/5 dark:hover:bg-gold/10 inline-flex items-center justify-center shrink-0"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </Card>

      <div className="hidden sm:flex items-center justify-between gap-2">
        <SecondaryButton onClick={() => setPointIdx((i) => Math.max(0, i - 1))} disabled={pointIdx === 0}>
          <ChevronLeft className="h-4 w-4" /> Anterior
        </SecondaryButton>
        {!isLast ? (
          <PrimaryButton onClick={() => setPointIdx((i) => i + 1)}>
            Próximo ponto <ChevronRight className="h-4 w-4" />
          </PrimaryButton>
        ) : (
          <PrimaryButton onClick={onDone}>
            Ir para o Laboratório <FlaskConical className="h-4 w-4" />
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}

function LabStep({ loc }: { loc: LessonLocation; onDone: () => void }) {
  const { lesson } = loc;
  return (
    <div className="space-y-4">
      {lesson.interactiveType === 'alphabet' || lesson.interactiveType === 'diphthongs' ? (
        <OrthographyLab variant={lesson.interactiveType} />
      ) : lesson.interactiveType === 'nominal_table' || lesson.interactiveType === 'verbal_table' ? (
        <MorphologyLab variant={lesson.interactiveType} />
      ) : (
        <SyntaxLab cases={lesson.syntaxCases} />
      )}
    </div>
  );
}

function ReadingStep({
  loc,
  verseIds,
  vocab,
}: {
  loc: LessonLocation;
  onDone: () => void;
  verseIds: string[];
  vocab: Array<{ strongs: string; lemma: string; glossPt: string; transliteration: string }>;
}) {
  const { snapshot } = useProgress();
  const [showBlind, setShowBlind] = useState(false);

  const verses = useMemo(() => {
    return verseIds
      .map((id) => snapshot.verses.find((v) => v.id === id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
  }, [snapshot.verses, verseIds]);

  return (
    <div className="space-y-4">
      {verses.length > 0 ? (
        verses.map((v) => <InterlinearReader key={v.id} verse={v} />)
      ) : (
        <Card className="p-5 space-y-2">
          <h2 className="font-display text-xl font-bold text-fg">Leitura aplicada — {loc.lesson.title}</h2>
          <p className="text-sm text-muted">
            Abra o Leitor Interlinear completo para analisar palavra por palavra os versículos do corpus SBLGNT disponíveis.
          </p>
          <div>
            <Link
              to="/vocabulario/interlinear"
              className="tap-target inline-flex items-center gap-2 rounded-xl border border-burgundy/30 dark:border-gold/40 px-4 text-sm font-semibold text-burgundy dark:text-gold"
            >
              Abrir Leitor Interlinear <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </Card>
      )}

      {vocab.length > 0 && (
        <Card className="p-4 sm:p-5 space-y-3">
          <h3 className="font-display text-xl font-bold text-fg">Vocabulário-chave desta lição</h3>
          <div className="flex flex-wrap gap-2">
            {vocab.map((w) => (
              <span key={w.strongs} className="inline-flex items-baseline gap-2 rounded-xl border border-line bg-card-alt/30 px-3 py-2">
                <strong className="font-greek text-xl text-burgundy dark:text-gold">{w.lemma}</strong>
                <span className="text-xs text-muted">{w.glossPt}</span>
                <span className="font-mono text-[10px] text-muted">{w.strongs}</span>
              </span>
            ))}
          </div>
        </Card>
      )}

      {verses[0] && (
        <div>
          {!showBlind ? (
            <button
              type="button"
              onClick={() => setShowBlind(true)}
              className="w-full min-h-12 rounded-2xl border border-dashed border-burgundy/40 dark:border-gold/50 bg-card px-4 py-3 text-sm font-semibold text-burgundy dark:text-gold hover:bg-burgundy/5 dark:hover:bg-gold/5"
            >
              + Praticar Tradução às Cegas de {verses[0].refLabel} (+15 XP na 1ª gravação)
            </button>
          ) : (
            <BlindTranslationCard key={verses[0].id} verse={verses[0]} compact />
          )}
        </div>
      )}

    </div>
  );
}

function QuizStep({
  loc,
  onRetryExposition,
  returnGame,
  querySuffix = '',
}: {
  loc: LessonLocation;
  onRetryExposition: () => void;
  returnGame?: GameDefinition;
  querySuffix?: string;
}) {
  const navigate = useNavigate();
  const { repo } = useProgress();
  const { lesson } = loc;
  const total = lesson.quiz.length;
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [result, setResult] = useState<{
    pct: number;
    passed: boolean;
    xpAwarded: number;
  } | null>(null);
  const submittedRef = useRef(false);

  const question = lesson.quiz[Math.min(qIdx, total - 1)]!;
  const nextLessonUrlRaw = nextPath(loc);
  const nextLessonUrl = nextLessonUrlRaw ? `${nextLessonUrlRaw}${querySuffix}` : null;

  const choose = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    const ok = optIdx === question.correctIndex;
    if (ok) {
      setCorrectCount((c) => c + 1);
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
  };

  const nextQuestion = async () => {
    if (qIdx + 1 < total) {
      setQIdx((i) => i + 1);
      setPicked(null);
      return;
    }
    if (submittedRef.current) return;
    submittedRef.current = true;
    const pct = Math.round((correctCount / total) * 100);
    const res = await repo.completeLesson(lesson.id, loc.module.id, pct, { lastStep: 'quiz' });
    audioService.sfx(res.completed ? 'win' : 'miss');
    setResult({ pct, passed: res.completed, xpAwarded: res.xpAwarded });
  };

  const restartQuiz = () => {
    submittedRef.current = false;
    setQIdx(0);
    setPicked(null);
    setCorrectCount(0);
    setResult(null);
  };

  if (result) {
    return (
      <Card className="p-6 sm:p-8 text-center space-y-5 max-w-xl mx-auto">
        <div
          className={`mx-auto h-16 w-16 rounded-2xl flex items-center justify-center ${
            result.passed
              ? 'bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-200'
              : 'bg-gold/20 text-gold-deep dark:text-gold'
          }`}
        >
          {result.passed ? <Award className="h-8 w-8" /> : <RotateCcw className="h-8 w-8" />}
        </div>
        <div>
          <Pill tone={result.passed ? 'success' : 'gold'}>
            {correctCount}/{total} corretas · {result.pct}%
          </Pill>
          <h2 className="font-display text-3xl font-bold text-fg mt-3">
            {result.passed ? 'Lição concluída!' : 'Quase lá — continue a treinar'}
          </h2>
          <p className="text-sm text-muted mt-2">
            {result.passed
              ? result.xpAwarded > 0
                ? `Ganhou +${result.xpAwarded} XP${result.pct === 100 ? ' (inclui bónus de perfeição!)' : ''}.`
                : 'A sua melhor pontuação está guardada. Esta lição já tinha concedido XP.'
              : `Para concluir esta lição precisa de pelo menos 70%. A sua melhor nota (${result.pct}%) ficou registada — reveja a exposição e tente de novo.`}
          </p>
        </div>

        {result.passed && returnGame && (
          <div className="rounded-2xl border border-gold/50 bg-gradient-to-br from-gold/15 to-burgundy/[0.05] p-4 space-y-2 text-left">
            <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
              Lição → Jogo · Ponto consolidado
            </p>
            <p className="text-sm text-fg/90 leading-snug">
              Veio de <strong>{returnGame.shortTitle}</strong>. Volte à Arena e aplique agora esta regra numa nova partida — os seus erros anteriores entram com prioridade no rematch.
            </p>
            <PrimaryButton
              onClick={() => void navigate(`/jogos/${returnGame.id}`)}
              className="w-full justify-center"
            >
              <Gamepad2 className="h-4 w-4" /> Voltar a {returnGame.shortTitle}
            </PrimaryButton>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-2">
          {result.passed ? (
            <>
              <SecondaryButton onClick={restartQuiz}>
                <RotateCcw className="h-4 w-4" /> Refazer quiz
              </SecondaryButton>
              {nextLessonUrl ? (
                returnGame ? (
                  <SecondaryButton onClick={() => void navigate(nextLessonUrl)}>
                    Próxima lição <ChevronRight className="h-4 w-4" />
                  </SecondaryButton>
                ) : (
                  <PrimaryButton onClick={() => void navigate(nextLessonUrl)}>
                    Próxima lição <ChevronRight className="h-4 w-4" />
                  </PrimaryButton>
                )
              ) : !returnGame ? (
                <PrimaryButton onClick={() => void navigate('/licoes')}>
                  Ver currículo completo <Check className="h-4 w-4" />
                </PrimaryButton>
              ) : null}
            </>
          ) : (
            <>
              <SecondaryButton onClick={onRetryExposition}>
                <BookOpen className="h-4 w-4" /> Rever exposição
              </SecondaryButton>
              <PrimaryButton onClick={restartQuiz}>
                <RotateCcw className="h-4 w-4" /> Tentar quiz novamente
              </PrimaryButton>
              {returnGame && (
                <Link
                  to={`/jogos/${returnGame.id}`}
                  className="w-full min-h-9 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-muted hover:text-fg mt-1"
                >
                  <Gamepad2 className="h-3.5 w-3.5" /> Voltar a {returnGame.shortTitle} mesmo assim
                </Link>
              )}
            </>
          )}
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-2">
        <Pill tone="burgundy">
          Pergunta {qIdx + 1}/{total}
        </Pill>
        <span className="text-xs text-muted">Aprovação ≥ 70% · 100% dá +20 XP bónus</span>
      </div>
      <ProgressBar value={qIdx} max={total} tone="burgundy" />

      <Card className="p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-fg leading-snug"><GreekRichText text={question.question} /></h2>
        <div className="grid grid-cols-1 gap-2">
          {question.options.map((opt, i) => {
            const isCorrect = i === question.correctIndex;
            const isPicked = i === picked;
            let cls = 'border-line bg-card text-fg hover:border-burgundy/50 dark:hover:border-gold/60';
            if (picked !== null) {
              if (isCorrect) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
              else if (isPicked) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
              else cls = 'border-line bg-card text-muted opacity-55';
            }
            const onlyGreek = /^[\u0370-\u03FF\u1F00-\u1FFF\u0300-\u036F\s'’.,·-]+$/.test(opt);
            return (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => choose(i)}
                className={`min-h-12 rounded-xl border-2 px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors ${cls}`}
              >
                <span className={onlyGreek ? 'font-greek text-xl' : 'text-sm font-semibold'}><GreekRichText text={opt} /></span>
                {picked !== null && isCorrect && <Check className="h-5 w-5 shrink-0" />}
                {picked !== null && isPicked && !isCorrect && <X className="h-5 w-5 shrink-0" />}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="pt-3 border-t border-line space-y-3">
            <p className="text-sm text-fg/90 leading-relaxed"><GreekRichText text={question.explanation} /></p>
            <div className="flex justify-end">
              <PrimaryButton onClick={() => void nextQuestion()}>
                {qIdx + 1 < total ? 'Próxima pergunta →' : 'Concluir quiz'}
              </PrimaryButton>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function LessonPlayerPage() {
  const { nivelId, moduloId, licaoId, passo } = useParams<{
    nivelId: string;
    moduloId: string;
    licaoId: string;
    passo?: string;
  }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { snapshot, repo } = useProgress();

  const fromGameId = searchParams.get('fromGame');
  const returnGame = fromGameId ? getGameById(fromGameId) : undefined;
  const querySuffix = returnGame ? `?fromGame=${encodeURIComponent(returnGame.id)}` : '';

  const loc = findLessonLocation(nivelId, moduloId, licaoId);
  const step: LessonStep = isLessonStep(passo) ? passo : 'exposicao';
  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const [expoPoint, setExpoPoint] = useState(0);

  const record = loc ? getLessonRecord(snapshot.completedLessons, loc.lesson) : undefined;

  useEffect(() => {
    if (!loc) return;
    if (record?.lastStep === step) return;
    void repo.updateLessonStep(loc.lesson.id, loc.module.id, step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc?.lesson.id, step]);

  const verseIdsKey = loc?.lesson.readingVerseIds?.join('|') ?? 'JHN.1.1';
  const readingVerseIds = useMemo(() => verseIdsKey.split('|'), [verseIdsKey]);

  const vocab = useMemo(() => {
    if (!loc) return [];
    const codes = loc.lesson.vocabStrongs ?? [];
    return codes
      .map((code) => snapshot.lexicon.find((e) => e.strongs === code))
      .filter((e): e is NonNullable<typeof e> => Boolean(e))
      .map((e) => ({
        strongs: e.strongs,
        lemma: e.lemma,
        glossPt: e.glossPt,
        transliteration: e.transliteration,
      }));
  }, [loc, snapshot.lexicon]);

  if (!loc) {
    return (
      <Card className="p-8 text-center space-y-4 max-w-lg mx-auto">
        <h1 className="font-display text-3xl font-bold text-fg">Lição não encontrada</h1>
        <p className="text-sm text-muted">Verifique o endereço da lição ou escolha no currículo.</p>
        <Link
          to="/licoes"
          className="tap-target inline-flex items-center justify-center rounded-xl bg-burgundy px-5 text-sm font-semibold text-parchment dark:bg-gold dark:text-navy"
        >
          Ir para o Currículo
        </Link>
      </Card>
    );
  }

  if (!passo) {
    return (
      <Navigate
        replace
        to={`${buildLessonPath({ levelId: loc.level.id, moduleId: loc.module.id, lessonId: loc.lesson.id }, 'exposicao')}${querySuffix}`}
      />
    );
  }

  const goToStep = (target: LessonStep) => {
    if (target === 'exposicao' && step !== 'exposicao') setExpoPoint(0);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    void navigate(
      `${buildLessonPath({ levelId: loc.level.id, moduleId: loc.module.id, lessonId: loc.lesson.id }, target)}${querySuffix}`,
    );
  };

  const advance = () => {
    const next = STEPS[stepIndex + 1];
    if (next) goToStep(next.id);
  };

  const prevStep = stepIndex > 0 ? STEPS[stepIndex - 1] : undefined;
  const nextStep = STEPS[stepIndex + 1];
  const pctSteps = Math.round(((stepIndex + 1) / STEPS.length) * 100);

  return (
    <div className="space-y-4 pb-20 md:pb-16">
      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-muted">
        <button
          type="button"
          onClick={() => void navigate('/licoes')}
          className="inline-flex items-center gap-1 min-h-8 -ml-1 px-1.5 rounded-lg hover:text-fg hover:bg-black/5 dark:hover:bg-white/5"
        >
          <ChevronLeft className="h-4 w-4 text-burgundy dark:text-gold" />
          <span className="text-burgundy dark:text-gold font-bold">N{loc.level.number}</span>
          <span className="opacity-50">/</span>
          <span>Módulo {loc.module.number}</span>
          <span className="opacity-50">/</span>
          <span>Lição {loc.lesson.code}</span>
          <span className="hidden sm:inline opacity-70 truncate max-w-[18rem]">· {loc.module.title}</span>
        </button>
        <div className="flex items-center gap-2 shrink-0">
          <span className="tabular-nums">~{loc.lesson.durationMin} min</span>
          {record?.completed && (
            <Pill tone="success">
              <Check className="h-3 w-3" /> {record.bestQuizScore ?? record.quizScore}%
            </Pill>
          )}
        </div>
      </div>

      <div className="-mt-1 pb-3 border-b border-line/80">
        <h1 className="font-display text-[1.75rem] sm:text-4xl font-bold text-fg leading-[1.12] [text-wrap:balance]">
          <GreekRichText text={loc.lesson.title} />
        </h1>
        <p className="text-[13px] sm:text-sm text-muted mt-1.5 leading-relaxed max-w-3xl">
          <GreekRichText text={loc.lesson.summary} />
        </p>
      </div>

      {returnGame && (
        <div className="rounded-xl border border-burgundy/25 bg-burgundy/[0.04] dark:border-gold/30 dark:bg-gold/[0.06] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-fg/90 leading-snug">
            <Gamepad2 className="inline h-3.5 w-3.5 mr-1 text-burgundy dark:text-gold" />
            Veio de <strong>{returnGame.shortTitle}</strong>: conclua o quiz (≥ 70%) para voltar ao jogo com esta regra consolidada.
          </p>
          <Link
            to={`/jogos/${returnGame.id}`}
            className="min-h-8 inline-flex items-center gap-1 text-xs font-bold text-burgundy hover:underline dark:text-gold shrink-0"
          >
            Voltar ao jogo <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Stepper de 4 passos */}
      <nav aria-label="Passos da lição" className="rounded-2xl border border-line bg-card p-1.5">
        <ol className="grid grid-cols-4 gap-1">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = s.id === step;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={active ? 'step' : undefined}
                  onClick={() => goToStep(s.id)}
                  className={`w-full min-h-12 rounded-xl px-2 py-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy shadow-sm'
                      : 'text-muted hover:bg-black/5 dark:hover:bg-white/5 hover:text-fg'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="px-1 pt-1.5">
          <ProgressBar value={stepIndex + 1} max={STEPS.length} tone="burgundy" className="h-1" />
        </div>
      </nav>

      {step === 'exposicao' && (
        <ExpositionStep
          key={loc.lesson.id}
          loc={loc}
          onDone={advance}
          pointIdx={expoPoint}
          setPointIdx={setExpoPoint}
        />
      )}
      {step === 'laboratorio' && <LabStep loc={loc} onDone={advance} />}
      {step === 'leitura' && (
        <ReadingStep loc={loc} onDone={advance} verseIds={readingVerseIds} vocab={vocab} />
      )}
      {step === 'quiz' && (
        <QuizStep loc={loc} onRetryExposition={() => goToStep('exposicao')} returnGame={returnGame} querySuffix={querySuffix} />
      )}

      {/* Barra sticky de navegação entre passos — sempre ao alcance do polegar */}
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-0 md:left-64 lg:left-72 z-30 px-3 pb-2 pt-2 md:px-6 md:pb-3 pointer-events-none">
        <div className="mx-auto max-w-4xl pointer-events-auto rounded-2xl border border-line glass-surface shadow-pop px-2.5 py-2 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={!prevStep && !(step === 'exposicao' && expoPoint > 0)}
            onClick={() => {
              if (step === 'exposicao' && expoPoint > 0) setExpoPoint((i) => Math.max(0, i - 1));
              else if (prevStep) goToStep(prevStep.id);
            }}
            className="min-h-11 inline-flex items-center gap-1 rounded-xl px-2.5 sm:px-3 text-xs font-bold text-muted hover:text-fg hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-35 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{prevStep?.label ?? 'Início'}</span>
            <span className="sm:hidden">Anterior</span>
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <ProgressRing value={pctSteps} size={34} stroke={3.5} tone="burgundy" label={`${pctSteps}% da lição`}>
              <span className="text-[9px] font-bold text-fg tabular-nums">{stepIndex + 1}/{STEPS.length}</span>
            </ProgressRing>
            <div className="hidden sm:block min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-muted font-bold leading-none">Passo atual</p>
              <p className="text-xs font-bold text-fg truncate mt-0.5">{STEPS[stepIndex]?.label}</p>
            </div>
          </div>

          {nextStep ? (
            step === 'exposicao' ? (
              <PrimaryButton
                onClick={() => {
                  const totalPts = loc.lesson.keyPoints.length;
                  if (expoPoint + 1 < totalPts) {
                    setExpoPoint((i) => Math.min(totalPts - 1, i + 1));
                  } else {
                    advance();
                  }
                }}
                className="min-h-11 px-3.5 sm:px-4 text-xs"
              >
                {expoPoint + 1 < loc.lesson.keyPoints.length
                  ? `Ponto ${expoPoint + 2}/${loc.lesson.keyPoints.length}`
                  : 'Laboratório'}
                <ChevronRight className="h-4 w-4" />
              </PrimaryButton>
            ) : (
              <PrimaryButton onClick={advance} className="min-h-11 px-3.5 sm:px-4 text-xs">
                <span className="sm:hidden">Avançar</span>
                <span className="hidden sm:inline">{nextStep.label}</span>
                <ChevronRight className="h-4 w-4" />
              </PrimaryButton>
            )
          ) : null}
          {!nextStep && step !== 'exposicao' && (
            returnGame ? (
              <button
                type="button"
                onClick={() => void navigate(`/jogos/${returnGame.id}`)}
                className="min-h-11 inline-flex items-center gap-1.5 rounded-xl bg-burgundy px-3.5 text-xs font-bold text-parchment hover:bg-burgundy-hover dark:bg-gold dark:text-navy"
              >
                <Gamepad2 className="h-4 w-4" /> Voltar ao jogo
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const url = nextPath(loc);
                  void navigate(url ? `${url}${querySuffix}` : '/licoes');
                }}
                className="min-h-11 inline-flex items-center gap-1.5 rounded-xl bg-burgundy px-3.5 text-xs font-bold text-parchment hover:bg-burgundy-hover dark:bg-gold dark:text-navy"
              >
                {nextPath(loc) ? 'Próxima lição' : 'Currículo'}
                <ChevronRight className="h-4 w-4" />
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
