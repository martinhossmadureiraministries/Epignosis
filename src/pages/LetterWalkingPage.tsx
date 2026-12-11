import LetterSection, { type SectionConfig } from '../components/letters/LetterSection';
import { TWO_JOHN_WALKING } from '../data/letters/twoJohn';
const config: SectionConfig = {
  passage: TWO_JOHN_WALKING, draftId: '4-6', returnPath: '/academia/cartas/2joao/verdade', draftInputId: 'walking-draft', reference: '2 Jo 1:4–6',
  prior: [{ id: '1', label: '2 Jo 1:1' }, { id: '2-3', label: '2 Jo 1:2–3' }],
  lexicalStrong: 'G25', lexicalLabel: 'Consultar ἀγαπάω no léxico', grammarNote: 'O perfeito e os particípios aparecem como observações em contexto; não são apresentados aqui como sistemas completos já dominados. O piloto verbal ainda cobre apenas recortes de indicativo.',
  question: 'Como o corpus analisa ἀγαπῶμεν em 2 João 1:5?', options: ['Presente ativo do subjuntivo, 1.ª plural', 'Futuro passivo do indicativo, 3.ª singular', 'Substantivo acusativo singular'], correct: 'Presente ativo do subjuntivo, 1.ª plural', feedback: 'ἀγαπῶμεν é presente ativo do subjuntivo, 1.ª plural.', quizName: 'walking-quiz',
  practiceStrong: 'G2983', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de λαμβάνω na oficina', practiceCaution: 'A oficina está em revisão e não fornece o subjuntivo desta passagem.',
  previous: { path: '/academia/cartas/2joao/saudacao', label: 'Rever 2 João 1:2–3' }, next: { path: '/academia/cartas/2joao/advertencia', label: 'Continuar para 2 João 1:7–9' },
};
export default function LetterWalkingPage() { return <LetterSection config={config} />; }
