import { Navigate, useParams } from 'react-router';
import LetterSection, { type SectionConfig } from '../components/letters/LetterSection';
import { JUDE_GREETING, JUDE_REMINDER, JUDE_CONTRAST, JUDE_IMAGES, JUDE_PROPHECY, JUDE_APOSTLES, JUDE_MERCY, JUDE_DOXOLOGY } from '../data/letters/jude';
import { JUDE_GUIDED, JUDE_FURTHER_READING } from '../data/letters/judeGuided';

const mapPath = '/academia/cartas/judas';
const common = { mapPath, mapLabel: 'Judas', bookShort: 'Jd', chapter: 1 } as const;
const prior: SectionConfig['prior'] = [
  { id: 'jd-1-1-4', label: 'Jd 1:1–4' }, { id: 'jd-1-5-7', label: 'Jd 1:5–7' },
  { id: 'jd-1-8-10', label: 'Jd 1:8–10' }, { id: 'jd-1-11-13', label: 'Jd 1:11–13' },
  { id: 'jd-1-14-16', label: 'Jd 1:14–16' }, { id: 'jd-1-17-19', label: 'Jd 1:17–19' },
  { id: 'jd-1-20-23', label: 'Jd 1:20–23' },
];
const configs: Record<string, SectionConfig> = {
  inicio: {
    ...common, guidedQuestions: JUDE_GUIDED.inicio, passage: JUDE_GREETING, draftId: 'jd-1-1-4', returnPath: `${mapPath}/inicio`, draftInputId: 'jude-greeting-draft', reference: 'Jd 1:1–4', prior: [],
    lexicalStrong: 'G4129', lexicalLabel: 'Consultar πληθύνω no léxico', grammarNote: 'Os particípios e o adjetivo da saudação concordam no dativo plural. πληθυνθείη é optativo segundo o corpus, um exemplo contextual e não paradigma completo.',
    question: 'Como o corpus analisa πληθυνθείη em Judas 1:2?', options: ['Aoristo passivo do optativo, 3.ª singular', 'Presente ativo do imperativo, 2.ª plural', 'Substantivo no dativo'], correct: 'Aoristo passivo do optativo, 3.ª singular', feedback: 'πληθυνθείη é optativo aoristo passivo, 3.ª singular, numa saudação que expressa desejo.', quizName: 'jude-greeting',
    practiceStrong: 'G2192', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de ἔχω na oficina', practiceCaution: 'O recorte gerado em revisão é do indicativo; não fornece o optativo πληθυνθείη.',
    previous: { path: mapPath, label: 'Voltar ao mapa de Judas' }, next: { path: `${mapPath}/lembrete`, label: 'Continuar para Judas 1:5–7' },
  },
  lembrete: {
    ...common, guidedQuestions: JUDE_GUIDED.lembrete, passage: JUDE_REMINDER, draftId: 'jd-1-5-7', returnPath: `${mapPath}/lembrete`, draftInputId: 'jude-reminder-draft', reference: 'Jd 1:5–7', prior: [{ id: 'jd-1-1-4', label: 'Jd 1:1–4' }],
    lexicalStrong: 'G5083', lexicalLabel: 'Consultar τηρέω no léxico', grammarNote: 'O corpus distingue o particípio τηρήσαντας do perfeito finito τετήρηκεν. Judas 1:5 contém variante textual; contexto e edição importam.',
    question: 'Como o corpus analisa τετήρηκεν em Judas 1:6?', options: ['Perfeito ativo do indicativo, 3.ª singular', 'Aoristo passivo do imperativo, 2.ª plural', 'Particípio feminino'], correct: 'Perfeito ativo do indicativo, 3.ª singular', feedback: 'τετήρηκεν é perfeito ativo do indicativo, 3.ª singular, de τηρέω; τηρήσαντας é particípio aoristo.', quizName: 'jude-reminder',
    practiceStrong: 'G4100', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de πιστεύω na oficina', practiceCaution: 'O recorte gerado em revisão é do indicativo; não inclui o particípio πιστεύσαντας.',
    previous: { path: `${mapPath}/inicio`, label: 'Rever Judas 1:1–4' }, next: { path: `${mapPath}/contraste`, label: 'Continuar para Judas 1:8–10' },
  },
  contraste: {
    ...common, guidedQuestions: JUDE_GUIDED.contraste, passage: JUDE_CONTRAST, draftId: 'jd-1-8-10', returnPath: `${mapPath}/contraste`, draftInputId: 'jude-contrast-draft', reference: 'Jd 1:8–10', prior: [{ id: 'jd-1-1-4', label: 'Jd 1:1–4' }, { id: 'jd-1-5-7', label: 'Jd 1:5–7' }],
    lexicalStrong: 'G2008', lexicalLabel: 'Consultar ἐπιτιμάω no léxico', grammarNote: 'ἐπενεγκεῖν é infinitivo; Ἐπιτιμήσαι é optativo segundo o corpus. A forma e o contexto distinguem as funções.',
    question: 'Como o corpus analisa Ἐπιτιμήσαι em Judas 1:9?', options: ['Aoristo ativo do optativo, 3.ª singular', 'Presente ativo do imperativo, 2.ª plural', 'Perfeito passivo do indicativo'], correct: 'Aoristo ativo do optativo, 3.ª singular', feedback: 'Ἐπιτιμήσαι é optativo aoristo ativo, 3.ª singular, na expressão de desejo.', quizName: 'jude-contrast',
    practiceStrong: 'G3004', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de λέγω na oficina', practiceCaution: 'O recorte em revisão é do indicativo; não fornece o optativo Ἐπιτιμήσαι.',
    furtherReading: JUDE_FURTHER_READING.contraste,
    previous: { path: `${mapPath}/lembrete`, label: 'Rever Judas 1:5–7' }, next: { path: `${mapPath}/imagens`, label: 'Continuar para Judas 1:11–13' },
  },
  imagens: {
    ...common, guidedQuestions: JUDE_GUIDED.imagens, passage: JUDE_IMAGES, draftId: 'jd-1-11-13', returnPath: `${mapPath}/imagens`, draftInputId: 'jude-images-draft', reference: 'Jd 1:11–13', prior: [{ id: 'jd-1-1-4', label: 'Jd 1:1–4' }, { id: 'jd-1-5-7', label: 'Jd 1:5–7' }, { id: 'jd-1-8-10', label: 'Jd 1:8–10' }],
    lexicalStrong: 'G5083', lexicalLabel: 'Consultar τηρέω no léxico', grammarNote: 'As imagens incluem nomes e particípios concordantes; τετήρηται é perfeito passivo do indicativo, segundo o corpus.',
    question: 'Como o corpus analisa τετήρηται em Judas 1:13?', options: ['Perfeito passivo do indicativo, 3.ª singular', 'Aoristo ativo do optativo, 3.ª singular', 'Particípio presente feminino plural'], correct: 'Perfeito passivo do indicativo, 3.ª singular', feedback: 'τετήρηται é perfeito passivo finito, 3.ª singular, de τηρέω.', quizName: 'jude-images',
    practiceStrong: 'G4100', practiceGroup: 'AAI', practiceLabel: 'Rever o aoristo de πιστεύω na oficina', practiceCaution: 'O recorte é do indicativo e não é um paradigma do perfeito passivo.',
    furtherReading: JUDE_FURTHER_READING.imagens,
    previous: { path: `${mapPath}/contraste`, label: 'Rever Judas 1:8–10' }, next: { path: `${mapPath}/profecia`, label: 'Continuar para Judas 1:14–16' },
  },
  profecia: {
    ...common, guidedQuestions: JUDE_GUIDED.profecia, passage: JUDE_PROPHECY, draftId: 'jd-1-14-16', returnPath: `${mapPath}/profecia`, draftInputId: 'jude-prophecy-draft', reference: 'Jd 1:14–16', prior: prior.slice(0, 4),
    lexicalStrong: 'G4395', lexicalLabel: 'Consultar προφητεύω no léxico', grammarNote: 'Προεφήτευσεν é verbo finito; ποιῆσαι e ἐλέγξαι são infinitivos. O discurso de Enoque requer contexto.',
    question: 'Como o corpus analisa ποιῆσαι em Judas 1:15?', options: ['Infinitivo aoristo ativo', 'Imperativo presente médio', 'Perfeito ativo do indicativo'], correct: 'Infinitivo aoristo ativo', feedback: 'ποιῆσαι é infinitivo aoristo ativo, tal como ἐλέγξαι.', quizName: 'jude-prophecy',
    practiceStrong: 'G4160', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de ποιέω na oficina', practiceCaution: 'O recorte é do indicativo, não inclui o infinitivo ποιῆσαι.',
    previous: { path: `${mapPath}/imagens`, label: 'Rever Judas 1:11–13' }, next: { path: `${mapPath}/apostolos`, label: 'Continuar para Judas 1:17–19' },
  },
  apostolos: {
    ...common, guidedQuestions: JUDE_GUIDED.apostolos, passage: JUDE_APOSTLES, draftId: 'jd-1-17-19', returnPath: `${mapPath}/apostolos`, draftInputId: 'jude-apostles-draft', reference: 'Jd 1:17–19', prior: prior.slice(0, 5),
    lexicalStrong: 'G3403', lexicalLabel: 'Consultar μιμνῄσκω no léxico', grammarNote: 'μνήσθητε é imperativo na análise do corpus; προειρημένων é particípio perfeito passivo que concorda com ῥημάτων.',
    question: 'Como o corpus analisa μνήσθητε em Judas 1:17?', options: ['Aoristo passivo do imperativo, 2.ª plural', 'Perfeito ativo do indicativo, 3.ª singular', 'Infinitivo presente'], correct: 'Aoristo passivo do imperativo, 2.ª plural', feedback: 'μνήσθητε é imperativo aoristo passivo na etiqueta do corpus; «lembrai-vos» é tradução contextual.', quizName: 'jude-apostles',
    practiceStrong: 'G1510', practiceGroup: 'FMI', practiceLabel: 'Comparar o futuro de εἰμί na oficina', practiceCaution: 'As formas geradas estão em revisão; observe ἔσονται no corpus antes de generalizar.',
    furtherReading: JUDE_FURTHER_READING.apostolos,
    previous: { path: `${mapPath}/profecia`, label: 'Rever Judas 1:14–16' }, next: { path: `${mapPath}/misericordia`, label: 'Continuar para Judas 1:20–23' },
  },
  misericordia: {
    ...common, guidedQuestions: JUDE_GUIDED.misericordia, passage: JUDE_MERCY, draftId: 'jd-1-20-23', returnPath: `${mapPath}/misericordia`, draftInputId: 'jude-mercy-draft', reference: 'Jd 1:20–23', prior: prior.slice(0, 6),
    lexicalStrong: 'G5083', lexicalLabel: 'Consultar τηρέω no léxico', grammarNote: 'τηρήσατε é imperativo aoristo; os particípios dos vv. 20–21 acompanham a exortação. Os vv. 22–23 têm variantes textuais.',
    question: 'Como o corpus analisa τηρήσατε em Judas 1:21?', options: ['Aoristo ativo do imperativo, 2.ª plural', 'Presente ativo do infinitivo', 'Perfeito passivo do indicativo'], correct: 'Aoristo ativo do imperativo, 2.ª plural', feedback: 'τηρήσατε é imperativo aoristo ativo, 2.ª plural, de τηρέω.', quizName: 'jude-mercy',
    practiceStrong: 'G3089', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de λύω na oficina', practiceCaution: 'O recorte gerado é do indicativo, não fornece o imperativo τηρήσατε.',
    previous: { path: `${mapPath}/apostolos`, label: 'Rever Judas 1:17–19' }, next: { path: `${mapPath}/louvor`, label: 'Continuar para Judas 1:24–25' },
  },
  louvor: {
    ...common, guidedQuestions: JUDE_GUIDED.louvor, passage: JUDE_DOXOLOGY, draftId: 'jd-1-24-25', returnPath: `${mapPath}/louvor`, draftInputId: 'jude-doxology-draft', reference: 'Jd 1:24–25', prior,
    lexicalStrong: 'G1410', lexicalLabel: 'Consultar δύναμαι no léxico', grammarNote: 'δυναμένῳ é particípio médio; φυλάξαι e στῆσαι são infinitivos aoristos. A doxologia tem variantes textuais.',
    question: 'Como o corpus analisa δυναμένῳ em Judas 1:24?', options: ['Particípio presente médio, dativo masculino singular', 'Aoristo ativo do imperativo, 2.ª plural', 'Infinitivo perfeito passivo'], correct: 'Particípio presente médio, dativo masculino singular', feedback: 'δυναμένῳ é particípio presente médio, dativo masculino singular.', quizName: 'jude-doxology',
    practiceStrong: 'G1510', practiceGroup: 'PAI', practiceLabel: 'Rever εἰμί no presente na oficina', practiceCaution: 'O recorte de εἰμί não conjuga o particípio δυναμένῳ.', wholeJudeReview: true,
    previous: { path: `${mapPath}/misericordia`, label: 'Rever Judas 1:20–23' }, next: { path: '/academia/cartas/2pedro', label: 'Iniciar 2 Pedro' },
  },
};
export default function JudeSectionPage() {
  const { trecho = '' } = useParams();
  const config = Object.hasOwn(configs, trecho) ? configs[trecho] : undefined;
  if (!config) return <Navigate to={mapPath} replace />;
  return <LetterSection key={trecho} config={config} />;
}
