import { Navigate, useParams } from 'react-router';
import LetterSection, { type SectionConfig } from '../components/letters/LetterSection';
import { THREE_JOHN_GREETING, THREE_JOHN_HOSPITALITY, THREE_JOHN_CLOSING } from '../data/letters/threeJohn';

const mapPath = '/academia/cartas/3joao';
const common = { mapPath, mapLabel: '3 João', bookShort: '3 Jo', chapter: 1 } as const;
const configs: Record<string, SectionConfig> = {
  inicio: {
    ...common, passage: THREE_JOHN_GREETING, draftId: '3jo-1-1-4', returnPath: `${mapPath}/inicio`, draftInputId: 'threejohn-greeting-draft', reference: '3 Jo 1:1–4', prior: [],
    lexicalStrong: 'G5463', lexicalLabel: 'Consultar χαίρω no léxico', grammarNote: 'A forma passiva ἐχάρην pode ter sentido ativo; infinitivos e particípios são introduzidos em contexto, não como paradigmas completos.',
    question: 'Como o corpus analisa ἐχάρην em 3 João 1:3?', options: ['Aoristo passivo do indicativo, 1.ª singular', 'Presente ativo do imperativo, 2.ª plural', 'Substantivo no genitivo'], correct: 'Aoristo passivo do indicativo, 1.ª singular', feedback: 'ἐχάρην é aoristo passivo na etiqueta do corpus, mas significa naturalmente «alegrei-me».', quizName: 'threejohn-greeting',
    practiceStrong: 'G2064', practiceGroup: 'PMI', practiceLabel: 'Comparar o presente de ἔρχομαι na oficina', practiceCaution: 'O recorte em revisão é de indicativo; não fornece o particípio do versículo 3.',
    previous: { path: mapPath, label: 'Voltar ao mapa de 3 João' }, next: { path: `${mapPath}/hospitalidade`, label: 'Continuar para 3 João 1:5–8' },
  },
  hospitalidade: {
    ...common, passage: THREE_JOHN_HOSPITALITY, draftId: '3jo-1-5-8', returnPath: `${mapPath}/hospitalidade`, draftInputId: 'threejohn-hospitality-draft', reference: '3 Jo 1:5–8', prior: [{ id: '3jo-1-1-4', label: '3 Jo 1:1–4' }],
    lexicalStrong: 'G1096', lexicalLabel: 'Consultar γίνομαι no léxico', grammarNote: 'ὃ ἐάν e ἵνα acompanham subjuntivos; o futuro e os particípios são analisados nas suas próprias construções.',
    question: 'Como o corpus analisa γινώμεθα em 3 João 1:8?', options: ['Presente médio do subjuntivo, 1.ª plural', 'Aoristo passivo do indicativo, 2.ª singular', 'Substantivo no dativo'], correct: 'Presente médio do subjuntivo, 1.ª plural', feedback: 'γινώμεθα é subjuntivo presente médio, 1.ª plural, com ἵνα: «nos tornemos».', quizName: 'threejohn-hospitality',
    practiceStrong: 'G1096', practiceGroup: 'PMI', practiceLabel: 'Comparar o presente de γίνομαι na oficina', practiceCaution: 'O recorte em revisão é do indicativo; não oferece o subjuntivo da passagem.',
    previous: { path: `${mapPath}/inicio`, label: 'Rever 3 João 1:1–4' }, next: { path: `${mapPath}/despedida`, label: 'Continuar para 3 João 1:9–15' },
  },
  despedida: {
    ...common, passage: THREE_JOHN_CLOSING, draftId: '3jo-1-9-15', returnPath: `${mapPath}/despedida`, draftInputId: 'threejohn-closing-draft', reference: '3 Jo 1:9–15', prior: [{ id: '3jo-1-1-4', label: '3 Jo 1:1–4' }, { id: '3jo-1-5-8', label: '3 Jo 1:5–8' }], wholeThirdJohnReview: true,
    lexicalStrong: 'G782', lexicalLabel: 'Consultar ἀσπάζομαι no léxico', grammarNote: 'Formas médias podem traduzir-se naturalmente com verbo ativo; o mesmo lema aparece no indicativo e no imperativo da despedida.',
    question: 'Como o corpus analisa ἀσπάζου em 3 João 1:15?', options: ['Presente médio do imperativo, 2.ª singular', 'Futuro passivo do indicativo, 3.ª plural', 'Infinitivo aoristo'], correct: 'Presente médio do imperativo, 2.ª singular', feedback: 'ἀσπάζου é imperativo presente médio, 2.ª singular: «saúda».', quizName: 'threejohn-closing',
    practiceStrong: 'G2192', practiceGroup: 'IAI', practiceLabel: 'Comparar o imperfeito de ἔχω na oficina', practiceCaution: 'O recorte do indicativo está em revisão; compare εἶχον em 1:13 sem generalizar todas as formas.',
    previous: { path: `${mapPath}/hospitalidade`, label: 'Rever 3 João 1:5–8' }, next: { path: `${mapPath}/revisao`, label: 'Fazer pausa: rever 3 João' },
    practiceLink: { path: `${mapPath}/revisao`, label: 'Jogar desafio de revisão de 3 João' },
  },
};
export default function ThirdJohnSectionPage() {
  const { trecho = '' } = useParams();
  const config = Object.hasOwn(configs, trecho) ? configs[trecho] : undefined;
  if (!config) return <Navigate to={mapPath} replace />;
  return <LetterSection key={trecho} config={config} />;
}
