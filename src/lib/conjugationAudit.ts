import { collectCorpusVerbForms } from './verbCorpus';
import { matchPilotAttestation, type PilotVerb } from './conjugationPilot';
import type { CompactVerse } from './declension';
import { VERB_PERSONS } from './verbWorkshop';

export interface ParadigmAudit {
  strongs: string; lemma: string; group: string;
  generatedVariants: number; generatedMatched: number;
  observedVariants: number; observedMatched: number;
  generatedCells: number; observedCells: number;
  unmatchedGenerated: string[]; unmatchedObserved: string[];
}
/** Compara grafia e etiqueta, em ambos os sentidos; não classifica variantes como certas ou erradas. */
export function auditPilotCorpus(verbs: readonly PilotVerb[], corpus: readonly CompactVerse[]): ParadigmAudit[] {
  return verbs.flatMap((verb) => {
    const observed = collectCorpusVerbForms(verb.strongs, corpus);
    return verb.paradigms.map((paradigm) => {
      const generated = VERB_PERSONS.flatMap((person) => paradigm.cells[person].map((item) => ({ person, ...item })));
      const source = observed.filter((item) => item.group === paradigm.group && item.person !== null);
      const foundGenerated = generated.filter((item) => matchPilotAttestation(item.form, paradigm.group, item.person, source).length > 0);
      const foundObserved = source.filter((item) => item.person && paradigm.cells[item.person].some((generatedForm) => matchPilotAttestation(generatedForm.form, paradigm.group, item.person!, [item]).length > 0));
      return {
        strongs: verb.strongs, lemma: verb.lemma, group: paradigm.group,
        generatedVariants: generated.length, generatedMatched: foundGenerated.length,
        observedVariants: source.length, observedMatched: foundObserved.length,
        generatedCells: VERB_PERSONS.filter((person) => paradigm.cells[person].length > 0).length,
        observedCells: VERB_PERSONS.filter((person) => source.some((item) => item.person === person)).length,
        unmatchedGenerated: generated.filter((item) => !foundGenerated.includes(item)).map((item) => `${item.person}: ${item.form}`),
        unmatchedObserved: source.filter((item) => !foundObserved.includes(item)).map((item) => `${item.person}: ${item.surface} (${item.source.label})`),
      };
    });
  });
}
