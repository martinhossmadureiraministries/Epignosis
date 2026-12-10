import type { CourseLesson } from '../../data/courseData';

export type AcademyCourseId =
  | 'GR101' | 'GR102'
  | 'GR201' | 'GR202' | 'GR203'
  | 'GR301' | 'GR302' | 'GR303'
  | 'GR401' | 'GR402' | 'GR403'
  | 'GR501' | 'GR502' | 'GR503'
  | 'GR601' | 'GR602' | 'GR603' | 'GR604' | 'GR605';

/** Quatro vertentes equilibradas de Paul Nation. */
export type NationStrand = 'input' | 'form' | 'output' | 'fluency';

export type AcademyBlockId =
  | 'objetivos'
  | 'exposicao'
  | 'voz_alta'
  | 'lexico'
  | 'analise'
  | 'workbook'
  | 'leitura'
  | 'avaliacao';

export type FormSourceKind = 'nt' | 'paradigm';

export interface CompanionRef {
  /** Obra que o aluno já possui; apenas capítulo/secção, nunca texto copiado. */
  work: string;
  locator: string;
  note?: string;
}

export interface AcademyObjectivesBlock {
  outcomes: string[];
  prerequisites: string[];
  estimatedMin: number;
  strands: NationStrand[];
  companionRefs: CompanionRef[];
  diagnosticPrompt?: string;
}

export interface AcademyExample {
  greek: string;
  sourceKind: FormSourceKind;
  /** Obrigatório quando sourceKind === 'nt'. */
  ref?: string;
  /** Para trechos multi-palavra: versículo do corpus que contém a sequência exata. */
  verseId?: string;
  strongs?: string;
  morphCode?: string;
  focus: string;
  note: string;
}

export interface AcademyTable {
  title: string;
  columns: string[];
  rows: string[][];
  note?: string;
}

export interface AcademyTrap {
  id: string;
  competencyId: string;
  wrong: string;
  right: string;
  why: string;
  /** Guião de correção em voz de tutor — treina também a futura didática do aluno. */
  coachScript: string;
}

export interface AcademyExpositionSection {
  id: string;
  title: string;
  bodyPt: string;
  examples: AcademyExample[];
  table?: AcademyTable;
}

export interface AcademyExpositionBlock {
  sections: AcademyExpositionSection[];
  traps: AcademyTrap[];
}

export interface ReadAloudItem {
  id: string;
  greek: string;
  sourceKind: FormSourceKind;
  ref?: string;
  verseId?: string;
  strongs?: string;
  morphCode?: string;
  focus: string;
  competencyId: string;
  echoTip: string;
}

export interface AcademyReadAloudBlock {
  instructionsPt: string;
  items: ReadAloudItem[];
}

export interface AcademyLemma {
  strongs: string;
  lemma: string;
  /** Contagem real MorphGNT/SBLGNT — validada por teste contra strongsIndex. */
  freqNT: number;
  glossPt: string;
  posPt: string;
  phoneticNote: string;
  exampleRef: string;
  exampleGreek: string;
  competencyId: string;
}

export interface AcademyVocabularyBlock {
  band: string;
  items: AcademyLemma[];
}

export interface ParsingSegment {
  text: string;
  role: string;
  explanation: string;
}

export interface AcademyParsingItem {
  id: string;
  surface: string;
  sourceKind: FormSourceKind;
  ref?: string;
  /** ID do versículo SBLGNT quando surface é trecho multi-palavra contínuo (verificado em NFC). */
  verseId?: string;
  strongs?: string;
  morphCode?: string;
  kind: 'phonological' | 'morphological';
  promptPt: string;
  segments: ParsingSegment[];
  question: string;
  options: string[];
  correctIndex: number;
  answerSummaryPt: string;
  competencyId: string;
  trapId?: string;
}

export interface AcademyParsingBlock {
  items: AcademyParsingItem[];
}

export interface RubricCriterion {
  id: string;
  labelPt: string;
  required: boolean;
}

export interface GrToPtExercise {
  id: string;
  verseId: string;
  ref: string;
  /** Segmento exato contínuo do SBLGNT (verificado por teste). */
  greek: string;
  taskPt: string;
  competencyId: string;
  hints: [string, string];
  rubric: RubricCriterion[];
  referencePt: string;
  alternativesPt: Array<{ text: string; whenValid: string }>;
  commentaryPt: string;
}

