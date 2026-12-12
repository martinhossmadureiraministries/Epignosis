import { Navigate, useParams } from 'react-router';
import LetterSection, { type SectionConfig } from '../components/letters/LetterSection';
import { TWO_PETER_OPENING, TWO_PETER_GROWTH, TWO_PETER_WITNESS } from '../data/letters/twoPeter';
import { TWO_PETER_GUIDED, TWO_PETER_GROWTH_GUIDED, TWO_PETER_WITNESS_GUIDED } from '../data/letters/twoPeterGuided';

const config: SectionConfig = {
  mapPath: '/academia/cartas/2pedro', mapLabel: '2 Pedro', bookShort: '2 Pe', chapter: 1,
  passage: TWO_PETER_OPENING, guidedQuestions: TWO_PETER_GUIDED,
  draftId: '2pe-1-1-4', returnPath: '/academia/cartas/2pedro/inicio', draftInputId: 'two-peter-opening-draft', reference: '2 Pe 1:1–4', prior: [],
  lexicalStrong: 'G1922', lexicalLabel: 'Consultar ἐπίγνωσις no léxico', grammarNote: 'Compare o optativo de desejo, o particípio em genitivo e o subjuntivo com ἵνα; cada forma precisa do contexto.',
  question: 'Como o corpus analisa γένησθε em 2 Pedro 1:4?', options: ['Aoristo médio do subjuntivo, 2.ª plural', 'Presente ativo do indicativo, 1.ª singular', 'Infinitivo perfeito'], correct: 'Aoristo médio do subjuntivo, 2.ª plural', feedback: 'γένησθε é subjuntivo aoristo médio, 2.ª plural, na construção com ἵνα.', quizName: 'two-peter-opening',
  practiceStrong: 'G1096', practiceGroup: 'AMI', practiceLabel: 'Comparar formas de γίνομαι na oficina', practiceCaution: 'O piloto mostra indicativo em revisão; não gera o subjuntivo γένησθε.',
  furtherReading: [{ verseId: 'JUD.1.2', label: 'Comparar Judas 1:2', greek: 'ἔλεος ὑμῖν καὶ εἰρήνη καὶ ἀγάπη πληθυνθείη.', note: 'Ambas as saudações usam πληθυνθείη; uma semelhança não prova dependência literária.' }],
  previous: { path: '/academia/cartas/2pedro', label: 'Voltar ao mapa de 2 Pedro' }, next: { path: '/academia/cartas/2pedro/crescimento', label: 'Continuar para 2 Pedro 1:5–11' },
};
const growth: SectionConfig = {
  mapPath: '/academia/cartas/2pedro', mapLabel: '2 Pedro', bookShort: '2 Pe', chapter: 1,
  passage: TWO_PETER_GROWTH, guidedQuestions: TWO_PETER_GROWTH_GUIDED,
  draftId: '2pe-1-5-11', returnPath: '/academia/cartas/2pedro/crescimento', draftInputId: 'two-peter-growth-draft', reference: '2 Pe 1:5–11', prior: [{ id: '2pe-1-1-4', label: '2 Pe 1:1–4' }],
  lexicalStrong: 'G2023', lexicalLabel: 'Consultar ἐπιχορηγέω no léxico', grammarNote: 'Compare o imperativo de 1:5 com o futuro passivo de 1:11; artigo e caso também orientam a leitura da lista.',
  question: 'Como o corpus analisa ἐπιχορηγηθήσεται em 2 Pedro 1:11?', options: ['Futuro passivo do indicativo, 3.ª singular', 'Imperativo aoristo ativo, 2.ª plural', 'Particípio presente neutro'], correct: 'Futuro passivo do indicativo, 3.ª singular', feedback: 'ἐπιχορηγηθήσεται é futuro passivo, 3.ª singular; ἡ εἴσοδος é o sujeito e o agente não é expresso.', quizName: 'two-peter-growth',
  practiceStrong: 'G4160', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ποιέω na oficina', practiceCaution: 'O piloto em revisão mostra indicativo; não fornece o infinitivo ποιεῖσθαι nem o particípio ποιοῦντες.',
  previous: { path: '/academia/cartas/2pedro/inicio', label: 'Rever 2 Pedro 1:1–4' }, next: { path: '/academia/cartas/2pedro/testemunho', label: 'Continuar para 2 Pedro 1:12–21' },
};
const witness: SectionConfig = {
  mapPath: '/academia/cartas/2pedro', mapLabel: '2 Pedro', bookShort: '2 Pe', chapter: 1,
  passage: TWO_PETER_WITNESS, guidedQuestions: TWO_PETER_WITNESS_GUIDED,
  draftId: '2pe-1-12-21', returnPath: '/academia/cartas/2pedro/testemunho', draftInputId: 'two-peter-witness-draft', reference: '2 Pe 1:12–21', prior: [{ id: '2pe-1-1-4', label: '2 Pe 1:1–4' }, { id: '2pe-1-5-11', label: '2 Pe 1:5–11' }],
  lexicalStrong: 'G5342', lexicalLabel: 'Consultar φέρω no léxico', grammarNote: 'Compare os particípios de φέρω, as suas concordâncias e o verbo finito em 1:17–21.',
  question: 'Como o corpus analisa ἠνέχθη em 2 Pedro 1:21?', options: ['Aoristo passivo do indicativo, 3.ª singular', 'Presente ativo do imperativo, 2.ª plural', 'Particípio perfeito ativo'], correct: 'Aoristo passivo do indicativo, 3.ª singular', feedback: 'ἠνέχθη é aoristo passivo, 3.ª singular; προφητεία é o sujeito.', quizName: 'two-peter-witness',
  practiceStrong: 'G2192', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ἔχω na oficina', practiceCaution: 'O piloto mostra apenas recortes de indicativo em revisão; não cobre os particípios de φέρω.',
  furtherReading: [{ verseId: 'MRK.9.7', label: 'Comparar Marcos 9:7', greek: 'Οὗτός ἐστιν ὁ υἱός μου ὁ ἀγαπητός, ἀκούετε αὐτοῦ.', note: 'Compare a voz na transfiguração; o contexto e as formulações diferem. A semelhança não prova dependência literária.' }],
  previous: { path: '/academia/cartas/2pedro/crescimento', label: 'Rever 2 Pedro 1:5–11' },
};
export default function SecondPeterSectionPage() {
  const { trecho } = useParams<{ trecho: string }>();
  if (trecho === 'inicio') return <LetterSection key="inicio" config={config} />;
  if (trecho === 'crescimento') return <LetterSection key="crescimento" config={growth} />;
  if (trecho === 'testemunho') return <LetterSection key="testemunho" config={witness} />;
  return <Navigate to="/academia/cartas/2pedro" replace />;
}
