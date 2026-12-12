import { Navigate, useParams } from 'react-router';
import LetterSection, { type SectionConfig } from '../components/letters/LetterSection';
import { PHILEMON_GREETING, PHILEMON_APPEAL, PHILEMON_CLOSING } from '../data/letters/philemon';

const mapPath = '/academia/cartas/filemom';
const common = { mapPath, mapLabel: 'Filemom', bookShort: 'Fm', chapter: 1 } as const;
const configs: Record<string, SectionConfig> = {
  inicio: {
    ...common, passage: PHILEMON_GREETING, draftId: 'fm-1-1-7', returnPath: `${mapPath}/inicio`, draftInputId: 'philemon-greeting-draft', reference: 'Fm 1:1–7', prior: [],
    lexicalStrong: 'G1096', lexicalLabel: 'Consultar γίνομαι no léxico', grammarNote: 'A saudação distingue nominativos e dativos; ὑμῖν é plural e σου é singular. O subjuntivo γένηται é observado na oração com ὅπως.',
    question: 'Qual é o caso de Φιλήμονι em Filemom 1:1 segundo o corpus?', options: ['Dativo masculino singular', 'Nominativo feminino plural', 'Verbo no imperativo'], correct: 'Dativo masculino singular', feedback: 'Φιλήμονι está no dativo masculino singular e identifica um destinatário.', quizName: 'philemon-greeting',
    practiceStrong: 'G1096', practiceGroup: 'AMI', practiceLabel: 'Comparar o aoristo de γίνομαι na oficina', practiceCaution: 'O recorte em revisão é do indicativo médio; não fornece o subjuntivo γένηται.',
    previous: { path: mapPath, label: 'Voltar ao mapa de Filemom' }, next: { path: `${mapPath}/apelo`, label: 'Continuar para Filemom 1:8–16' },
  },
  apelo: {
    ...common, passage: PHILEMON_APPEAL, draftId: 'fm-1-8-16', returnPath: `${mapPath}/apelo`, draftInputId: 'philemon-appeal-draft', reference: 'Fm 1:8–16', prior: [{ id: 'fm-1-1-7', label: 'Fm 1:1–7' }],
    lexicalStrong: 'G5563', lexicalLabel: 'Consultar χωρίζω no léxico', grammarNote: 'ἐχωρίσθη é forma passiva; o agente não está expresso. Não confunda o que o texto diz com uma reconstrução histórica necessária.',
    question: 'Qual é a análise de ἐχωρίσθη em Filemom 1:15 segundo o corpus?', options: ['Aoristo passivo do indicativo, 3.ª singular', 'Presente ativo do imperativo, 2.ª plural', 'Substantivo no dativo'], correct: 'Aoristo passivo do indicativo, 3.ª singular', feedback: 'ἐχωρίσθη é aoristo passivo de 3.ª singular; a frase não explicita o agente.', quizName: 'philemon-appeal',
    practiceStrong: 'G4160', practiceGroup: 'AAI', practiceLabel: 'Comparar o aoristo de ποιέω na oficina', practiceCaution: 'O recorte em revisão é do indicativo ativo; não fornece o infinitivo ποιῆσαι.',
    previous: { path: `${mapPath}/inicio`, label: 'Rever Filemom 1:1–7' }, next: { path: `${mapPath}/despedida`, label: 'Continuar para Filemom 1:17–25' },
  },
  despedida: {
    ...common, passage: PHILEMON_CLOSING, draftId: 'fm-1-17-25', returnPath: `${mapPath}/despedida`, draftInputId: 'philemon-closing-draft', reference: 'Fm 1:17–25', prior: [{ id: 'fm-1-1-7', label: 'Fm 1:1–7' }, { id: 'fm-1-8-16', label: 'Fm 1:8–16' }], wholePhilemonReview: true,
    lexicalStrong: 'G3685', lexicalLabel: 'Consultar ὀνίνημι no léxico', grammarNote: 'ὀναίμην é optativo segundo o corpus; um exemplo contextual não ensina todas as formas deste modo.',
    question: 'Como o corpus analisa ὀναίμην em Filemom 1:20?', options: ['Aoristo médio do optativo, 1.ª singular', 'Presente ativo do imperativo, 2.ª plural', 'Infinitivo passivo'], correct: 'Aoristo médio do optativo, 1.ª singular', feedback: 'ὀναίμην é optativo aoristo médio, 1.ª singular; a forma expressa desejo no contexto.', quizName: 'philemon-closing',
    practiceStrong: 'G4160', practiceGroup: 'FAI', practiceLabel: 'Comparar o futuro de ποιέω na oficina', practiceCaution: 'O recorte do indicativo está em revisão e não oferece o optativo ὀναίμην.',
    previous: { path: `${mapPath}/apelo`, label: 'Rever Filemom 1:8–16' }, next: { path: `${mapPath}/revisao`, label: 'Fazer pausa: rever Filemom' },
    practiceLink: { path: `${mapPath}/revisao`, label: 'Jogar desafio de revisão de Filemom' },
  },
};
export default function PhilemonSectionPage() {
  const { trecho = '' } = useParams();
  const config = Object.hasOwn(configs, trecho) ? configs[trecho] : undefined;
  if (!config) return <Navigate to={mapPath} replace />;
  return <LetterSection key={trecho} config={config} />;
}
