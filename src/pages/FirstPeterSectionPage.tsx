import { Navigate, useParams } from 'react-router';
import LetterSection, { type SectionConfig } from '../components/letters/LetterSection';
import { FIRST_PETER_OPENING, FIRST_PETER_FAITH, FIRST_PETER_HOLINESS, FIRST_PETER_LOVE, FIRST_PETER_STONES, FIRST_PETER_FREEDOM, FIRST_PETER_SUFFERING, FIRST_PETER_HOUSEHOLD, FIRST_PETER_PEACE, FIRST_PETER_BAPTISM, FIRST_PETER_GIFTS, FIRST_PETER_TRIAL, FIRST_PETER_SHEPHERDS, FIRST_PETER_ENDING } from '../data/letters/firstPeter';
import { FIRST_PETER_GUIDED, FIRST_PETER_FAITH_GUIDED, FIRST_PETER_HOLINESS_GUIDED, FIRST_PETER_LOVE_GUIDED, FIRST_PETER_STONES_GUIDED, FIRST_PETER_FREEDOM_GUIDED, FIRST_PETER_SUFFERING_GUIDED, FIRST_PETER_HOUSEHOLD_GUIDED, FIRST_PETER_PEACE_GUIDED, FIRST_PETER_BAPTISM_GUIDED, FIRST_PETER_GIFTS_GUIDED, FIRST_PETER_TRIAL_GUIDED, FIRST_PETER_SHEPHERDS_GUIDED, FIRST_PETER_ENDING_GUIDED } from '../data/letters/firstPeterGuided';

