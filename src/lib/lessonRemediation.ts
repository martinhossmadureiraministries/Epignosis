import {
  CURRICULUM_LEVELS,
  buildLessonPath,
  getLessonRecord,
  isLessonCompleted,
  type LessonLocation,
} from '../data/curriculum';
import type { DailyChallengeRecord, GameRunRecord, LessonProgressRecord } from '../db/koineDb';
import { GAME_REGISTRY } from '../games/registry';
import type { GameMistake } from '../games/types';
import type { ProgressSnapshot } from '../repositories/progressRepository';
import { generateDailyChallenge, type DailyQuestion } from './dailyChallengeEngine';

/**
 * Competências pedagógicas que ligam cada jogo da Arena às lições exatas do currículo.
 * Ordem de `lessonCodes`: fundacional → avançada (se faltar a base, sugere a base;
 * se a base já estiver concluída, aponta o aprofundamento ou revisão).
 */
export type StudyTopic =
  | 'alfabeto'
  | 'unciais'
  | 'ditongos'
  | 'acentos'
  | 'pronuncia'
  | 'casos-artigo'
  | 'decl-12'
  | 'decl-3'
  | 'verbo-pres-impf'
  | 'verbo-aor-fut'
  | 'verbo-perf'
  | 'verbo-voz-modo'
  | 'verbo-partes'
  | 'participios'
  | 'sintaxe-casos'
  | 'preposicoes'
  | 'pronomes'
  | 'condicionais'
  | 'discurso'
  | 'lexico'
  | 'critica-textual';

export const STUDY_TOPICS: StudyTopic[] = [
  'alfabeto',
  'unciais',
  'ditongos',
  'acentos',
  'pronuncia',
  'casos-artigo',
  'decl-12',
  'decl-3',
  'verbo-pres-impf',
  'verbo-aor-fut',
  'verbo-perf',
  'verbo-voz-modo',
  'verbo-partes',
  'participios',
  'sintaxe-casos',
  'preposicoes',
  'pronomes',
  'condicionais',
  'discurso',
  'lexico',
  'critica-textual',
];

export const TOPIC_META: Record<StudyTopic, { label: string; lessonCodes: string[] }> = {
  alfabeto: { label: 'Alfabeto & Sigma Final', lessonCodes: ['1.1'] },
  unciais: { label: 'Unciais & Scriptio Continua', lessonCodes: ['1.7', '1.1'] },
  ditongos: { label: 'Ditongos & Iota Subscrito', lessonCodes: ['1.2', '2.1'] },
  acentos: { label: 'Espíritos & Acentuação', lessonCodes: ['1.3', '1.5', '2.5'] },
  pronuncia: { label: 'Pronúncia & Itacismo', lessonCodes: ['1.4', '1.6'] },
  'casos-artigo': { label: 'Artigo & Lógica dos Casos', lessonCodes: ['2.1', '2.4', '4.1'] },
  'decl-12': { label: '1.ª & 2.ª Declinações', lessonCodes: ['2.2', '2.5'] },
  'decl-3': { label: '3.ª Declinação & Irregulares', lessonCodes: ['2.3', '2.6', '2.7'] },
  'verbo-pres-impf': { label: 'Presente, Imperfeito & Aumento', lessonCodes: ['3.1', '3.6'] },
  'verbo-aor-fut': { label: 'Aoristo & Futuro', lessonCodes: ['3.2', '3.5'] },
  'verbo-perf': { label: 'Perfeito & Mais-que-perfeito', lessonCodes: ['3.3', '3.7'] },
  'verbo-voz-modo': { label: 'Vozes & Modos Verbais', lessonCodes: ['3.4', '3.9', '4.7'] },
  'verbo-partes': { label: 'Partes Principais & Verbos em -μι', lessonCodes: ['3.5', '3.6', '3.7'] },
  participios: { label: 'Particípios: Morfologia & Sintaxe', lessonCodes: ['3.8', '4.2', '4.8'] },
  'sintaxe-casos': { label: 'Sintaxe Exegética & Concordância', lessonCodes: ['4.1', '2.8', '4.5', '4.6', '4.7'] },
  preposicoes: { label: 'Regência das Preposições', lessonCodes: ['2.8', '2.1'] },
  pronomes: { label: 'Pronomes em Contexto', lessonCodes: ['2.4', '2.9'] },
  condicionais: { label: 'Orações Condicionais', lessonCodes: ['4.3'] },
  discurso: { label: 'Ordem Grega & Discurso', lessonCodes: ['4.4', '4.8'] },
  lexico: { label: 'Léxico, Raízes & Falsos Amigos', lessonCodes: ['5.3', '5.1', '5.2'] },
  'critica-textual': { label: 'Manuscritos & Crítica Textual', lessonCodes: ['5.5', '5.4', '5.8'] },
};

