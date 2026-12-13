import { FIRST_PETER_GUIDED, FIRST_PETER_FAITH_GUIDED, FIRST_PETER_HOLINESS_GUIDED, FIRST_PETER_LOVE_GUIDED, FIRST_PETER_STONES_GUIDED, FIRST_PETER_FREEDOM_GUIDED, FIRST_PETER_SUFFERING_GUIDED, FIRST_PETER_HOUSEHOLD_GUIDED, FIRST_PETER_PEACE_GUIDED, FIRST_PETER_BAPTISM_GUIDED, FIRST_PETER_GIFTS_GUIDED, FIRST_PETER_TRIAL_GUIDED, FIRST_PETER_SHEPHERDS_GUIDED, FIRST_PETER_ENDING_GUIDED } from '../data/letters/firstPeterGuided';
import { ONE_JOHN_REVIEW, ONE_JOHN_REVIEW_2, ONE_JOHN_REVIEW_3, ONE_JOHN_REVIEW_4, ONE_JOHN_REVIEW_5, ONE_JOHN_REVIEW_6 } from '../data/letters/oneJohnReview';
import { TWO_JOHN_REVIEW } from '../data/letters/twoJohnReview';
import { JUDE_GUIDED } from '../data/letters/judeGuided';
import { PHILEMON_REVIEW } from '../data/letters/philemonReview';
import { TWO_PETER_GUIDED, TWO_PETER_GROWTH_GUIDED, TWO_PETER_WITNESS_GUIDED, TWO_PETER_WARNING_GUIDED, TWO_PETER_IMAGES_GUIDED, TWO_PETER_PROMISE_GUIDED, TWO_PETER_CLOSING_GUIDED } from '../data/letters/twoPeterGuided';
import { THREE_JOHN_REVIEW } from '../data/letters/threeJohnReview';
import { sampleDeterministic } from './expandedGamesLogic';

