import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Ear,
  FileText,
  GraduationCap,
  Layers,
  ScrollText,
  Target,
  Volume2,
} from 'lucide-react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import {
  ExpositionBlockView,
  ObjectivesBlockView,
  ParsingBlockView,
  ReadAloudBlockView,
  VocabularyBlockView,
} from '../components/academy/AcademyFoundationBlocks';
import {
  AssessmentBlockView,
  GuidedReadingBlockView,
  WorkbookBlockView,
  type DraftValue,
} from '../components/academy/AcademyPracticeBlocks';
import { PageHeader, Pill, ProgressRing, SecondaryButton } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { getAcademyLessonById } from '../data/academy';
import type { AssessmentResult } from '../lib/academy/engine';
import { getNominalPractice, getVerbPractice, nominalPracticeUrl, verbPracticeUrl } from '../lib/academy/practiceIntegration';
import { CONJUGATION_PILOT, PILOT_BY_WORKSHOP_MODEL, PILOT_INFO } from '../lib/conjugationPilot';
import { verbLearningUrl } from '../lib/verbLearningPath';
import { resolveLetterReturn } from '../lib/letterRoutes';
import { emptyAcademyRecord, academyRepository } from '../repositories/academyRepository';
import type { AcademyDraftRecord, AcademyLessonRecord } from '../lib/academy/records';
import type { AcademyBlockId, AcademyLesson, RemediationTarget } from '../lib/academy/types';
import { ttsAdapter } from '../native/tts';

const BLOCKS: Array<{ id: AcademyBlockId; n: number; short: string; label: string; icon: typeof BookOpen }> = [
  { id: 'objetivos', n: 1, short: 'Objetivos', label: 'Objetivos & pré-requisitos', icon: Target },
  { id: 'exposicao', n: 2, short: 'Exposição', label: 'Exposição, paradigma & armadilhas', icon: BookOpen },
  { id: 'voz_alta', n: 3, short: 'Voz alta', label: 'Ouvir & ler em voz alta', icon: Ear },
  { id: 'lexico', n: 4, short: 'Léxico', label: 'Léxico de frequência real → SM-2', icon: Volume2 },
  { id: 'analise', n: 5, short: 'Análise', label: 'Análise decomposta', icon: Layers },
  { id: 'workbook', n: 6, short: 'Workbook', label: 'Caderno de exercícios', icon: FileText },
  { id: 'leitura', n: 7, short: 'Leitura', label: 'Leitura guiada do NT', icon: ScrollText },
  { id: 'avaliacao', n: 8, short: 'Avaliação', label: 'Avaliação por competência', icon: ClipboardCheck },
];

function isBlockId(v: string | undefined): v is AcademyBlockId {
  return Boolean(v && BLOCKS.some((b) => b.id === v));
}

function keyOf(kind: AcademyDraftRecord['kind'], itemId: string): string {
  return `${kind}:${itemId}`;
}

export default function AcademyLessonPage() {
  const { licaoId, bloco } = useParams<{ licaoId: string; bloco?: string }>();
  const lesson = getAcademyLessonById(licaoId);
  if (!lesson) return <Navigate to="/academia" replace />;
  const activeBlock: AcademyBlockId = isBlockId(bloco) ? bloco : 'objetivos';
  return <AcademyLessonRunner key={lesson.id} lesson={lesson} activeBlock={activeBlock} />;
}