/** Ligação curricular de todos os jogos (jogáveis + roteiro v1.3–v1.5). */
export const GAME_TOPICS: Record<string, StudyTopic[]> = {
  // v1.0.x
  tinta: ['lexico'],
  word_search: ['decl-12', 'verbo-aor-fut', 'verbo-pres-impf', 'decl-3'],
  leituras: ['sintaxe-casos', 'participios', 'verbo-aor-fut'],
  word_order: ['discurso', 'sintaxe-casos', 'casos-artigo', 'preposicoes'],
  memory: ['decl-12', 'verbo-pres-impf', 'lexico'],
  blitz: ['alfabeto', 'ditongos'],
  roots: ['lexico'],
  diario: ['casos-artigo', 'verbo-aor-fut', 'ditongos', 'lexico'],
  'palavra-do-dia': ['lexico'],
  // v1.1.0
  a1: ['unciais', 'alfabeto'],
  a3: ['ditongos', 'acentos'],
  a4: ['lexico'],
  c1: ['lexico', 'acentos'],
  b2: ['casos-artigo', 'verbo-aor-fut', 'decl-3', 'participios', 'pronomes'],
  d1: ['critica-textual', 'participios', 'sintaxe-casos', 'pronomes', 'preposicoes'],
  // v1.2.0
  a2: ['pronuncia', 'ditongos', 'casos-artigo'],
  b1: ['verbo-aor-fut', 'verbo-pres-impf', 'verbo-voz-modo', 'verbo-perf'],
  b3: ['decl-12', 'decl-3', 'casos-artigo'],
  // Roteiro v1.3–v1.5
  c2: ['lexico'],
  c4: ['lexico', 'preposicoes', 'sintaxe-casos'],
  d2: ['sintaxe-casos', 'casos-artigo'],
  b4: ['decl-12', 'decl-3', 'verbo-aor-fut', 'verbo-voz-modo'],
  e1: ['critica-textual'],
  e2: ['discurso', 'participios'],
};

const GAME_SHORT_TITLES: Record<string, string> = Object.fromEntries(
  GAME_REGISTRY.map((g) => [g.id, g.shortTitle]),
);

const FLAT_LOC_BY_CODE = new Map<string, LessonLocation>();
(() => {
  let globalIndex = 0;
  CURRICULUM_LEVELS.forEach((level, levelIndex) => {
    level.modules.forEach((module, moduleIndex) => {
      module.lessons.forEach((lesson, lessonIndex) => {
        if (!FLAT_LOC_BY_CODE.has(lesson.code)) {
          FLAT_LOC_BY_CODE.set(lesson.code, {
            level,
            module,
            lesson,
            levelIndex,
            moduleIndex,
            lessonIndex,
            globalIndex,
            prev: null,
            next: null,
          });
        }
        globalIndex++;
      });
    });
  });
})();

export function getLessonLocationByCode(code: string): LessonLocation | undefined {
  return FLAT_LOC_BY_CODE.get(code);
}

export function lessonPathFor(loc: LessonLocation): string {
  return buildLessonPath(
    { levelId: loc.level.id, moduleId: loc.module.id, lessonId: loc.lesson.id },
    'exposicao',
  );
}

/** Lições diretamente ligadas a um jogo (para exibir nos cartões da Arena). */
export function getGameRelatedLessons(gameId: string, limit = 2): LessonLocation[] {
  const topics = GAME_TOPICS[gameId] ?? [];
  const seen = new Set<string>();
  const out: LessonLocation[] = [];
  const maxDepth = Math.max(0, ...topics.map((t) => TOPIC_META[t].lessonCodes.length));
  // Largura primeiro (1 lição por competência), depois aprofunda se ainda houver espaço.
  for (let depth = 0; depth < maxDepth && out.length < limit; depth++) {
    for (const topic of topics) {
      const code = TOPIC_META[topic].lessonCodes[depth];
      if (!code || seen.has(code)) continue;
      seen.add(code);
      const loc = FLAT_LOC_BY_CODE.get(code);
      if (loc) out.push(loc);
      if (out.length >= limit) return out;
    }
  }
  return out;
}

