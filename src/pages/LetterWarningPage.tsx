import LetterSection, { type SectionConfig } from '../components/letters/LetterSection';
import { TWO_JOHN_WARNING } from '../data/letters/twoJohn';
const config: SectionConfig = {
  passage: TWO_JOHN_WARNING, draftId: '7-9', returnPath: '/academia/cartas/2joao/advertencia', draftInputId: 'warning-draft', reference: '2 Jo 1:7–9',
  prior: [{ id: '1', label: '2 Jo 1:1' }, { id: '2-3', label: '2 Jo 1:2–3' }, { id: '4-6', label: '2 Jo 1:4–6' }],
  lexicalStrong: 'G2192', lexicalLabel: 'Consultar ἔχω no léxico', grammarNote: 'Imperativo, subjuntivo e particípios são observados nas frases; não se apresentam aqui como paradigmas completos. O conjugador piloto cobre apenas recortes selecionados do indicativo.',
  question: 'Como o corpus analisa βλέπετε em 2 João 1:8?', options: ['Presente ativo do imperativo, 2.ª plural', 'Aoristo passivo do indicativo, 1.ª singular', 'Substantivo acusativo singular'], correct: 'Presente ativo do imperativo, 2.ª plural', feedback: 'βλέπετε é presente ativo do imperativo, 2.ª plural, nesta ocorrência.', quizName: 'warning-quiz',
  practiceStrong: 'G2192', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de ἔχω na oficina', practiceCaution: 'A oficina está em revisão e não fornece o imperativo desta passagem.',
  previous: { path: '/academia/cartas/2joao/verdade', label: 'Rever 2 João 1:4–6' }, next: { path: '/academia/cartas/2joao/despedida', label: 'Continuar para 2 João 1:10–13' },
};
export default function LetterWarningPage() { return <LetterSection config={config} />; }
