import { Navigate, useParams } from 'react-router';
import LetterSection, { type SectionConfig } from '../components/letters/LetterSection';
import { TWO_PETER_OPENING, TWO_PETER_GROWTH, TWO_PETER_WITNESS, TWO_PETER_WARNING, TWO_PETER_IMAGES, TWO_PETER_PROMISE, TWO_PETER_CLOSING } from '../data/letters/twoPeter';
import { TWO_PETER_GUIDED, TWO_PETER_GROWTH_GUIDED, TWO_PETER_WITNESS_GUIDED, TWO_PETER_WARNING_GUIDED, TWO_PETER_IMAGES_GUIDED, TWO_PETER_PROMISE_GUIDED, TWO_PETER_CLOSING_GUIDED } from '../data/letters/twoPeterGuided';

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
  previous: { path: '/academia/cartas/2pedro/crescimento', label: 'Rever 2 Pedro 1:5–11' }, next: { path: '/academia/cartas/2pedro/advertencia', label: 'Continuar para 2 Pedro 2:1–10' },
};
const warning: SectionConfig = {
  mapPath: '/academia/cartas/2pedro', mapLabel: '2 Pedro', bookShort: '2 Pe', chapter: 2,
  passage: TWO_PETER_WARNING, guidedQuestions: TWO_PETER_WARNING_GUIDED,
  draftId: '2pe-2-1-10', returnPath: '/academia/cartas/2pedro/advertencia', draftInputId: 'two-peter-warning-draft', reference: '2 Pe 2:1–10', prior: [{ id: '2pe-1-1-4', label: '2 Pe 1:1–4' }, { id: '2pe-1-5-11', label: '2 Pe 1:5–11' }, { id: '2pe-1-12-21', label: '2 Pe 1:12–21' }],
  lexicalStrong: 'G4506', lexicalLabel: 'Consultar ῥύομαι no léxico', grammarNote: 'Identifique os futuros, os particípios e a longa construção com Εἰ nos vv. 4–9; o v. 10 continua no v. 11.',
  question: 'Como o corpus analisa βλασφημηθήσεται em 2 Pedro 2:2?', options: ['Futuro passivo do indicativo, 3.ª singular', 'Aoristo ativo do imperativo, 2.ª plural', 'Infinitivo presente médio'], correct: 'Futuro passivo do indicativo, 3.ª singular', feedback: 'βλασφημηθήσεται é futuro passivo, 3.ª singular; ἡ ὁδός é o sujeito.', quizName: 'two-peter-warning',
  practiceStrong: 'G1510', practiceGroup: 'FMI', practiceLabel: 'Comparar o futuro de εἰμί na oficina', practiceCaution: 'O piloto de indicativo está em revisão; as formas de outros lemas, modos e particípios não são geradas aqui.',
  furtherReading: [{ verseId: 'JUD.1.6', label: 'Comparar Judas 1:6', greek: 'ἀγγέλους τε τοὺς μὴ τηρήσαντας τὴν ἑαυτῶν ἀρχὴν', note: 'Compare os anjos nas duas passagens, lendo cada uma no seu contexto; a relação literária é discutida.' }],
  previous: { path: '/academia/cartas/2pedro/testemunho', label: 'Rever 2 Pedro 1:12–21' }, next: { path: '/academia/cartas/2pedro/imagens', label: 'Continuar para 2 Pedro 2:11–22' },
};
const images: SectionConfig = {
  mapPath: '/academia/cartas/2pedro', mapLabel: '2 Pedro', bookShort: '2 Pe', chapter: 2,
  passage: TWO_PETER_IMAGES, guidedQuestions: TWO_PETER_IMAGES_GUIDED,
  draftId: '2pe-2-11-22', returnPath: '/academia/cartas/2pedro/imagens', draftInputId: 'two-peter-images-draft', reference: '2 Pe 2:11–22', prior: [{ id: '2pe-1-1-4', label: '2 Pe 1:1–4' }, { id: '2pe-1-5-11', label: '2 Pe 1:5–11' }, { id: '2pe-1-12-21', label: '2 Pe 1:12–21' }, { id: '2pe-2-1-10', label: '2 Pe 2:1–10' }],
  lexicalStrong: 'G5083', lexicalLabel: 'Consultar τηρέω no léxico', grammarNote: 'Distinga verbos finitos e particípios, examine as concordâncias e compare as imagens sem as usar como insultos.',
  question: 'Como o corpus analisa τετήρηται em 2 Pedro 2:17?', options: ['Perfeito passivo do indicativo, 3.ª singular', 'Aoristo ativo do imperativo, 2.ª plural', 'Infinitivo presente médio'], correct: 'Perfeito passivo do indicativo, 3.ª singular', feedback: 'τετήρηται é perfeito passivo, 3.ª singular; ὁ ζόφος é o sujeito.', quizName: 'two-peter-images',
  practiceStrong: 'G2192', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de ἔχω na oficina', practiceCaution: 'O piloto apresenta apenas recortes do indicativo em revisão; não gera o perfeito passivo τετήρηται.',
  furtherReading: [{ verseId: 'JUD.1.12', label: 'Comparar Judas 1:12', greek: 'οὗτοί εἰσιν οἱ ἐν ταῖς ἀγάπαις ὑμῶν σπιλάδες', note: 'Compare as imagens e leia ambos os contextos; a relação literária e leituras textuais são discutidas.' }],
  previous: { path: '/academia/cartas/2pedro/advertencia', label: 'Rever 2 Pedro 2:1–10' }, next: { path: '/academia/cartas/2pedro/promessa', label: 'Continuar para 2 Pedro 3:1–10' },
};
const promise: SectionConfig = {
  mapPath: '/academia/cartas/2pedro', mapLabel: '2 Pedro', bookShort: '2 Pe', chapter: 3,
  passage: TWO_PETER_PROMISE, guidedQuestions: TWO_PETER_PROMISE_GUIDED,
  draftId: '2pe-3-1-10', returnPath: '/academia/cartas/2pedro/promessa', draftInputId: 'two-peter-promise-draft', reference: '2 Pe 3:1–10', prior: [{ id: '2pe-1-1-4', label: '2 Pe 1:1–4' }, { id: '2pe-1-5-11', label: '2 Pe 1:5–11' }, { id: '2pe-1-12-21', label: '2 Pe 1:12–21' }, { id: '2pe-2-1-10', label: '2 Pe 2:1–10' }, { id: '2pe-2-11-22', label: '2 Pe 2:11–22' }],
  lexicalStrong: 'G2147', lexicalLabel: 'Consultar εὑρίσκω no léxico', grammarNote: 'Identifique os sujeitos, compare formas finitas e particípios e observe a variante textual de 3:10.',
  question: 'Que forma aparece no texto SBLGNT de 2 Pedro 3:10?', options: ['εὑρεθήσεται · será encontrada', 'βλασφημηθήσεται · será difamada', 'ἐγράψαμεν · escrevemos'], correct: 'εὑρεθήσεται · será encontrada', feedback: 'εὑρεθήσεται é futuro passivo do indicativo, 3.ª singular, no corpus; outros testemunhos apresentam variantes.', quizName: 'two-peter-promise',
  practiceStrong: 'G3089', practiceGroup: 'API', practiceLabel: 'Comparar o aoristo passivo de λύω na oficina', practiceCaution: 'O piloto mostra aoristo passivo do indicativo em revisão; não gera o futuro passivo λυθήσεται.',
  furtherReading: [{ verseId: 'JUD.1.18', label: 'Comparar Judas 1:18', greek: 'Ἐπ’ ἐσχάτου χρόνου ἔσονται ἐμπαῖκται', note: 'Compare o anúncio dos escarnecedores nos seus contextos; semelhança não determina a relação literária.' }],
  previous: { path: '/academia/cartas/2pedro/imagens', label: 'Rever 2 Pedro 2:11–22' }, next: { path: '/academia/cartas/2pedro/final', label: 'Continuar para 2 Pedro 3:11–18' },
};
const closing: SectionConfig = {
  mapPath: '/academia/cartas/2pedro', mapLabel: '2 Pedro', bookShort: '2 Pe', chapter: 3,
  passage: TWO_PETER_CLOSING, guidedQuestions: TWO_PETER_CLOSING_GUIDED,
  draftId: '2pe-3-11-18', returnPath: '/academia/cartas/2pedro/final', draftInputId: 'two-peter-closing-draft', reference: '2 Pe 3:11–18', prior: [{ id: '2pe-1-1-4', label: '2 Pe 1:1–4' }, { id: '2pe-1-5-11', label: '2 Pe 1:5–11' }, { id: '2pe-1-12-21', label: '2 Pe 1:12–21' }, { id: '2pe-2-1-10', label: '2 Pe 2:1–10' }, { id: '2pe-2-11-22', label: '2 Pe 2:11–22' }, { id: '2pe-3-1-10', label: '2 Pe 3:1–10' }],
  lexicalStrong: 'G4328', lexicalLabel: 'Consultar προσδοκάω no léxico', grammarNote: 'Compare imperativos e particípios, a construção com ἵνα μή e as expressões em discussão.',
  question: 'Como o corpus analisa αὐξάνετε em 2 Pedro 3:18?', options: ['Imperativo presente ativo, 2.ª plural', 'Futuro passivo, 3.ª singular', 'Infinitivo aoristo'], correct: 'Imperativo presente ativo, 2.ª plural', feedback: 'αὐξάνετε é imperativo presente ativo, 2.ª plural, segundo o corpus.', quizName: 'two-peter-closing',
  practiceStrong: 'G3089', practiceGroup: 'API', practiceLabel: 'Comparar o aoristo passivo de λύω na oficina', practiceCaution: 'O piloto mostra aoristo passivo em revisão; não gera o futuro λυθήσονται nem o particípio λυομένων.',
  previous: { path: '/academia/cartas/2pedro/promessa', label: 'Rever 2 Pedro 3:1–10' }, next: { path: '/academia/cartas/1pedro', label: 'Iniciar 1 Pedro' }, wholeSecondPeterReview: true,
};
export default function SecondPeterSectionPage() {
  const { trecho } = useParams<{ trecho: string }>();
  if (trecho === 'inicio') return <LetterSection key="inicio" config={config} />;
  if (trecho === 'crescimento') return <LetterSection key="crescimento" config={growth} />;
  if (trecho === 'testemunho') return <LetterSection key="testemunho" config={witness} />;
  if (trecho === 'advertencia') return <LetterSection key="advertencia" config={warning} />;
  if (trecho === 'imagens') return <LetterSection key="imagens" config={images} />;
  if (trecho === 'promessa') return <LetterSection key="promessa" config={promise} />;
  if (trecho === 'final') return <LetterSection key="final" config={closing} />;
  return <Navigate to="/academia/cartas/2pedro" replace />;
}