function foldText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const TEXT_RULES: Array<{ topic: StudyTopic; re: RegExp }> = [
  { topic: 'participios', re: /particip|\bptc\b|genitivo absoluto/ },
  { topic: 'critica-textual', re: /lacuna|variante|manuscrit|nomina sacra|papiro|codice|homoioteleuton|sigla/ },
  { topic: 'condicionais', re: /condicional|\beav\b|\b1[aª] classe\b/ },
  { topic: 'unciais', re: /uncia|scriptio continua/ },
  { topic: 'ditongos', re: /ditong|iota subscrit|impropri|silab/ },
  { topic: 'acentos', re: /acento|agudo|circunflex|espirito|enclitic|oxiton|limitacao/ },
  { topic: 'pronuncia', re: /erasmian|reconstruida|iotacism|itacism|pronuncia|ditado|homofon/ },
  { topic: 'decl-3', re: /\b3[aª]\s*decl|consonantai|πατηρ|ανηρ|γυνη|σωμα|σαρξ|πολις|βασιλευς|\batic[ao]\b/ },
  { topic: 'decl-12', re: /\b[12][aª]\s*decl/ },
  { topic: 'verbo-perf', re: /\bperfeito\b|\bperf\.?\b|\bplqp\.?\b|reduplic|\bεστηκα\b|\bοιδα\b/ },
  { topic: 'verbo-aor-fut', re: /aorist|\baor\.|futur|\bfut\.|sigmatic|supletiv/ },
  { topic: 'verbo-voz-modo', re: /subjunt|\bsubj\.|imperativ|\bimp\.|optativ|\bopt\.|passiv|\bmedi[oa]\b|\bmed\.|deponente|\bvozes?\b|proibic|\bινα\b/ },
  { topic: 'verbo-pres-impf', re: /\bimperfeito\b|\bimpf\.?\b|\bpresente\b|\bpres\.\b|aumento|contrat|\bliquid|-μι|μι\b/ },
  { topic: 'sintaxe-casos', re: /colwell|granville|sharp|constructio|duplo acusativo|predicado|anartro/ },
  { topic: 'preposicoes', re: /preposic|regencia preposicional|regencia de casos/ },
  { topic: 'pronomes', re: /\bpronomes?\b|reflexiv|reciproc|\brelativ[oa]s?\b|intensiv|demonstrativ/ },
  { topic: 'casos-artigo', re: /dativo|genitivo|nominativo|acusativo|vocativo|\bcasos?\b|artigo|concordanc|neutro plural|adjetiv|regencia/ },
  { topic: 'discurso', re: /ordem das palavras|discurso|quiasm|periodo|pos-positiv|enfase retorica/ },
  { topic: 'alfabeto', re: /\bletras?\b|alfabet|sigma|translitera|gama nasal|\balfa\b|\bbeta\b|\bomega\b/ },
  { topic: 'lexico', re: /falso amigo|raiz|campo semantic|sinonim|glosa|lema|hapax|frequencia|lexic/ },
];

/** Infere competências a partir do texto do erro (rótulo morfológico, regra ou explicação). */
export function inferTopicsFromText(text: string): StudyTopic[] {
  const folded = foldText(text);
  const found: StudyTopic[] = [];
  for (const { topic, re } of TEXT_RULES) {
    if (re.test(folded) && !found.includes(topic)) found.push(topic);
  }
  return found;
}

function isStudyTopic(value: string | undefined): value is StudyTopic {
  return Boolean(value && (STUDY_TOPICS as string[]).includes(value));
}

/** Combina tópico explícito do jogo → inferência do prompt → tópicos padrão do jogo. */
export function classifyMistake(gameId: string, mistake: GameMistake): StudyTopic[] {
  const out: StudyTopic[] = [];
  const push = (t: StudyTopic | undefined) => {
    if (t && !out.includes(t)) out.push(t);
  };
  if (isStudyTopic(mistake.topic)) push(mistake.topic);
  for (const t of inferTopicsFromText(mistake.prompt)) {
    push(t);
    if (out.length >= 2) break;
  }
  if (out.length === 0) {
    for (const t of GAME_TOPICS[gameId] ?? ['lexico']) {
      push(t);
      if (out.length >= 2) break;
    }
  }
  return out;
}

