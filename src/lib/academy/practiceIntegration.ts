import type { AcademyBlockId, AcademyLesson } from './types';
import { VERB_MODELS, type VerbModel } from '../verbWorkshop';

interface NominalPractice { model?: string; focus: 'modelo' | 'concordancia'; label: string; description: string }
/** Ligações editoriais explícitas; não alteram requisitos, avaliação ou conclusão dos oito blocos. */
export const NOMINAL_PRACTICE_BY_LESSON: Readonly<Record<string, NominalPractice>> = {
  'gr102-u1-l1': { model: 'doxa', focus: 'modelo', label: 'Treinar δόξα na oficina', description: 'Compare a alternância α/η da 1.ª declinação e depois escolha outros modelos.' },
  'gr102-u1-l2': { focus: 'concordancia', label: 'Treinar artigo e adjetivo', description: 'Produza formas de ἀγαθός e exercite a concordância em contexto.' },
  'gr102-u2-l1': { model: 'soma', focus: 'modelo', label: 'Treinar σῶμα na oficina', description: 'Pratique o tema neutro -ματ- e as formas do paradigma.' },
  'gr102-u2-l2': { model: 'polis', focus: 'modelo', label: 'Treinar πόλις na oficina', description: 'Compare πόλις / πόλεως com outras famílias da 3.ª declinação.' },
};
export function getNominalPractice(lesson: AcademyLesson, block: AcademyBlockId): NominalPractice | undefined {
  return block === 'exposicao' || block === 'analise' ? NOMINAL_PRACTICE_BY_LESSON[lesson.id] : undefined;
}
export function nominalPracticeUrl(lesson: AcademyLesson, block: AcademyBlockId): string | null {
  const practice = getNominalPractice(lesson, block);
  if (!practice) return null;
  const params = new URLSearchParams({ foco: practice.focus, retomar: `/academia/${lesson.id}/${block}` });
  if (practice.model) params.set('modelo', practice.model);
  return `/treino/declinacoes?${params.toString()}`;
}
/** Apenas caminhos de lição/bloco conhecidos; não aceitar URLs externos ou outros destinos. */
export function parseLessonReturn(value: string | null): { lessonId: string; block: 'exposicao' | 'analise' } | null {
  const match = value?.match(/^\/academia\/(gr\d{3}-u\d+-l\d+)\/(exposicao|analise)$/);
  return match ? { lessonId: match[1]!, block: match[2] as 'exposicao' | 'analise' } : null;
}

/** Só GR201 com paradigma explicitamente selecionado recebe oficina verbal. */
export function getVerbPractice(lesson: AcademyLesson, block: AcademyBlockId): VerbModel | undefined {
  return block === 'exposicao' || block === 'analise' ? VERB_MODELS.find((model) => model.lessonId === lesson.id) : undefined;
}
export function verbPracticeUrl(lesson: AcademyLesson, block: AcademyBlockId): string | null {
  const model = getVerbPractice(lesson, block);
  if (!model) return null;
  const params = new URLSearchParams({ modelo: model.id, retomar: `/academia/${lesson.id}/${block}` });
  return `/treino/verbos?${params.toString()}`;
}
