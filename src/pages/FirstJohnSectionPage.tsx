import { Navigate, useParams } from 'react-router';
import LetterSection, { type SectionConfig } from '../components/letters/LetterSection';
import { ONE_JOHN_PROLOGUE, ONE_JOHN_LIGHT, ONE_JOHN_CONFESSION, ONE_JOHN_ADVOCATE, ONE_JOHN_COMMANDMENT } from '../data/letters/oneJohn';

const mapPath = '/academia/cartas/1joao';
const common = { mapPath, mapLabel: '1 João', bookShort: '1 Jo' } as const;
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
    previous: { path: `${mapPath}/conhecer`, label: 'Rever 1 João 2:1–6' },
  },
};
export default function FirstJohnSectionPage() {
  const { trecho = '' } = useParams();
  const config = Object.hasOwn(configs, trecho) ? configs[trecho] : undefined;
  if (!config) return <Navigate to={mapPath} replace />;
  return <LetterSection key={trecho} config={config} />;
}