const config: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 1,
  passage: FIRST_PETER_OPENING, guidedQuestions: FIRST_PETER_GUIDED,
  draftId: '1pe-1-1-5', returnPath: '/academia/cartas/1pedro/inicio', draftInputId: 'first-peter-opening-draft', reference: '1 Pe 1:1–5', prior: [],
  lexicalStrong: 'G1680', lexicalLabel: 'Consultar ἐλπίς no léxico', grammarNote: 'Observe a saudação, os adjetivos que descrevem a herança e os diferentes particípios.',
  question: 'Como o corpus analisa τετηρημένην em 1 Pedro 1:4?', options: ['Particípio perfeito passivo, acusativo feminino singular', 'Aoristo ativo, 3.ª plural', 'Infinitivo presente médio'], correct: 'Particípio perfeito passivo, acusativo feminino singular', feedback: 'τετηρημένην concorda com κληρονομίαν, a herança.', quizName: 'first-peter-opening',
  practiceStrong: 'G3089', practiceGroup: 'API', practiceLabel: 'Comparar o aoristo passivo de λύω na oficina', practiceCaution: 'O piloto mostra apenas recortes do indicativo em revisão; não gera o infinitivo ἀποκαλυφθῆναι nem os particípios do trecho.',
  furtherReading: [{ verseId: '2PE.1.2', label: 'Comparar 2 Pedro 1:2', greek: 'χάρις ὑμῖν καὶ εἰρήνη πληθυνθείη', note: 'Compare a saudação e os respetivos contextos; a semelhança não demonstra dependência literária.' }],
  previous: { path: '/academia/cartas/1pedro', label: 'Voltar ao mapa de 1 Pedro' }, next: { path: '/academia/cartas/1pedro/fe', label: 'Continuar para 1 Pedro 1:6–12' },
};
const faith: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 1,
  passage: FIRST_PETER_FAITH, guidedQuestions: FIRST_PETER_FAITH_GUIDED,
  draftId: '1pe-1-6-12', returnPath: '/academia/cartas/1pedro/fe', draftInputId: 'first-peter-faith-draft', reference: '1 Pe 1:6–12', prior: [{ id: '1pe-1-1-5', label: '1 Pe 1:1–5' }],
  lexicalStrong: 'G1381', lexicalLabel: 'Consultar δοκιμάζω no léxico', grammarNote: 'Distinga os particípios ligados ao ouro, os verbos finitos e as formas relativas aos profetas.',
  question: 'Qual é o sujeito de ἐδήλου em 1 Pedro 1:11?', options: ['τὸ πνεῦμα', 'προφῆται', 'παθήματα'], correct: 'τὸ πνεῦμα', feedback: 'τὸ πνεῦμα é nominativo neutro singular; ἐδήλου é imperfeito ativo do indicativo.', quizName: 'first-peter-faith',
  practiceStrong: 'G25', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ἀγαπάω na oficina', practiceCaution: 'O piloto em revisão apresenta recortes do indicativo; não gera os particípios ou o subjuntivo da passagem.',
  previous: { path: '/academia/cartas/1pedro/inicio', label: 'Rever 1 Pedro 1:1–5' }, next: { path: '/academia/cartas/1pedro/santidade', label: 'Continuar para 1 Pedro 1:13–21' },
};
const holiness: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 1,
  passage: FIRST_PETER_HOLINESS, guidedQuestions: FIRST_PETER_HOLINESS_GUIDED,
  draftId: '1pe-1-13-21', returnPath: '/academia/cartas/1pedro/santidade', draftInputId: 'first-peter-holiness-draft', reference: '1 Pe 1:13–21', prior: [{ id: '1pe-1-1-5', label: '1 Pe 1:1–5' }, { id: '1pe-1-6-12', label: '1 Pe 1:6–12' }],
  lexicalStrong: 'G1680', lexicalLabel: 'Consultar ἐλπίς no léxico', grammarNote: 'Diferencie os imperativos e o futuro da citação; compare os particípios e as concordâncias.',
  question: 'Como o corpus analisa ἔσεσθε em 1 Pedro 1:16?', options: ['Futuro médio do indicativo, 2.ª plural', 'Imperativo aoristo passivo, 2.ª plural', 'Infinitivo presente'], correct: 'Futuro médio do indicativo, 2.ª plural', feedback: 'ἔσεσθε é futuro médio do indicativo segundo o corpus; a citação tem força exortativa no contexto.', quizName: 'first-peter-holiness',
  practiceStrong: 'G1510', practiceGroup: 'FMI', practiceLabel: 'Comparar o futuro de εἰμί na oficina', practiceCaution: 'O piloto de indicativo está em revisão; não gera os imperativos γενήθητε e ἀναστράφητε.',
  previous: { path: '/academia/cartas/1pedro/fe', label: 'Rever 1 Pedro 1:6–12' }, next: { path: '/academia/cartas/1pedro/amor', label: 'Continuar para 1 Pedro 1:22–25' },
};
const love: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 1,
  passage: FIRST_PETER_LOVE, guidedQuestions: FIRST_PETER_LOVE_GUIDED,
  draftId: '1pe-1-22-25', returnPath: '/academia/cartas/1pedro/amor', draftInputId: 'first-peter-love-draft', reference: '1 Pe 1:22–25', prior: [{ id: '1pe-1-1-5', label: '1 Pe 1:1–5' }, { id: '1pe-1-6-12', label: '1 Pe 1:6–12' }, { id: '1pe-1-13-21', label: '1 Pe 1:13–21' }],
  lexicalStrong: 'G25', lexicalLabel: 'Consultar ἀγαπάω no léxico', grammarNote: 'Compare o imperativo, os particípios e os aoristos na imagem da erva.',
  question: 'Qual é o sujeito de μένει em 1 Pedro 1:25?', options: ['τὸ ῥῆμα', 'κυρίου', 'τὸν αἰῶνα'], correct: 'τὸ ῥῆμα', feedback: 'τὸ ῥῆμα é nominativo singular e sujeito de μένει.', quizName: 'first-peter-love',
  practiceStrong: 'G3306', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de μένω na oficina', practiceCaution: 'O piloto em revisão contém recortes finitos e não gera os particípios da passagem.',
  previous: { path: '/academia/cartas/1pedro/santidade', label: 'Rever 1 Pedro 1:13–21' }, next: { path: '/academia/cartas/1pedro/pedras', label: 'Continuar para 1 Pedro 2:1–10' },
};
const stones: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 2,
  passage: FIRST_PETER_STONES, guidedQuestions: FIRST_PETER_STONES_GUIDED,
  draftId: '1pe-2-1-10', returnPath: '/academia/cartas/1pedro/pedras', draftInputId: 'first-peter-stones-draft', reference: '1 Pe 2:1–10', prior: [{ id: '1pe-1-22-25', label: '1 Pe 1:22–25' }],
  lexicalStrong: 'G3037', lexicalLabel: 'Consultar λίθος no léxico', grammarNote: 'Compare imperativos, particípios e citações; respeite o contexto histórico das imagens.',
  question: 'Como o corpus analisa οἰκοδομεῖσθε em 1 Pedro 2:5?', options: ['Presente passivo do indicativo, 2.ª plural', 'Futuro ativo, 1.ª singular', 'Infinitivo aoristo'], correct: 'Presente passivo do indicativo, 2.ª plural', feedback: 'O corpus lê V-PPI-2P; a mesma forma é também interpretada por alguns como imperativo.', quizName: 'first-peter-stones',
  practiceStrong: 'G3089', practiceGroup: 'API', practiceLabel: 'Comparar o aoristo passivo de λύω na oficina', practiceCaution: 'O piloto em revisão não gera o presente οἰκοδομεῖσθε nem os subjuntivos da passagem.',
  previous: { path: '/academia/cartas/1pedro/amor', label: 'Rever 1 Pedro 1:22–25' }, next: { path: '/academia/cartas/1pedro/liberdade', label: 'Continuar para 1 Pedro 2:11–17' },
};
const freedom: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 2,
  passage: FIRST_PETER_FREEDOM, guidedQuestions: FIRST_PETER_FREEDOM_GUIDED,
  draftId: '1pe-2-11-17', returnPath: '/academia/cartas/1pedro/liberdade', draftInputId: 'first-peter-freedom-draft', reference: '1 Pe 2:11–17', prior: [{ id: '1pe-2-1-10', label: '1 Pe 2:1–10' }],
  lexicalStrong: 'G1657', lexicalLabel: 'Consultar ἐλευθερία no léxico', grammarNote: 'Compare o infinitivo, os particípios e os imperativos no seu contexto histórico.',
  question: 'Qual dos verbos de 1 Pedro 2:17 é imperativo aoristo?', options: ['τιμήσατε', 'ἀγαπᾶτε', 'φοβεῖσθε'], correct: 'τιμήσατε', feedback: 'τιμήσατε é imperativo aoristo ativo; os outros dois são imperativos presentes.', quizName: 'first-peter-freedom',
  practiceStrong: 'G25', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente do indicativo de ἀγαπάω', practiceCaution: 'O piloto mostra indicativo em revisão, não o imperativo ἀγαπᾶτε desta frase.',
  previous: { path: '/academia/cartas/1pedro/pedras', label: 'Rever 1 Pedro 2:1–10' }, next: { path: '/academia/cartas/1pedro/sofrimento', label: 'Continuar para 1 Pedro 2:18–25' },
};
const suffering: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 2,
  passage: FIRST_PETER_SUFFERING, guidedQuestions: FIRST_PETER_SUFFERING_GUIDED,
  draftId: '1pe-2-18-25', returnPath: '/academia/cartas/1pedro/sofrimento', draftInputId: 'first-peter-suffering-draft', reference: '1 Pe 2:18–25', prior: [{ id: '1pe-2-11-17', label: '1 Pe 2:11–17' }],
  lexicalStrong: 'G3958', lexicalLabel: 'Consultar πάσχω no léxico', grammarNote: 'A passagem descreve escravidão e violência injusta; não legitima abuso nem impõe permanência em perigo.',
  question: 'Como o corpus analisa ἔπαθεν em 1 Pedro 2:21?', options: ['Aoristo ativo do indicativo, 3.ª singular', 'Imperativo presente, 2.ª plural', 'Infinitivo perfeito'], correct: 'Aoristo ativo do indicativo, 3.ª singular', feedback: 'ἔπαθεν é aoristo ativo, 3.ª singular, e Χριστός é sujeito.', quizName: 'first-peter-suffering',
  practiceStrong: 'G4160', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de ποιέω na oficina', practiceCaution: 'O piloto em revisão não gera os subjuntivos, particípios ou formas de outros lemas da passagem.',
  previous: { path: '/academia/cartas/1pedro/liberdade', label: 'Rever 1 Pedro 2:11–17' }, next: { path: '/academia/cartas/1pedro/familia', label: 'Continuar para 1 Pedro 3:1–7' },
};
const household: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 3,
  passage: FIRST_PETER_HOUSEHOLD, guidedQuestions: FIRST_PETER_HOUSEHOLD_GUIDED,
  draftId: '1pe-3-1-7', returnPath: '/academia/cartas/1pedro/familia', draftInputId: 'first-peter-household-draft', reference: '1 Pe 3:1–7', prior: [{ id: '1pe-2-18-25', label: '1 Pe 2:18–25' }],
  lexicalStrong: 'G5092', lexicalLabel: 'Consultar τιμή no léxico', grammarNote: 'Analise as formas e leia as questões interpretativas e de contexto antes de traduzir.',
  question: "Como o corpus analisa ἔστω em 1 Pedro 3:3?", options: ["Imperativo presente ativo, 3.ª singular", "Aoristo ativo, 2.ª plural", "Infinitivo perfeito"], correct: "Imperativo presente ativo, 3.ª singular", feedback: "ἔστω é imperativo presente ativo, 3.ª singular.", quizName: 'first-peter-household',
  practiceStrong: 'G3089', practiceGroup: 'API', practiceLabel: 'Comparar o aoristo passivo de λύω na oficina', practiceCaution: 'O piloto apresenta recortes de indicativo em revisão; não gera automaticamente formas de outros lemas ou modos.',
  previous: { path: '/academia/cartas/1pedro/sofrimento', label: 'Rever 1 Pedro 2:18–25' }, next: { path: '/academia/cartas/1pedro/paz', label: 'Continuar para 1 Pedro 3:8–17' },
};
const peace: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 3,
  passage: FIRST_PETER_PEACE, guidedQuestions: FIRST_PETER_PEACE_GUIDED,
  draftId: '1pe-3-8-17', returnPath: '/academia/cartas/1pedro/paz', draftInputId: 'first-peter-peace-draft', reference: '1 Pe 3:8–17', prior: [{ id: '1pe-3-1-7', label: '1 Pe 3:1–7' }],
  lexicalStrong: 'G1515', lexicalLabel: 'Consultar εἰρήνη no léxico', grammarNote: 'Analise as formas e leia as questões interpretativas e de contexto antes de traduzir.',
  question: "Que modo tem πάσχοιτε em 1 Pedro 3:14?", options: ["Optativo presente ativo, 2.ª plural", "Imperativo aoristo, 3.ª singular", "Infinitivo"], correct: "Optativo presente ativo, 2.ª plural", feedback: "πάσχοιτε é optativo presente ativo, 2.ª plural segundo o corpus.", quizName: 'first-peter-peace',
  practiceStrong: 'G3089', practiceGroup: 'API', practiceLabel: 'Comparar o aoristo passivo de λύω na oficina', practiceCaution: 'O piloto apresenta recortes de indicativo em revisão; não gera automaticamente formas de outros lemas ou modos.',
  previous: { path: '/academia/cartas/1pedro/familia', label: 'Rever 1 Pedro 3:1–7' }, next: { path: '/academia/cartas/1pedro/batismo', label: 'Continuar para 1 Pedro 3:18–22' },
};
const baptism: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 3,
  passage: FIRST_PETER_BAPTISM, guidedQuestions: FIRST_PETER_BAPTISM_GUIDED,
  draftId: '1pe-3-18-22', returnPath: '/academia/cartas/1pedro/batismo', draftInputId: 'first-peter-baptism-draft', reference: '1 Pe 3:18–22', prior: [{ id: '1pe-3-8-17', label: '1 Pe 3:8–17' }],
  lexicalStrong: 'G908', lexicalLabel: 'Consultar βάπτισμα no léxico', grammarNote: 'Analise as formas e leia as questões interpretativas e de contexto antes de traduzir.',
  question: "Qual é o sujeito de σῴζει em 1 Pedro 3:21?", options: ["βάπτισμα", "ὑμᾶς", "νῦν"], correct: "βάπτισμα", feedback: "βάπτισμα é nominativo neutro singular; ἐπερώτημα admite mais de uma interpretação.", quizName: 'first-peter-baptism',
  practiceStrong: 'G3089', practiceGroup: 'API', practiceLabel: 'Comparar o aoristo passivo de λύω na oficina', practiceCaution: 'O piloto apresenta recortes de indicativo em revisão; não gera automaticamente formas de outros lemas ou modos.',
  previous: { path: '/academia/cartas/1pedro/paz', label: 'Rever 1 Pedro 3:8–17' }, next: { path: '/academia/cartas/1pedro/servico', label: 'Continuar para 1 Pedro 4:1–11' },
};
const gifts: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 4,
  passage: FIRST_PETER_GIFTS, guidedQuestions: FIRST_PETER_GIFTS_GUIDED,
  draftId: '1pe-4-1-11', returnPath: '/academia/cartas/1pedro/servico', draftInputId: 'first-peter-gifts-draft', reference: '1 Pe 4:1–11', prior: [{ id: '1pe-3-18-22', label: '1 Pe 3:18–22' }],
  lexicalStrong: 'G5486', lexicalLabel: 'Consultar χάρισμα no léxico', grammarNote: 'Analise as formas e leia as questões interpretativas e de contexto antes de traduzir.',
  question: "Qual é o sujeito de καλύπτει em 1 Pedro 4:8?", options: ["ἀγάπη", "πλῆθος", "ἁμαρτιῶν"], correct: "ἀγάπη", feedback: "ἀγάπη é o sujeito; amor não obriga ninguém a ocultar abuso.", quizName: 'first-peter-gifts',
  practiceStrong: 'G3089', practiceGroup: 'API', practiceLabel: 'Comparar o aoristo passivo de λύω na oficina', practiceCaution: 'O piloto apresenta recortes de indicativo em revisão; não gera automaticamente formas de outros lemas ou modos.',
  previous: { path: '/academia/cartas/1pedro/batismo', label: 'Rever 1 Pedro 3:18–22' }, next: { path: '/academia/cartas/1pedro/provas', label: 'Continuar para 1 Pedro 4:12–19' },
};
const trial: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 4,
  passage: FIRST_PETER_TRIAL, guidedQuestions: FIRST_PETER_TRIAL_GUIDED,
  draftId: '1pe-4-12-19', returnPath: '/academia/cartas/1pedro/provas', draftInputId: 'first-peter-trial-draft', reference: '1 Pe 4:12–19', prior: [{ id: '1pe-4-1-11', label: '1 Pe 4:1–11' }],
  lexicalStrong: 'G3958', lexicalLabel: 'Consultar πάσχω no léxico', grammarNote: 'Analise as formas e leia as questões interpretativas e de contexto antes de traduzir.',
  question: "Como o corpus analisa παρατιθέσθωσαν em 1 Pedro 4:19?", options: ["Imperativo presente médio, 3.ª plural", "Futuro ativo, 2.ª singular", "Infinitivo aoristo"], correct: "Imperativo presente médio, 3.ª plural", feedback: "παρατιθέσθωσαν é imperativo presente médio, 3.ª plural.", quizName: 'first-peter-trial',
  practiceStrong: 'G3089', practiceGroup: 'API', practiceLabel: 'Comparar o aoristo passivo de λύω na oficina', practiceCaution: 'O piloto apresenta recortes de indicativo em revisão; não gera automaticamente formas de outros lemas ou modos.',
  previous: { path: '/academia/cartas/1pedro/servico', label: 'Rever 1 Pedro 4:1–11' }, next: { path: '/academia/cartas/1pedro/pastoreio', label: 'Continuar para 1 Pedro 5:1–7' },
};
const shepherds: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 5,
  passage: FIRST_PETER_SHEPHERDS, guidedQuestions: FIRST_PETER_SHEPHERDS_GUIDED,
  draftId: '1pe-5-1-7', returnPath: '/academia/cartas/1pedro/pastoreio', draftInputId: 'first-peter-shepherds-draft', reference: '1 Pe 5:1–7', prior: [{ id: '1pe-4-12-19', label: '1 Pe 4:12–19' }],
  lexicalStrong: 'G4165', lexicalLabel: 'Consultar ποιμαίνω no léxico', grammarNote: 'Compare imperativos e particípios; a imagem de pastoreio não legitima dominação ou abuso de autoridade.',
  question: 'Como o corpus analisa ποιμάνατε em 1 Pedro 5:2?', options: ['Imperativo aoristo ativo, 2.ª plural', 'Futuro passivo, 3.ª singular', 'Infinitivo presente'], correct: 'Imperativo aoristo ativo, 2.ª plural', feedback: 'ποιμάνατε é imperativo aoristo ativo plural.', quizName: 'first-peter-shepherds',
  practiceStrong: 'G3089', practiceGroup: 'API', practiceLabel: 'Comparar o aoristo passivo de λύω na oficina', practiceCaution: 'O piloto cobre recortes de indicativo, não os imperativos desta passagem.',
  previous: { path: '/academia/cartas/1pedro/provas', label: 'Rever 1 Pedro 4:12–19' }, next: { path: '/academia/cartas/1pedro/final', label: 'Continuar para 1 Pedro 5:8–14' },
};
const ending: SectionConfig = {
  mapPath: '/academia/cartas/1pedro', mapLabel: '1 Pedro', bookShort: '1 Pe', chapter: 5,
  passage: FIRST_PETER_ENDING, guidedQuestions: FIRST_PETER_ENDING_GUIDED,
  draftId: '1pe-5-8-14', returnPath: '/academia/cartas/1pedro/final', draftInputId: 'first-peter-ending-draft', reference: '1 Pe 5:8–14', prior: [{ id: '1pe-5-1-7', label: '1 Pe 5:1–7' }],
  lexicalStrong: 'G1515', lexicalLabel: 'Consultar εἰρήνη no léxico', grammarNote: 'Distinga imperativos, particípios e futuros, e considere as questões históricas em aberto.',
  question: 'Como o corpus analisa ἔγραψα em 1 Pedro 5:12?', options: ['Aoristo ativo do indicativo, 1.ª singular', 'Futuro médio, 3.ª plural', 'Particípio presente'], correct: 'Aoristo ativo do indicativo, 1.ª singular', feedback: 'ἔγραψα é aoristo ativo, 1.ª singular.', quizName: 'first-peter-ending',
  practiceStrong: 'G4160', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de ποιέω na oficina', practiceCaution: 'O piloto não gera as formas de outros lemas ou modos.',
  previous: { path: '/academia/cartas/1pedro/pastoreio', label: 'Rever 1 Pedro 5:1–7' }, wholeFirstPeterReview: true,
};
export default function FirstPeterSectionPage() {
  const { trecho } = useParams<{ trecho: string }>();
  if (trecho === 'inicio') return <LetterSection key="inicio" config={config} />;
  if (trecho === 'fe') return <LetterSection key="fe" config={faith} />;
  if (trecho === 'santidade') return <LetterSection key="santidade" config={holiness} />;
  if (trecho === 'amor') return <LetterSection key="amor" config={love} />;
  if (trecho === 'pedras') return <LetterSection key="pedras" config={stones} />;
  if (trecho === 'liberdade') return <LetterSection key="liberdade" config={freedom} />;
  if (trecho === 'sofrimento') return <LetterSection key="sofrimento" config={suffering} />;
  if (trecho === 'familia') return <LetterSection key="familia" config={household} />;
  if (trecho === 'paz') return <LetterSection key="paz" config={peace} />;
  if (trecho === 'batismo') return <LetterSection key="batismo" config={baptism} />;
  if (trecho === 'servico') return <LetterSection key="servico" config={gifts} />;
  if (trecho === 'provas') return <LetterSection key="provas" config={trial} />;
  if (trecho === 'pastoreio') return <LetterSection key="pastoreio" config={shepherds} />;
  if (trecho === 'final') return <LetterSection key="final" config={ending} />;
  return <Navigate to="/academia/cartas/1pedro" replace />;
}