export interface MistakeSource {
  gameId: string;
  mistakes: GameMistake[];
  /** Peso por erro (partidas mais recentes pesam mais). */
  weight?: number;
}

export interface LessonRecommendation {
  topic: StudyTopic;
  topicLabel: string;
  location: LessonLocation;
  path: string;
  completed: boolean;
  bestQuizScore?: number;
  errorWeight: number;
  mistakeCount: number;
  sourceGameIds: string[];
  sourceGames: string[];
  samplePrompts: string[];
  reason: string;
}

interface MutableRec {
  topics: StudyTopic[];
  location: LessonLocation;
  completed: boolean;
  bestQuizScore?: number;
  errorWeight: number;
  mistakeCount: number;
  sourceGameIds: Set<string>;
  samplePrompts: string[];
}

function pickLessonForTopic(
  topic: StudyTopic,
  completedLessons: Record<string, LessonProgressRecord>,
): { location: LessonLocation; completed: boolean; bestQuizScore?: number } | null {
  const codes = TOPIC_META[topic].lessonCodes;
  for (const code of codes) {
    const loc = FLAT_LOC_BY_CODE.get(code);
    if (!loc) continue;
    if (!isLessonCompleted(completedLessons, loc.lesson)) {
      return { location: loc, completed: false };
    }
  }
  // Todas concluídas nesta cadeia → sugerir revisão da que teve pior quiz (ou a última).
  let weakest: { location: LessonLocation; completed: true; bestQuizScore?: number } | null = null;
  for (const code of codes) {
    const loc = FLAT_LOC_BY_CODE.get(code);
    if (!loc) continue;
    const rec = getLessonRecord(completedLessons, loc.lesson);
    const score = rec?.bestQuizScore ?? rec?.quizScore ?? 100;
    if (!weakest || score < (weakest.bestQuizScore ?? 100)) {
      weakest = { location: loc, completed: true, ...(score !== undefined ? { bestQuizScore: score } : {}) };
    }
  }
  return weakest;
}

/**
 * Agrega erros por competência e escolhe a lição certa:
 * - prioriza lições AINDA NÃO concluídas na cadeia da competência;
 * - se já concluiu a base mas continua a errar, sugere o aprofundamento;
 * - se concluiu tudo na cadeia, sugere rever a lição com menor pontuação no quiz.
 */
export function recommendLessonsFromMistakes(
  sources: MistakeSource[],
  completedLessons: Record<string, LessonProgressRecord>,
  limit = 3,
): LessonRecommendation[] {
  const byLesson = new Map<string, MutableRec>();

  for (const source of sources) {
    const weight = source.weight ?? 1;
    for (const mistake of source.mistakes) {
      const topics = classifyMistake(source.gameId, mistake);
      const countedLessons = new Set<string>();
      topics.forEach((topic, idx) => {
        const w = weight * (idx === 0 ? 1 : 0.45);
        const picked = pickLessonForTopic(topic, completedLessons);
        if (!picked) return;
        const key = picked.location.lesson.code;
        let entry = byLesson.get(key);
        if (!entry) {
          entry = {
            topics: [],
            location: picked.location,
            completed: picked.completed,
            ...(picked.bestQuizScore !== undefined ? { bestQuizScore: picked.bestQuizScore } : {}),
            errorWeight: 0,
            mistakeCount: 0,
            sourceGameIds: new Set<string>(),
            samplePrompts: [],
          };
          byLesson.set(key, entry);
        }
        if (!entry.topics.includes(topic)) entry.topics.push(topic);
        entry.errorWeight += w;
        if (!countedLessons.has(key)) {
          countedLessons.add(key);
          entry.mistakeCount += 1;
        }
        entry.sourceGameIds.add(source.gameId);
        if (entry.samplePrompts.length < 2 && !entry.samplePrompts.includes(mistake.prompt)) {
          entry.samplePrompts.push(mistake.prompt);
        }
      });
    }
  }

  return [...byLesson.values()]
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (Math.abs(b.errorWeight - a.errorWeight) > 0.01) return b.errorWeight - a.errorWeight;
      return a.location.globalIndex - b.location.globalIndex;
    })
    .slice(0, Math.max(0, limit))
    .map((entry) => {
      const primaryTopic = entry.topics[0]!;
      const topicLabel = entry.topics.map((t) => TOPIC_META[t].label).slice(0, 2).join(' · ');
      const sourceGameIds = [...entry.sourceGameIds];
      const sourceGames = sourceGameIds.map((id) => GAME_SHORT_TITLES[id] ?? id);
      const gamesText =
        sourceGames.length <= 2
          ? sourceGames.join(' e ')
          : `${sourceGames.slice(0, 2).join(', ')} +${sourceGames.length - 2}`;
      const reason = entry.completed
        ? `Já concluiu esta lição, mas ${entry.mistakeCount} ${entry.mistakeCount === 1 ? 'erro recente' : 'erros recentes'} em ${gamesText} mostram que vale a pena rever ${TOPIC_META[primaryTopic].label.toLowerCase()}.`
        : `${entry.mistakeCount} ${entry.mistakeCount === 1 ? 'erro' : 'erros'} em ${gamesText} ${entry.mistakeCount === 1 ? 'aponta' : 'apontam'} para ${TOPIC_META[primaryTopic].label.toLowerCase()} — esta lição cobre exatamente essa regra.`;
      return {
        topic: primaryTopic,
        topicLabel,
        location: entry.location,
        path: lessonPathFor(entry.location),
        completed: entry.completed,
        ...(entry.bestQuizScore !== undefined ? { bestQuizScore: entry.bestQuizScore } : {}),
        errorWeight: Number(entry.errorWeight.toFixed(2)),
        mistakeCount: entry.mistakeCount,
        sourceGameIds,
        sourceGames,
        samplePrompts: entry.samplePrompts,
        reason,
      };
    });
}