function AcademyLessonRunner({
  lesson,
  activeBlock,
}: {
  lesson: AcademyLesson;
  activeBlock: AcademyBlockId;
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnToLetter = resolveLetterReturn(searchParams.get('retomar'));
  const returnLetterPath = returnToLetter?.path;
  const { settings } = useSettings();
  const [record, setRecord] = useState<AcademyLessonRecord>(() => emptyAcademyRecord(lesson));
  const [drafts, setDrafts] = useState<Record<string, DraftValue>>({});
  const [loaded, setLoaded] = useState(false);
  const [focusTarget, setFocusTarget] = useState<RemediationTarget | null>(null);
  const savedDraftsRef = useRef<Record<string, DraftValue>>({});

  useEffect(() => {
    let alive = true;
    void academyRepository.loadLessonState(lesson).then((st) => {
      if (!alive) return;
      setRecord(st.record);
      const mapped: Record<string, DraftValue> = {};
      for (const [k, d] of Object.entries(st.drafts)) mapped[k] = { text: d.text, revealed: d.revealed };
      savedDraftsRef.current = mapped;
      setDrafts(mapped);
      setLoaded(true);
    });
    return () => {
      alive = false;
      void ttsAdapter.stop();
    };
  }, [lesson]);

  // Autosave com debounce de rascunhos alterados (apenas escrita externa; sem setState no efeito)
  useEffect(() => {
    if (!loaded) return;
    const id = window.setTimeout(() => {
      for (const [k, v] of Object.entries(drafts)) {
        const prev = savedDraftsRef.current[k];
        if (prev && prev.text === v.text && prev.revealed === v.revealed) continue;
        const [kind, itemId] = k.split(':') as [AcademyDraftRecord['kind'], string];
        savedDraftsRef.current[k] = v;
        void academyRepository.saveDraft(lesson, kind, itemId, v.text, v.revealed);
      }
    }, 400);
    return () => window.clearTimeout(id);
  }, [drafts, lesson, loaded]);

  // Scroll para secção/armadilha alvo quando vem da remediação
  useEffect(() => {
    const anchor = focusTarget?.block === activeBlock ? focusTarget.trapId ?? focusTarget.sectionId : undefined;
    if (anchor) {
      const t = window.setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      return () => window.clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeBlock, focusTarget]);

  const blockIdx = BLOCKS.findIndex((b) => b.id === activeBlock);
  const currentMeta = BLOCKS[blockIdx]!;
  const prevMeta = BLOCKS[blockIdx - 1];
  const nextMeta = BLOCKS[blockIdx + 1];

  const pathFor = useCallback((b: AcademyBlockId) => `/academia/${lesson.id}/${b}${returnLetterPath ? `?${new URLSearchParams({ retomar: returnLetterPath }).toString()}` : ''}`, [lesson.id, returnLetterPath]);

  const goBlock = useCallback((b: AcademyBlockId, target?: RemediationTarget) => {
    setFocusTarget(target ?? null);
    if (b === activeBlock && target) {
      const anchor = target.trapId ?? target.sectionId;
      if (anchor) window.setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
      return;
    }
    void ttsAdapter.stop();
    navigate(pathFor(b));
  }, [activeBlock, navigate, pathFor]);

  const markDone = useCallback(async (b: AcademyBlockId, next?: AcademyBlockId) => {
    const rec = await academyRepository.markBlockDone(lesson, b);
    setRecord(rec);
    if (next) goBlock(next);
  }, [lesson, goBlock]);

  const onDraft = useCallback((kind: AcademyDraftRecord['kind'], itemId: string, text: string, revealed?: boolean) => {
    const k = keyOf(kind, itemId);
    setDrafts((p) => ({ ...p, [k]: { text, revealed: revealed ?? p[k]?.revealed ?? false } }));
  }, []);

  const getDraft = useCallback((kind: AcademyDraftRecord['kind'], itemId: string): DraftValue | undefined => drafts[keyOf(kind, itemId)], [drafts]);

  const handleSubmitAssessment = useCallback(async (
    result: AssessmentResult,
    remediationPassed: ReadonlySet<string>,
    checkAnswers: Readonly<Record<string, number>>,
  ) => {
    const r = await academyRepository.submitAssessment(lesson, result, remediationPassed, checkAnswers);
    const rec = r.record.completed && !r.record.completedBlocks.includes('avaliacao')
      ? await academyRepository.markBlockDone(lesson, 'avaliacao')
      : r.record;
    setRecord(rec);
    return { xpAwarded: r.xpAwarded, completedNow: r.completedNow };
  }, [lesson]);

  const nominalPractice = getNominalPractice(lesson, activeBlock);
  const practiceUrl = nominalPracticeUrl(lesson, activeBlock);
  const verbPractice = getVerbPractice(lesson, activeBlock);
  const verbUrl = verbPracticeUrl(lesson, activeBlock);
  const learningUrl = verbLearningUrl(lesson, activeBlock);
  const pilot = verbPractice ? PILOT_BY_WORKSHOP_MODEL[verbPractice.id] : undefined;
  const pilotVerb = pilot ? CONJUGATION_PILOT.verbs.find((item) => item.strongs === pilot.strongs) : undefined;
  const doneSet = useMemo(() => new Set(record.completedBlocks), [record.completedBlocks]);
  const progressPct = record.completed ? 100 : Math.round((record.completedBlocks.length / BLOCKS.length) * 100);

  return (
    <div className="space-y-5">
      <PageHeader
        backTo="/academia"
        eyebrow={`${lesson.courseId} · ${lesson.unitTitle}`}
        title={lesson.title}
        subtitle={lesson.subtitle}
        compact
        right={
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end gap-1">
              {lesson.status === 'model_for_review' && <Pill tone="gold">Lição-modelo · em validação</Pill>}
              <Pill tone="neutral">{settings.pronunciation === 'erasmian' ? 'Voz B1 · experimental' : 'Koiné séc. I'}</Pill>
            </div>
            <ProgressRing value={progressPct} size={54} stroke={5} tone={record.completed ? 'success' : 'gold'}>
              <span className="text-[11px] font-bold">{progressPct}%</span>
            </ProgressRing>
          </div>
        }
      />

      {returnToLetter && <Link to={returnToLetter.path} className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">← Voltar ao estudo de {returnToLetter.label}</Link>}

      {settings.pronunciation === 'erasmian' && (
        <p className="rounded-xl border border-line bg-card-alt/40 px-3 py-2 text-xs leading-relaxed text-muted">
          Áudio B1 experimental: θ, φ e χ soam como /θ/, /f/ e /x/, em vez das aspiradas /tʰ/, /pʰ/ e /kʰ/ ensinadas nesta trilha.{' '}
          <Link to="/definicoes" className="font-semibold underline">Ver diagnóstico de voz</Link>.
        </p>
      )}

      {/* Trilho dos 8 blocos obrigatórios */}
      <nav aria-label="Blocos da lição" className="-mx-1 px-1 overflow-x-auto pb-1">
        <ol className="flex gap-1.5 min-w-max">
          {BLOCKS.map((b) => {
            const active = b.id === activeBlock;
            const done = doneSet.has(b.id) || (b.id === 'avaliacao' && record.completed);
            return (
              <li key={b.id}>
                <Link
                  to={pathFor(b.id)}
                  onClick={() => setFocusTarget(null)}
                  aria-current={active ? 'step' : undefined}
                  className={`min-h-10 inline-flex items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                      : done
                        ? 'border-success/40 bg-success-soft/60 text-fg'
                        : 'border-line bg-card text-muted hover:text-fg'
                  }`}
                >
                  <span className={`h-5 w-5 rounded-full inline-flex items-center justify-center text-[10px] font-bold ${active ? 'bg-white/15 dark:bg-navy/15' : 'bg-black/[0.05] dark:bg-white/10'}`}>{b.n}</span>
                  {b.short}
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="flex items-center gap-2 text-xs text-muted">
        <currentMeta.icon className="h-4 w-4 text-burgundy dark:text-gold" />
        <span className="font-semibold text-fg">Bloco {currentMeta.n} de 8 · {currentMeta.label}</span>
      </div>

      {nominalPractice && practiceUrl && <aside className="rounded-xl border border-gold/40 bg-gold/10 p-3 sm:p-4 text-sm space-y-1" aria-label="Prática complementar da lição"><p className="font-bold">Prática complementar · {lesson.code}</p><p className="text-muted">{nominalPractice.description} Atividade opcional: não substitui nem conclui os blocos ou a avaliação.</p><Link className="inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold" to={practiceUrl}>{nominalPractice.label} →</Link></aside>}

      {verbPractice && verbUrl && <aside className="rounded-xl border border-gold/40 bg-gold/10 p-3 sm:p-4 text-sm space-y-1" aria-label="Prática verbal complementar da lição"><p className="font-bold">Prática complementar · {lesson.code}</p><p className="text-muted">Treine {verbPractice.title}, reconheça pessoas possíveis e explore um exemplo contextual. A oficina não substitui nem conclui os blocos ou a avaliação.</p>{pilotVerb && <div className="space-y-1 pt-1"><p className="font-bold">Aplicação orientada · <span lang="grc" className="font-greek">{pilotVerb.lemma}</span></p><p className="text-muted">{PILOT_INFO[pilotVerb.strongs]?.guidance}</p><p className="text-xs text-muted">Compare as formas de referência, escolha tempo e pessoa, escreva a resposta e confira o contexto. As formas do conjugador piloto continuam em revisão.</p></div>}<div className="flex flex-wrap gap-x-5"><Link className="inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold" to={verbUrl}>Abrir oficina de verbos →</Link>{learningUrl && <Link className="inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold" to={learningUrl}>Estudar o guia de formas verbais →</Link>}</div></aside>}

      {activeBlock === 'objetivos' && (
        <ObjectivesBlockView
          lesson={lesson}
          onStart={() => void markDone('objetivos', 'exposicao')}
          onDiagnostic={() => goBlock('avaliacao')}
        />
      )}
      {activeBlock === 'exposicao' && (
        <ExpositionBlockView
          lesson={lesson}
          {...(focusTarget?.block === 'exposicao' && focusTarget.sectionId ? { focusSectionId: focusTarget.sectionId } : {})}
          {...(focusTarget?.block === 'exposicao' && focusTarget.trapId ? { focusTrapId: focusTarget.trapId } : {})}
          onDone={() => void markDone('exposicao', 'voz_alta')}
        />
      )}
      {activeBlock === 'voz_alta' && (
        <ReadAloudBlockView
          lesson={lesson}
          checks={record.readAloudChecks}
          onCheck={(itemId, score) => {
            setRecord((p) => ({ ...p, readAloudChecks: { ...p.readAloudChecks, [itemId]: score } }));
            void academyRepository.setReadAloudCheck(lesson, itemId, score).then(setRecord);
          }}
          onDone={() => void markDone('voz_alta', 'lexico')}
        />
      )}
      {activeBlock === 'lexico' && (
        <VocabularyBlockView lesson={lesson} onDone={() => void markDone('lexico', 'analise')} />
      )}
      {activeBlock === 'analise' && (
        <ParsingBlockView lesson={lesson} onDone={() => void markDone('analise', 'workbook')} />
      )}
      {activeBlock === 'workbook' && (
        <WorkbookBlockView
          lesson={lesson}
          getDraft={getDraft}
          onDraft={onDraft}
          scores={record.workbookSelfScores}
          onScore={(itemId, pct) => {
            setRecord((p) => ({ ...p, workbookSelfScores: { ...p.workbookSelfScores, [itemId]: pct } }));
            void academyRepository.saveWorkbookSelfScore(lesson, itemId, pct).then(setRecord);
          }}
          onDone={() => void markDone('workbook', 'leitura')}
        />
      )}
      {activeBlock === 'leitura' && (
        <GuidedReadingBlockView lesson={lesson} onDone={() => void markDone('leitura', 'avaliacao')} />
      )}
      {activeBlock === 'avaliacao' && (
        <AssessmentBlockView
          lesson={lesson}
          record={record}
          onReview={goBlock}
          onSubmit={handleSubmitAssessment}
        />
      )}

      {/* Navegação inferior consistente entre blocos */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-line">
        {prevMeta ? (
          <SecondaryButton className="min-h-10 text-xs" onClick={() => goBlock(prevMeta.id)}>
            <ChevronLeft className="h-4 w-4" /> {prevMeta.n}. {prevMeta.short}
          </SecondaryButton>
        ) : (
          <Link to="/academia" className="min-h-10 inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-fg">
            <GraduationCap className="h-4 w-4" /> Academia
          </Link>
        )}
        {nextMeta && activeBlock !== 'avaliacao' && (
          <SecondaryButton className="min-h-10 text-xs" onClick={() => goBlock(nextMeta.id)}>
            {nextMeta.n}. {nextMeta.short} <ChevronRight className="h-4 w-4" />
          </SecondaryButton>
        )}
      </div>
    </div>
  );
}
