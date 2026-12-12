import { Navigate, useParams } from 'react-router';
import LetterSection, { type SectionConfig } from '../components/letters/LetterSection';
import { ONE_JOHN_PROLOGUE, ONE_JOHN_LIGHT, ONE_JOHN_CONFESSION, ONE_JOHN_ADVOCATE, ONE_JOHN_COMMANDMENT, ONE_JOHN_WORLD, ONE_JOHN_TRUTH, ONE_JOHN_ABIDE, ONE_JOHN_CHILDREN, ONE_JOHN_RIGHTEOUSNESS, ONE_JOHN_LOVE, ONE_JOHN_ASSURANCE, ONE_JOHN_SPIRITS, ONE_JOHN_GOD_LOVE, ONE_JOHN_LOVE_CONFIDENCE, ONE_JOHN_FAITH, ONE_JOHN_WITNESS, ONE_JOHN_CLOSING } from '../data/letters/oneJohn';

const mapPath = '/academia/cartas/1joao';
const common = { mapPath, mapLabel: '1 João', bookShort: '1 Jo' } as const;
const previousJohnDrafts = [
  { id: '1jo-1-1-4', label: '1 Jo 1:1–4' }, { id: '1jo-1-5-7', label: '1 Jo 1:5–7' },
  { id: '1jo-1-8-10', label: '1 Jo 1:8–10' }, { id: '1jo-2-1-6', label: '1 Jo 2:1–6' },
  { id: '1jo-2-7-11', label: '1 Jo 2:7–11' },
] as const;
const throughChapter2 = [...previousJohnDrafts, { id: '1jo-2-12-17', label: '1 Jo 2:12–17' }, { id: '1jo-2-18-23', label: '1 Jo 2:18–23' }, { id: '1jo-2-24-29', label: '1 Jo 2:24–29' }] as const;
const throughChapter3 = [...throughChapter2, { id: '1jo-3-1-3', label: '1 Jo 3:1–3' }, { id: '1jo-3-4-10', label: '1 Jo 3:4–10' }, { id: '1jo-3-11-18', label: '1 Jo 3:11–18' }, { id: '1jo-3-19-24', label: '1 Jo 3:19–24' }] as const;
const throughChapter4 = [...throughChapter3, { id: '1jo-4-1-6', label: '1 Jo 4:1–6' }, { id: '1jo-4-7-12', label: '1 Jo 4:7–12' }, { id: '1jo-4-13-21', label: '1 Jo 4:13–21' }] as const;
const configs: Record<string, SectionConfig> = {
  inicio: {
    ...common, passage: ONE_JOHN_PROLOGUE, draftId: '1jo-1-1-4', returnPath: `${mapPath}/inicio`, draftInputId: 'onejohn-start-draft', reference: '1 Jo 1:1–4', prior: [],
    lexicalStrong: 'G2192', lexicalLabel: 'Consultar ἔχω no léxico', grammarNote: 'O perfeito e o subjuntivo são apresentados em contexto, não como paradigmas completos. O conjugador piloto cobre apenas recortes de indicativo selecionados.',
    question: 'Como o corpus analisa ἔχητε em 1 João 1:3?', options: ['Presente ativo do subjuntivo, 2.ª plural', 'Imperfeito ativo do indicativo, 3.ª singular', 'Substantivo no dativo'], correct: 'Presente ativo do subjuntivo, 2.ª plural', feedback: 'ἔχητε é presente ativo do subjuntivo, 2.ª plural, na oração com ἵνα.', quizName: 'onejohn-start',
    practiceStrong: 'G2192', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ἔχω na oficina', practiceCaution: 'O recorte é do indicativo em revisão, não do subjuntivo da passagem.',
    previous: { path: mapPath, label: 'Voltar ao mapa de 1 João' }, next: { path: `${mapPath}/luz`, label: 'Continuar para 1 João 1:5–7' },
  },
  luz: {
    ...common, passage: ONE_JOHN_LIGHT, draftId: '1jo-1-5-7', returnPath: `${mapPath}/luz`, draftInputId: 'onejohn-light-draft', reference: '1 Jo 1:5–7', prior: [{ id: '1jo-1-1-4', label: '1 Jo 1:1–4' }],
    lexicalStrong: 'G2192', lexicalLabel: 'Consultar ἔχω no léxico', grammarNote: 'Nas condições com ἐάν observamos subjuntivos; as orações principais analisadas usam indicativo. A grafia isolada nem sempre identifica o modo.',
    question: 'Como o corpus analisa περιπατῶμεν em 1 João 1:7?', options: ['Presente ativo do subjuntivo, 1.ª plural', 'Aoristo passivo do indicativo, 3.ª singular', 'Substantivo no dativo'], correct: 'Presente ativo do subjuntivo, 1.ª plural', feedback: 'περιπατῶμεν é presente ativo do subjuntivo, 1.ª plural, na condição com ἐάν.', quizName: 'onejohn-light',
    practiceStrong: 'G2192', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ἔχω na oficina', practiceCaution: 'O recorte do indicativo está em revisão e não cobre os subjuntivos desta passagem.',
    previous: { path: `${mapPath}/inicio`, label: 'Rever 1 João 1:1–4' }, next: { path: `${mapPath}/confissao`, label: 'Continuar para 1 João 1:8–10' },
  },
  confissao: {
    ...common, passage: ONE_JOHN_CONFESSION, draftId: '1jo-1-8-10', returnPath: `${mapPath}/confissao`, draftInputId: 'onejohn-confession-draft', reference: '1 Jo 1:8–10', prior: [{ id: '1jo-1-1-4', label: '1 Jo 1:1–4' }, { id: '1jo-1-5-7', label: '1 Jo 1:5–7' }],
    lexicalStrong: 'G4160', lexicalLabel: 'Consultar ποιέω no léxico', grammarNote: 'Condições e subjuntivos são introduzidos no contexto; não se afirma domínio do sistema. Formas semelhantes podem ter análises diferentes.',
    question: 'Como o corpus analisa ὁμολογῶμεν em 1 João 1:9?', options: ['Presente ativo do subjuntivo, 1.ª plural', 'Perfeito passivo do indicativo, 3.ª singular', 'Substantivo no dativo'], correct: 'Presente ativo do subjuntivo, 1.ª plural', feedback: 'ὁμολογῶμεν é presente ativo do subjuntivo, 1.ª plural, com ἐάν.', quizName: 'onejohn-confession',
    practiceStrong: 'G4160', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ποιέω na oficina', practiceCaution: 'O recorte do indicativo está em revisão e não é o subjuntivo desta passagem.',
    previous: { path: `${mapPath}/luz`, label: 'Rever 1 João 1:5–7' }, next: { path: `${mapPath}/revisao1`, label: 'Fazer pausa: rever 1 João 1' },
    practiceLink: { path: `${mapPath}/revisao1`, label: 'Jogar desafio de revisão do capítulo 1' },
  },
  conhecer: {
    ...common, chapter: 2, passage: ONE_JOHN_ADVOCATE, draftId: '1jo-2-1-6', returnPath: `${mapPath}/conhecer`, draftInputId: 'onejohn-2-start-draft', reference: '1 Jo 2:1–6', prior: [{ id: '1jo-1-1-4', label: '1 Jo 1:1–4' }, { id: '1jo-1-5-7', label: '1 Jo 1:5–7' }, { id: '1jo-1-8-10', label: '1 Jo 1:8–10' }],
    lexicalStrong: 'G2192', lexicalLabel: 'Consultar ἔχω no léxico', grammarNote: 'As formas de perfeito, subjuntivo e infinitivo são exemplos introdutórios em contexto, não paradigmas completos.',
    question: 'Como o corpus analisa τηρῶμεν em 1 João 2:3?', options: ['Presente ativo do subjuntivo, 1.ª plural', 'Perfeito passivo do indicativo, 3.ª singular', 'Substantivo no dativo'], correct: 'Presente ativo do subjuntivo, 1.ª plural', feedback: 'τηρῶμεν é presente ativo do subjuntivo, 1.ª plural, com ἐάν.', quizName: 'onejohn-2-start',
    practiceStrong: 'G2192', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ἔχω na oficina', practiceCaution: 'O recorte é de indicativo em revisão; não gera o subjuntivo do trecho.',
    previous: { path: `${mapPath}/revisao1`, label: 'Rever o capítulo 1' }, next: { path: `${mapPath}/mandamento`, label: 'Continuar para 1 João 2:7–11' },
  },
  mandamento: {
    ...common, chapter: 2, passage: ONE_JOHN_COMMANDMENT, draftId: '1jo-2-7-11', returnPath: `${mapPath}/mandamento`, draftInputId: 'onejohn-2-commandment-draft', reference: '1 Jo 2:7–11', prior: [{ id: '1jo-1-1-4', label: '1 Jo 1:1–4' }, { id: '1jo-1-5-7', label: '1 Jo 1:5–7' }, { id: '1jo-1-8-10', label: '1 Jo 1:8–10' }, { id: '1jo-2-1-6', label: '1 Jo 2:1–6' }],
    lexicalStrong: 'G25', lexicalLabel: 'Consultar ἀγαπάω no léxico', grammarNote: 'O artigo e o particípio ajudam a identificar a pessoa descrita; não se apresenta aqui todo o sistema de particípios.',
    question: 'Como o corpus analisa ἀγαπῶν em 1 João 2:10?', options: ['Particípio presente ativo, nominativo masculino singular', 'Aoristo passivo do indicativo, 1.ª plural', 'Substantivo no dativo'], correct: 'Particípio presente ativo, nominativo masculino singular', feedback: 'ἀγαπῶν é particípio presente ativo, nominativo masculino singular; com o artigo, «quem ama».', quizName: 'onejohn-2-commandment',
    practiceStrong: 'G25', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ἀγαπάω na oficina', practiceCaution: 'O recorte é de indicativo em revisão; não fornece o particípio desta passagem.',
    previous: { path: `${mapPath}/conhecer`, label: 'Rever 1 João 2:1–6' }, next: { path: `${mapPath}/revisao2`, label: 'Fazer pausa: rever 1 João 2:1–11' },
    practiceLink: { path: `${mapPath}/revisao2`, label: 'Jogar desafio de revisão de 1 João 2:1–11' },
  },
  mundo: {
    ...common, chapter: 2, passage: ONE_JOHN_WORLD, draftId: '1jo-2-12-17', returnPath: `${mapPath}/mundo`, draftInputId: 'onejohn-2-world-draft', reference: '1 Jo 2:12–17', prior: previousJohnDrafts,
    lexicalStrong: 'G25', lexicalLabel: 'Consultar ἀγαπάω no léxico', grammarNote: 'Perfeito, imperativo, subjuntivo e particípio são apresentados em contexto; estes exemplos não esgotam os seus paradigmas.',
    question: 'Como o corpus analisa ἀγαπᾶτε em 1 João 2:15?', options: ['Presente ativo do imperativo, 2.ª plural', 'Aoristo passivo, 1.ª singular', 'Infinitivo presente'], correct: 'Presente ativo do imperativo, 2.ª plural', feedback: 'ἀγαπᾶτε é presente ativo do imperativo, 2.ª plural, nesta ocorrência com μή.', quizName: 'onejohn-2-world',
    practiceStrong: 'G25', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ἀγαπάω na oficina', practiceCaution: 'O recorte é de indicativo em revisão; não fornece o imperativo desta passagem.',
    previous: { path: `${mapPath}/revisao2`, label: 'Rever 1 João 2:1–11' }, next: { path: `${mapPath}/testemunho`, label: 'Continuar para 1 João 2:18–23' },
  },
  testemunho: {
    ...common, chapter: 2, passage: ONE_JOHN_TRUTH, draftId: '1jo-2-18-23', returnPath: `${mapPath}/testemunho`, draftInputId: 'onejohn-2-truth-draft', reference: '1 Jo 2:18–23', prior: [...previousJohnDrafts, { id: '1jo-2-12-17', label: '1 Jo 2:12–17' }],
    lexicalStrong: 'G3306', lexicalLabel: 'Consultar μένω no léxico', grammarNote: 'O mais-que-perfeito e os particípios são observados em contexto; não se apresenta o sistema completo nem se decide toda a interpretação histórica.',
    question: 'Como o corpus analisa μεμενήκεισαν em 1 João 2:19?', options: ['Mais-que-perfeito ativo do indicativo, 3.ª plural', 'Presente ativo do imperativo, 2.ª singular', 'Substantivo no dativo'], correct: 'Mais-que-perfeito ativo do indicativo, 3.ª plural', feedback: 'μεμενήκεισαν é mais-que-perfeito ativo do indicativo, 3.ª plural, na condição com ἄν.', quizName: 'onejohn-2-truth',
    practiceStrong: 'G3306', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de μένω na oficina', practiceCaution: 'O recorte é de presente do indicativo em revisão; não gera o mais-que-perfeito desta passagem.',
    previous: { path: `${mapPath}/mundo`, label: 'Rever 1 João 2:12–17' }, next: { path: `${mapPath}/permanecer`, label: 'Continuar para 1 João 2:24–29' },
  },
  permanecer: {
    ...common, chapter: 2, passage: ONE_JOHN_ABIDE, draftId: '1jo-2-24-29', returnPath: `${mapPath}/permanecer`, draftInputId: 'onejohn-2-abide-draft', reference: '1 Jo 2:24–29', prior: [...previousJohnDrafts, { id: '1jo-2-12-17', label: '1 Jo 2:12–17' }, { id: '1jo-2-18-23', label: '1 Jo 2:18–23' }],
    lexicalStrong: 'G3306', lexicalLabel: 'Consultar μένω no léxico', grammarNote: 'O contexto distingue, na análise do corpus, duas ocorrências de μένετε com a mesma grafia e modos diferentes. Outras análises podem ser discutidas.',
    question: 'Como o corpus analisa μενεῖτε em 1 João 2:24?', options: ['Futuro ativo do indicativo, 2.ª plural', 'Mais-que-perfeito passivo, 3.ª singular', 'Substantivo no nominativo'], correct: 'Futuro ativo do indicativo, 2.ª plural', feedback: 'μενεῖτε é futuro ativo do indicativo, 2.ª plural, segundo o corpus.', quizName: 'onejohn-2-abide',
    practiceStrong: 'G3306', practiceGroup: 'FAI', practiceLabel: 'Comparar o futuro de μένω na oficina', practiceCaution: 'As formas da oficina estão em revisão; não incluem todas as formas da passagem.',
    previous: { path: `${mapPath}/testemunho`, label: 'Rever 1 João 2:18–23' }, next: { path: `${mapPath}/revisao3`, label: 'Fazer pausa: rever 1 João 2:12–29' },
    practiceLink: { path: `${mapPath}/revisao3`, label: 'Jogar desafio de revisão de 1 João 2:12–29' },
  },
  filhos: {
    ...common, chapter: 3, passage: ONE_JOHN_CHILDREN, draftId: '1jo-3-1-3', returnPath: `${mapPath}/filhos`, draftInputId: 'onejohn-3-children-draft', reference: '1 Jo 3:1–3', prior: throughChapter2,
    lexicalStrong: 'G1510', lexicalLabel: 'Consultar εἰμί no léxico', grammarNote: 'O perfeito, o subjuntivo e os particípios aparecem como exemplos em contexto, não como paradigmas completos.',
    question: 'Como o corpus analisa ἐσόμεθα em 1 João 3:2?', options: ['Futuro médio do indicativo, 1.ª plural', 'Presente passivo do imperativo, 2.ª singular', 'Substantivo no dativo'], correct: 'Futuro médio do indicativo, 1.ª plural', feedback: 'ἐσόμεθα é futuro médio do indicativo, 1.ª plural de εἰμί; a forma média não impõe passivo.', quizName: 'onejohn-3-children',
    practiceStrong: 'G1510', practiceGroup: 'FMI', practiceLabel: 'Comparar o futuro de εἰμί na oficina', practiceCaution: 'O recorte do indicativo está em revisão; o contexto continua necessário.',
    previous: { path: `${mapPath}/revisao3`, label: 'Rever 1 João 2:12–29' }, next: { path: `${mapPath}/justica`, label: 'Continuar para 1 João 3:4–10' },
  },
  justica: {
    ...common, chapter: 3, passage: ONE_JOHN_RIGHTEOUSNESS, draftId: '1jo-3-4-10', returnPath: `${mapPath}/justica`, draftInputId: 'onejohn-3-justice-draft', reference: '1 Jo 3:4–10', prior: [...throughChapter2, { id: '1jo-3-1-3', label: '1 Jo 3:1–3' }],
    lexicalStrong: 'G4160', lexicalLabel: 'Consultar ποιέω no léxico', grammarNote: 'Os particípios e os modos são observações iniciais; o presente isolado não resolve o debate interpretativo sobre 3:6–10.',
    question: 'Como o corpus analisa γεγεννημένος em 1 João 3:9?', options: ['Particípio perfeito passivo, nominativo masculino singular', 'Futuro ativo do indicativo, 2.ª plural', 'Substantivo no dativo'], correct: 'Particípio perfeito passivo, nominativo masculino singular', feedback: 'γεγεννημένος é particípio perfeito passivo, nominativo masculino singular, segundo o corpus.', quizName: 'onejohn-3-justice',
    practiceStrong: 'G4160', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ποιέω na oficina', practiceCaution: 'O recorte do indicativo está em revisão; não fornece o particípio desta passagem.',
    previous: { path: `${mapPath}/filhos`, label: 'Rever 1 João 3:1–3' }, next: { path: `${mapPath}/amor`, label: 'Continuar para 1 João 3:11–18' },
  },
  amor: {
    ...common, chapter: 3, passage: ONE_JOHN_LOVE, draftId: '1jo-3-11-18', returnPath: `${mapPath}/amor`, draftInputId: 'onejohn-3-love-draft', reference: '1 Jo 3:11–18', prior: [...throughChapter2, { id: '1jo-3-1-3', label: '1 Jo 3:1–3' }, { id: '1jo-3-4-10', label: '1 Jo 3:4–10' }],
    lexicalStrong: 'G25', lexicalLabel: 'Consultar ἀγαπάω no léxico', grammarNote: 'A mesma grafia ἀγαπῶμεν é analisada como indicativo em 3:14 e subjuntivo em 3:11 e 18; a construção importa.',
    question: 'Como o corpus analisa ἀγαπῶμεν em 1 João 3:14?', options: ['Presente ativo do indicativo, 1.ª plural', 'Aoristo passivo do imperativo, 2.ª singular', 'Substantivo no acusativo'], correct: 'Presente ativo do indicativo, 1.ª plural', feedback: 'ἀγαπῶμεν é presente ativo do indicativo em 3:14; nos vv. 11 e 18 o corpus analisa a mesma grafia como subjuntivo.', quizName: 'onejohn-3-love',
    practiceStrong: 'G25', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ἀγαπάω na oficina', practiceCaution: 'O recorte do indicativo está em revisão e não oferece o subjuntivo.',
    previous: { path: `${mapPath}/justica`, label: 'Rever 1 João 3:4–10' }, next: { path: `${mapPath}/confianca`, label: 'Continuar para 1 João 3:19–24' },
  },
  confianca: {
    ...common, chapter: 3, passage: ONE_JOHN_ASSURANCE, draftId: '1jo-3-19-24', returnPath: `${mapPath}/confianca`, draftInputId: 'onejohn-3-assurance-draft', reference: '1 Jo 3:19–24', prior: [...throughChapter2, { id: '1jo-3-1-3', label: '1 Jo 3:1–3' }, { id: '1jo-3-4-10', label: '1 Jo 3:4–10' }, { id: '1jo-3-11-18', label: '1 Jo 3:11–18' }],
    lexicalStrong: 'G4100', lexicalLabel: 'Consultar πιστεύω no léxico', grammarNote: 'Os subjuntivos e particípios são observados em contexto; as relações sintáticas dos vv. 19–20 admitem discussão.',
    question: 'Como o corpus analisa πιστεύσωμεν em 1 João 3:23?', options: ['Aoristo ativo do subjuntivo, 1.ª plural', 'Presente passivo do indicativo, 3.ª plural', 'Substantivo no genitivo'], correct: 'Aoristo ativo do subjuntivo, 1.ª plural', feedback: 'πιστεύσωμεν é aoristo ativo do subjuntivo, 1.ª plural, coordenado com ἀγαπῶμεν.', quizName: 'onejohn-3-assurance',
    practiceStrong: 'G4100', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de πιστεύω na oficina', practiceCaution: 'O recorte é do indicativo em revisão; não fornece o subjuntivo desta passagem.',
    previous: { path: `${mapPath}/amor`, label: 'Rever 1 João 3:11–18' }, next: { path: `${mapPath}/revisao4`, label: 'Fazer pausa: rever 1 João 3' },
    practiceLink: { path: `${mapPath}/revisao4`, label: 'Jogar desafio de revisão de 1 João 3' },
  },
  espiritos: {
    ...common, chapter: 4, passage: ONE_JOHN_SPIRITS, draftId: '1jo-4-1-6', returnPath: `${mapPath}/espiritos`, draftInputId: 'onejohn-4-spirits-draft', reference: '1 Jo 4:1–6', prior: throughChapter3,
    lexicalStrong: 'G2064', lexicalLabel: 'Consultar ἔρχομαι no léxico', grammarNote: 'Os imperativos e o particípio perfeito são exemplos contextuais, não paradigmas completos. γινώσκετε é indicativo segundo o corpus; outras análises são discutidas.',
    question: 'Como o corpus analisa ἐληλυθότα em 1 João 4:2?', options: ['Particípio perfeito ativo, acusativo masculino singular', 'Futuro passivo do indicativo, 1.ª plural', 'Substantivo no dativo'], correct: 'Particípio perfeito ativo, acusativo masculino singular', feedback: 'ἐληλυθότα é particípio perfeito ativo, acusativo masculino singular, ligado a Ἰησοῦν Χριστόν.', quizName: 'onejohn-4-spirits',
    practiceStrong: 'G2064', practiceGroup: 'PMI', practiceLabel: 'Comparar o presente de ἔρχομαι na oficina', practiceCaution: 'Este recorte de indicativo em revisão não fornece o particípio perfeito.',
    previous: { path: `${mapPath}/revisao4`, label: 'Rever 1 João 3' }, next: { path: `${mapPath}/deus-amor`, label: 'Continuar para 1 João 4:7–12' },
  },
  'deus-amor': {
    ...common, chapter: 4, passage: ONE_JOHN_GOD_LOVE, draftId: '1jo-4-7-12', returnPath: `${mapPath}/deus-amor`, draftInputId: 'onejohn-4-god-love-draft', reference: '1 Jo 4:7–12', prior: [...throughChapter3, { id: '1jo-4-1-6', label: '1 Jo 4:1–6' }],
    lexicalStrong: 'G25', lexicalLabel: 'Consultar ἀγαπάω no léxico', grammarNote: 'O contraste entre aoristo e perfeito exige considerar pessoa, número e contexto; não basta converter mecanicamente a forma para português.',
    question: 'Como o corpus analisa ἠγάπησεν em 1 João 4:10?', options: ['Aoristo ativo do indicativo, 3.ª singular', 'Perfeito ativo do indicativo, 1.ª plural', 'Infinitivo presente'], correct: 'Aoristo ativo do indicativo, 3.ª singular', feedback: 'ἠγάπησεν é aoristo ativo, 3.ª singular; ἠγαπήκαμεν é perfeito, 1.ª plural.', quizName: 'onejohn-4-god-love',
    practiceStrong: 'G25', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de ἀγαπάω na oficina', practiceCaution: 'O recorte gerado está em revisão e não cobre todas as formas da passagem.',
    previous: { path: `${mapPath}/espiritos`, label: 'Rever 1 João 4:1–6' }, next: { path: `${mapPath}/permanecer-amor`, label: 'Continuar para 1 João 4:13–21' },
  },
  'permanecer-amor': {
    ...common, chapter: 4, passage: ONE_JOHN_LOVE_CONFIDENCE, draftId: '1jo-4-13-21', returnPath: `${mapPath}/permanecer-amor`, draftInputId: 'onejohn-4-abide-love-draft', reference: '1 Jo 4:13–21', prior: [...throughChapter3, { id: '1jo-4-1-6', label: '1 Jo 4:1–6' }, { id: '1jo-4-7-12', label: '1 Jo 4:7–12' }],
    lexicalStrong: 'G3306', lexicalLabel: 'Consultar μένω no léxico', grammarNote: 'O corpus analisa ἀγαπῶμεν como indicativo em 4:19 e subjuntivo em 4:7; a interpretação do modo no v. 19 pode ser discutida.',
    question: 'Como o corpus analisa φοβούμενος em 1 João 4:18?', options: ['Particípio presente médio, nominativo masculino singular', 'Aoristo ativo do indicativo, 2.ª plural', 'Infinitivo perfeito'], correct: 'Particípio presente médio, nominativo masculino singular', feedback: 'φοβούμενος é particípio presente médio; a forma não exige tradução passiva.', quizName: 'onejohn-4-abide-love',
    practiceStrong: 'G3306', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de μένω na oficina', practiceCaution: 'O recorte do indicativo está em revisão e não inclui todos os particípios.',
    previous: { path: `${mapPath}/deus-amor`, label: 'Rever 1 João 4:7–12' }, next: { path: `${mapPath}/revisao5`, label: 'Fazer pausa: rever 1 João 4' },
    practiceLink: { path: `${mapPath}/revisao5`, label: 'Jogar desafio de revisão de 1 João 4' },
  },
  fe: {
    ...common, chapter: 5, passage: ONE_JOHN_FAITH, draftId: '1jo-5-1-5', returnPath: `${mapPath}/fe`, draftInputId: 'onejohn-5-faith-draft', reference: '1 Jo 5:1–5', prior: throughChapter4,
    lexicalStrong: 'G25', lexicalLabel: 'Consultar ἀγαπάω no léxico', grammarNote: 'No v. 2 o corpus distingue indicativo e subjuntivo em duas ocorrências da mesma grafia ἀγαπῶμεν; observe a construção.',
    question: 'Como o corpus analisa a segunda ocorrência de ἀγαπῶμεν em 1 João 5:2?', options: ['Presente ativo do subjuntivo, 1.ª plural', 'Aoristo passivo do indicativo, 3.ª singular', 'Substantivo no dativo'], correct: 'Presente ativo do subjuntivo, 1.ª plural', feedback: 'A segunda ocorrência vem depois de ὅταν e é subjuntivo; a primeira é indicativo na análise do corpus.', quizName: 'onejohn-5-faith',
    practiceStrong: 'G25', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ἀγαπάω na oficina', practiceCaution: 'O recorte em revisão é do indicativo, não do subjuntivo.',
    previous: { path: `${mapPath}/revisao5`, label: 'Rever 1 João 4' }, next: { path: `${mapPath}/vida`, label: 'Continuar para 1 João 5:6–12' },
  },
  vida: {
    ...common, chapter: 5, passage: ONE_JOHN_WITNESS, draftId: '1jo-5-6-12', returnPath: `${mapPath}/vida`, draftInputId: 'onejohn-5-witness-draft', reference: '1 Jo 5:6–12', prior: [...throughChapter4, { id: '1jo-5-1-5', label: '1 Jo 5:1–5' }],
    lexicalStrong: 'G2192', lexicalLabel: 'Consultar ἔχω no léxico', grammarNote: 'Particípios, perfeitos e variantes textuais pedem leitura em contexto; a comparação de edições permanece aberta.',
    question: 'Qual é o verbo finito em ὁ ἔχων τὸν υἱὸν ἔχει τὴν ζωήν?', options: ['ἔχει', 'ἔχων', 'υἱόν'], correct: 'ἔχει', feedback: 'ἔχει é o verbo finito; ὁ ἔχων é o particípio com artigo «quem tem».', quizName: 'onejohn-5-witness',
    practiceStrong: 'G2192', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ἔχω na oficina', practiceCaution: 'O recorte do indicativo está em revisão e não fornece o particípio.',
    previous: { path: `${mapPath}/fe`, label: 'Rever 1 João 5:1–5' }, next: { path: `${mapPath}/final`, label: 'Continuar para 1 João 5:13–21' },
  },
  final: {
    ...common, chapter: 5, passage: ONE_JOHN_CLOSING, draftId: '1jo-5-13-21', returnPath: `${mapPath}/final`, draftInputId: 'onejohn-5-closing-draft', reference: '1 Jo 5:13–21', prior: [...throughChapter4, { id: '1jo-5-1-5', label: '1 Jo 5:1–5' }, { id: '1jo-5-6-12', label: '1 Jo 5:6–12' }], wholeJohnReview: true,
    lexicalStrong: 'G154', lexicalLabel: 'Consultar αἰτέω no léxico', grammarNote: 'O perfeito de οἶδα pode ter sentido presente; as condições e os referentes exigem contexto e não resolvem questões pastorais por si só.',
    question: 'Como o corpus analisa φυλάξατε em 1 João 5:21?', options: ['Aoristo ativo do imperativo, 2.ª plural', 'Presente passivo do indicativo, 3.ª singular', 'Particípio feminino'], correct: 'Aoristo ativo do imperativo, 2.ª plural', feedback: 'φυλάξατε é aoristo ativo do imperativo, 2.ª plural: «guardai».', quizName: 'onejohn-5-closing',
    practiceStrong: 'G3004', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de λέγω na oficina', practiceCaution: 'O recorte em revisão não inclui o imperativo φυλάξατε.',
    previous: { path: `${mapPath}/vida`, label: 'Rever 1 João 5:6–12' }, next: { path: `${mapPath}/revisao6`, label: 'Fazer pausa: rever 1 João 5' },
    practiceLink: { path: `${mapPath}/revisao6`, label: 'Jogar desafio de revisão de 1 João 5' },
  },
};
export default function FirstJohnSectionPage() {
  const { trecho = '' } = useParams();
  const config = Object.hasOwn(configs, trecho) ? configs[trecho] : undefined;
  if (!config) return <Navigate to={mapPath} replace />;
  return <LetterSection key={trecho} config={config} />;
}