const DAILY_CATEGORY_TOPIC: Record<string, StudyTopic> = {
  Fonética: 'ditongos',
  Morfologia: 'decl-12',
  Vocabulário: 'lexico',
  Sintaxe: 'sintaxe-casos',
};


/** Converte as respostas de um Desafio Diário em erros etiquetados por competência. */
export function dailyAnswersToMistakes(questions: DailyQuestion[], answers: boolean[]): GameMistake[] {
  const mistakes: GameMistake[] = [];
  answers.forEach((ok, i) => {
    if (ok) return;
    const q = questions[i];
    if (!q) return;
    const inferred = inferTopicsFromText(`${q.prompt} ${q.explanation}`);
    mistakes.push({
      ...(q.strongs ? { strongs: q.strongs } : {}),
      topic: inferred[0] ?? DAILY_CATEGORY_TOPIC[q.category] ?? 'lexico',
      prompt: `${q.category}: ${q.prompt} → ${q.options[q.correctIndex] ?? ''}`,
    });
  });
  return mistakes;
}

/** Reconstrói erros do Desafio Diário (determinístico por data — sem migração de schema). */
export function dailyChallengeMistakeSources(
  dailyChallenges: Record<string, DailyChallengeRecord>,
  maxDays = 3,
): MistakeSource[] {
  const keys = Object.keys(dailyChallenges).sort().reverse().slice(0, maxDays);
  const sources: MistakeSource[] = [];
  keys.forEach((dateKey, idx) => {
    const rec = dailyChallenges[dateKey]!;
    if (!rec.answers?.length || rec.answers.every(Boolean)) return;
    const { questions } = generateDailyChallenge(dateKey);
    const mistakes = dailyAnswersToMistakes(questions, rec.answers);
    if (mistakes.length) {
      sources.push({ gameId: 'diario', mistakes, weight: Math.max(0.5, 0.85 - idx * 0.15) });
    }
  });
  return sources;
}

/** Recomendações transversais a partir das últimas partidas com erros + desafios diários recentes. */
export function getRecentRecommendations(
  snapshot: Pick<ProgressSnapshot, 'recentMistakeRuns' | 'completedLessons' | 'dailyChallenges'>,
  limit = 3,
): LessonRecommendation[] {
  const runSources: MistakeSource[] = (snapshot.recentMistakeRuns ?? [])
    .filter((run: GameRunRecord) => run.mistakes?.length)
    .slice(0, 20)
    .map((run, idx) => ({
      gameId: run.gameId,
      mistakes: run.mistakes!,
      weight: Math.max(0.55, 1 - idx * 0.03),
    }));
  return recommendLessonsFromMistakes(
    [...runSources, ...dailyChallengeMistakeSources(snapshot.dailyChallenges)],
    snapshot.completedLessons,
    limit,
  );
}
