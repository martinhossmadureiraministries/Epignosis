import LetterSection, { type SectionConfig } from '../components/letters/LetterSection';
import { TWO_JOHN_CLOSING } from '../data/letters/twoJohn';

const config: SectionConfig = {
  passage: TWO_JOHN_CLOSING, draftId: '10-13', returnPath: '/academia/cartas/2joao/despedida', draftInputId: 'closing-draft', reference: '2 Jo 1:10–13',
  prior: [{ id: '1', label: '2 Jo 1:1' }, { id: '2-3', label: '2 Jo 1:2–3' }, { id: '4-6', label: '2 Jo 1:4–6' }, { id: '7-9', label: '2 Jo 1:7–9' }],
  lexicalStrong: 'G2983', lexicalLabel: 'Consultar λαμβάνω no léxico', grammarNote: 'Infinitivo, subjuntivo, imperativo e particípio perfeito são observados em contexto, não apresentados como sistemas já dominados. A forma verbal, isolada, não determina a tradução.',
  question: 'Como o corpus analisa λαμβάνετε em 2 João 1:10?', options: ['Presente ativo do imperativo, 2.ª plural', 'Aoristo passivo do indicativo, 1.ª singular', 'Infinitivo presente ativo'], correct: 'Presente ativo do imperativo, 2.ª plural', feedback: 'λαμβάνετε é presente ativo do imperativo, 2.ª plural, nesta ocorrência; μή introduz a instrução negativa.', quizName: 'closing-quiz',
  practiceStrong: 'G2983', practiceGroup: 'PAI', practiceLabel: 'Comparar o presente de λαμβάνω na oficina', practiceCaution: 'A oficina está em revisão e este recorte é de indicativo, não do imperativo da passagem.',
  previous: { path: '/academia/cartas/2joao/advertencia', label: 'Rever 2 João 1:7–9' },
  review: true,
};
export default function LetterClosingPage() { return <LetterSection config={config} />; }
