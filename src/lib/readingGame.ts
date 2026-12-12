import { JUDE_GUIDED } from '../data/letters/judeGuided';
import { PHILEMON_REVIEW } from '../data/letters/philemonReview';
import { TWO_PETER_GUIDED, TWO_PETER_GROWTH_GUIDED, TWO_PETER_WITNESS_GUIDED } from '../data/letters/twoPeterGuided';
import { THREE_JOHN_REVIEW } from '../data/letters/threeJohnReview';
import { sampleDeterministic } from './expandedGamesLogic';

export type ReadingGameSource = 'todas' | 'judas' | 'filemom' | '3joao' | '2pedro';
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
const peterQuestions = [...TWO_PETER_GUIDED, ...TWO_PETER_GROWTH_GUIDED, ...TWO_PETER_WITNESS_GUIDED].map(q => ({
  ...q, source: '2pedro' as const, passagePath: `/academia/cartas/2pedro/${Number(q.verseId.split('.')[2]) <= 4 ? 'inicio' : Number(q.verseId.split('.')[2]) <= 11 ? 'crescimento' : 'testemunho'}`,
}));
export const READING_QUESTIONS: readonly ReadingGameQuestion[] = [...judeQuestions, ...philemonQuestions, ...thirdJohnQuestions, ...peterQuestions];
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