export type ReadingGameSource = 'todas' | '1joao' | '2joao' | 'judas' | 'filemom' | '3joao' | '2pedro' | '1pedro';
export interface ReadingGameQuestion {
  id: string; verseId: string; greek: string; question: string; options: readonly string[];
  correct: number; feedback: string; source: Exclude<ReadingGameSource, 'todas'>; passagePath: string;
}
const judePaths: Record<keyof typeof JUDE_GUIDED, string> = {
  inicio: 'inicio', lembrete: 'lembrete', contraste: 'contraste', imagens: 'imagens',
  profecia: 'profecia', apostolos: 'apostolos', misericordia: 'misericordia', louvor: 'louvor',
};
const judeQuestions = (Object.keys(JUDE_GUIDED) as Array<keyof typeof JUDE_GUIDED>).flatMap(key =>
  JUDE_GUIDED[key].map(q => ({ ...q, source: 'judas' as const, passagePath: `/academia/cartas/judas/${judePaths[key]}` })),
);
const philemonQuestions = PHILEMON_REVIEW.map(q => {
  const verse = Number(q.verseId.split('.')[2]);
  const section = verse <= 7 ? 'inicio' : verse <= 16 ? 'apelo' : 'despedida';
  return { ...q, source: 'filemom' as const, passagePath: `/academia/cartas/filemom/${section}` };
});
const thirdJohnQuestions = THREE_JOHN_REVIEW.map(q => {
  const verse = Number(q.verseId.split('.')[2]);
  const section = verse <= 4 ? 'inicio' : verse <= 8 ? 'hospitalidade' : 'despedida';
  return { ...q, source: '3joao' as const, passagePath: `/academia/cartas/3joao/${section}` };
});
function peterSection(verseId: string): string {
  const [, chapter, verseText] = verseId.split('.');
  const verse = Number(verseText);
  if (chapter === '3') return verse <= 10 ? 'promessa' : 'final';
  if (chapter === '2') return verse <= 10 ? 'advertencia' : 'imagens';
  return verse <= 4 ? 'inicio' : verse <= 11 ? 'crescimento' : 'testemunho';
}
const peterQuestions = [...TWO_PETER_GUIDED, ...TWO_PETER_GROWTH_GUIDED, ...TWO_PETER_WITNESS_GUIDED, ...TWO_PETER_WARNING_GUIDED, ...TWO_PETER_IMAGES_GUIDED, ...TWO_PETER_PROMISE_GUIDED, ...TWO_PETER_CLOSING_GUIDED].map(q => ({
  ...q, source: '2pedro' as const, passagePath: `/academia/cartas/2pedro/${peterSection(q.verseId)}`,
}));
const firstPeterQuestions = [...FIRST_PETER_GUIDED, ...FIRST_PETER_FAITH_GUIDED, ...FIRST_PETER_HOLINESS_GUIDED, ...FIRST_PETER_LOVE_GUIDED, ...FIRST_PETER_STONES_GUIDED, ...FIRST_PETER_FREEDOM_GUIDED, ...FIRST_PETER_SUFFERING_GUIDED, ...FIRST_PETER_HOUSEHOLD_GUIDED, ...FIRST_PETER_PEACE_GUIDED, ...FIRST_PETER_BAPTISM_GUIDED, ...FIRST_PETER_GIFTS_GUIDED, ...FIRST_PETER_TRIAL_GUIDED, ...FIRST_PETER_SHEPHERDS_GUIDED, ...FIRST_PETER_ENDING_GUIDED].map(q => {
  const [, chapter, v] = q.verseId.split('.'); const verse = Number(v);
  const section = chapter === '1' ? verse <= 5 ? 'inicio' : verse <= 12 ? 'fe' : verse <= 21 ? 'santidade' : 'amor' : chapter === '2' ? (verse <= 10 ? 'pedras' : verse <= 17 ? 'liberdade' : 'sofrimento') : chapter === '3' ? (verse <= 7 ? 'familia' : verse <= 17 ? 'paz' : 'batismo') : chapter === '4' ? (verse <= 11 ? 'servico' : 'provas') : (verse <= 7 ? 'pastoreio' : 'final');
  return { ...q, source: '1pedro' as const, passagePath: `/academia/cartas/1pedro/${section}` };
});
function firstJohnSection(verseId: string): string {
  const [, ch, v] = verseId.split('.'); const verse = Number(v);
  if (ch === '1') return verse <= 4 ? 'inicio' : verse <= 7 ? 'luz' : 'confissao';
  if (ch === '2') return verse <= 6 ? 'conhecer' : verse <= 11 ? 'mandamento' : verse <= 17 ? 'mundo' : verse <= 23 ? 'testemunho' : 'permanecer';
  if (ch === '3') return verse <= 3 ? 'filhos' : verse <= 10 ? 'justica' : verse <= 18 ? 'amor' : 'confianca';
  if (ch === '4') return verse <= 6 ? 'espiritos' : verse <= 12 ? 'deus-amor' : 'permanecer-amor';
  return verse <= 5 ? 'fe' : verse <= 12 ? 'vida' : 'final';
}
const firstJohnQuestions = [ONE_JOHN_REVIEW, ONE_JOHN_REVIEW_2, ONE_JOHN_REVIEW_3, ONE_JOHN_REVIEW_4, ONE_JOHN_REVIEW_5, ONE_JOHN_REVIEW_6].flatMap(questions => questions.map(q => ({ ...q, id: `1john-${q.id}`, source: '1joao' as const, passagePath: `/academia/cartas/1joao/${firstJohnSection(q.verseId)}` })));
const secondJohnQuestions = TWO_JOHN_REVIEW.map(q => {
  const verse = Number(q.verseId.split('.')[2]);
  const path = verse === 1 ? '/academia/cartas/2joao' : `/academia/cartas/2joao/${verse <= 3 ? 'saudacao' : verse <= 6 ? 'verdade' : verse <= 9 ? 'advertencia' : 'despedida'}`;
  return { ...q, source: '2joao' as const, passagePath: path };
});
export const READING_QUESTIONS: readonly ReadingGameQuestion[] = [...firstJohnQuestions, ...secondJohnQuestions, ...judeQuestions, ...philemonQuestions, ...thirdJohnQuestions, ...peterQuestions, ...firstPeterQuestions];
export function makeReadingGame(source: ReadingGameSource, seed: number, count = 8): ReadingGameQuestion[] {
  return sampleDeterministic(READING_QUESTIONS.filter(q => source === 'todas' || q.source === source), count, seed);
}

/** Pistas de estratégia, sem revelar a opção correta. */
export function readingHint(question: string): string {
  const q = question.toLocaleLowerCase('pt');
  if (/agente|sujeito|objeto|função/.test(q)) return 'Procure o verbo e pergunte quem pratica ou recebe a ação. Veja se o agente está realmente expresso.';
  if (/particípio|infinitivo|finito/.test(q)) return 'Distinga o verbo com pessoa e número das formas não finitas; compare os finais no contexto.';
  if (/concord|dativo|caso|plural|singular/.test(q)) return 'Compare artigo, nome e modificadores: caso, género e número podem ligar palavras separadas.';
  if (/modo|tempo|analisa|classifica/.test(q)) return 'Observe a forma inteira e compare tempo, voz, modo e pessoa; uma terminação isolada pode ser ambígua.';
  if (/traduz|significa|sentido/.test(q)) return 'Leia a oração completa e compare o sentido das opções sem pressupor que uma glosa sirva todos os contextos.';
  return 'Localize no grego a forma indicada, releia a pergunta e compare cada opção com o contexto.';
}