export interface PtToGrExercise {
  id: string;
  promptPt: string;
  competencyId: string;
  hints: [string, string];
  /** Formas politónicas legítimas em NFC (inclui ν móvel quando aplicável). */
  acceptedForms: string[];
  referenceGreek: string;
  commentaryPt: string;
}

export interface ExplainFormExercise {
  id: string;
  promptPt: string;
  competencyId: string;
  trapId?: string;
  hintPt: string;
  requiredNotions: RubricCriterion[];
  modelAnswerPt: string;
}

export interface AcademyWorkbookBlock {
  grToPt: GrToPtExercise[];
  ptToGr: PtToGrExercise[];
  explainForm: ExplainFormExercise[];
}

export interface GuidedReadingChunk {
  id: string;
  verseId: string;
  greek: string;
  taskPt: string;
  competencyId: string;
}

export interface GuidedObservationTask {
  id: string;
  verseId: string;
  promptPt: string;
  /** Formas NFC que existem realmente nos tokens desse versículo. */
  expectedTokens: string[];
  feedbackPt: string;
  competencyId: string;
}

export interface AcademyGuidedReadingBlock {
  track: '1jn' | 'john' | 'mark' | 'pauline' | 'periods';
  title: string;
  /** Carregados sob procura do repositório (SQLite no APK) — sem lista fechada de 15 versículos. */
  verseIds: string[];
  /** Reader's Edition: glosa automática abaixo desta frequência OU fora do domínio SM-2. */
  rareWordThresholdFreq: 30 | 20 | 12;
  preStudyStrongs: string[];
  chunks: GuidedReadingChunk[];
  observations: GuidedObservationTask[];
}

export interface RemediationTarget {
  block: AcademyBlockId;
  sectionId?: string;
  trapId?: string;
  actionPt: string;
}

export interface AcademyAssessmentItem {
  id: string;
  competencyId: string;
  promptPt: string;
  greekPrompt?: string;
  options: string[];
  correctIndex: number;
  feedbackPt: string;
  remediation: RemediationTarget;
}

export interface AcademyAssessmentBlock {
  /** Mínimo global exigido para concluir a lição (>= 80). */
  passPct: number;
  /** Mínimo por competência para carimbo de domínio (>= 80); abaixo disso gera remediação imediata. */
  competencyMasteryPct: number;
  items: AcademyAssessmentItem[];
  /** Perguntas curtas de recuperação após remediação dirigida. */
  remediationChecks: AcademyAssessmentItem[];
}

export interface AcademyLesson {
  schema: 'academy.v1';
  id: string;
  code: string;
  courseId: AcademyCourseId;
  semester: 1 | 2 | 3 | 4 | 5 | 6;
  unitId: string;
  unitTitle: string;
  unitIndex: number;
  lessonIndex: number;
  title: string;
  subtitle: string;
  status: 'model_for_review' | 'published';
  competencies: string[];
  blocks: {
    objetivos: AcademyObjectivesBlock;
    exposicao: AcademyExpositionBlock;
    voz_alta: AcademyReadAloudBlock;
    lexico: AcademyVocabularyBlock;
    analise: AcademyParsingBlock;
    workbook: AcademyWorkbookBlock;
    leitura: AcademyGuidedReadingBlock;
    avaliacao: AcademyAssessmentBlock;
  };
  /** Ponte opcional com revisão rápida da edição anterior (não substitui os 8 blocos). */
  legacyReviewLessonId?: string;
  /** Pontos de vigilância usados na síntese automática do bloco 8 para o Caderno da Bancada. */
  summaryWatchPt?: string;
  /** Rótulo curto dos textos-âncora (usado nos cartões Hoje/Academia). */
  anchorLabel?: string;
  /** Nome curto do trecho de leitura guiada para abrir diretamente em /leitura (ex.: «1 João 1»). */
  readingTrackHint?: { bookOrder: number; chapter: number; label: string };
  /** Síntese da unidade exibida no hub (preenchida na 1.ª lição de cada unidade). */
  unitSummaryPt?: string;
}

/** As 41 lições anteriores permanecem intactas como Revisão Rápida (ed. anterior). */
export type AnyLesson = CourseLesson | AcademyLesson;

export function isAcademyLesson(lesson: unknown): lesson is AcademyLesson {
  return Boolean(lesson && typeof lesson === 'object' && (lesson as { schema?: string }).schema === 'academy.v1');
}
