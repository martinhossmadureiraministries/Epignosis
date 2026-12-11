import rawPilot from '../data/verb/conjugationPilot.json';
import type { VerbPerson } from './verbWorkshop';
import type { VerbCorpusForm } from './verbCorpus';

export interface PilotForm { form: string; origin: 'generated' | 'override' }
export interface PilotParadigm { group: string; cells: Record<VerbPerson, PilotForm[]> }
export interface PilotVerb { strongs: string; lemma: string; paradigms: PilotParadigm[] }
export const CONJUGATION_PILOT = rawPilot as { schemaVersion: number; source: { engine: string; version: string; lexicon: string; status: string; dataLicense: string; project: string; wheelSha256: string }; verbs: PilotVerb[] };
export const PILOT_INFO: Record<string, { gloss: string; family: string; guidance: string; anchors: Array<{ label: string; group: string; person: VerbPerson }> }> = {
  G3089: { gloss: 'soltar', family: 'Verbo temático', guidance: 'Compare pessoa e número em λύω com os tempos do indicativo. A existência de um modelo não significa que todas as formas ocorram no NT.', anchors: [{ label: 'Presente ativo', group: 'PAI', person: '1S' }, { label: 'Aoristo ativo', group: 'AAI', person: '1S' }, { label: 'Aoristo passivo', group: 'API', person: '1S' }] },
  G25: { gloss: 'amar', family: 'Verbo contraído em -άω', guidance: 'No presente, as vogais contraem-se: ἀγαπάω → ἀγαπῶ. Compare o futuro com o presente; outros verbos contraídos podem seguir outros padrões.', anchors: [{ label: 'Presente ativo', group: 'PAI', person: '1S' }, { label: 'Futuro ativo', group: 'FAI', person: '1S' }, { label: 'Aoristo ativo', group: 'AAI', person: '1S' }] },
  G2983: { gloss: 'receber', family: 'Mudança de tema no aoristo', guidance: 'Compare λαμβάνω com ἔλαβον: o tema muda. A forma ἔλαβον admite 1.ª singular ou 3.ª plural neste modelo; procure o sujeito na frase.', anchors: [{ label: 'Presente ativo', group: 'PAI', person: '1S' }, { label: 'Aoristo ativo', group: 'AAI', person: '1S' }] },
  G1510: { gloss: 'ser, estar', family: 'Irregular · cópula', guidance: 'εἰμί não segue simplesmente as terminações de λύω. As formas enclíticas podem variar de acento conforme a posição; compare a forma de referência com a frase.', anchors: [{ label: 'Presente', group: 'PAI', person: '1S' }, { label: 'Imperfeito', group: 'IAI', person: '3S' }, { label: 'Futuro', group: 'FMI', person: '1S' }] },
  G2064: { gloss: 'vir, ir', family: 'Forma média e tema de aoristo diferente', guidance: 'Compare ἔρχομαι com ἦλθον. O presente de forma média não determina a voz morfológica do aoristo; os finais alternativos apresentados são hipóteses do motor.', anchors: [{ label: 'Presente médio', group: 'PMI', person: '1S' }, { label: 'Aoristo ativo', group: 'AAI', person: '1S' }] },
  G2192: { gloss: 'ter, possuir', family: 'Tema verbal variável', guidance: 'Compare ἔχω, εἶχον e ἔσχον: a forma inteira e o tema importam. εἶχον pode ser 1.ª singular ou 3.ª plural neste modelo; procure o sujeito e o contexto.', anchors: [{ label: 'Presente ativo', group: 'PAI', person: '1S' }, { label: 'Imperfeito ativo', group: 'IAI', person: '1S' }, { label: 'Aoristo ativo', group: 'AAI', person: '1S' }] },
  G4100: { gloss: 'crer, acreditar', family: 'Verbo temático', guidance: 'Compare πιστεύω com o futuro πιστεύσω e o aoristo ἐπίστευσα. O σ é uma pista destes recortes, não uma regra para conjugar todos os verbos.', anchors: [{ label: 'Presente ativo', group: 'PAI', person: '1S' }, { label: 'Futuro ativo', group: 'FAI', person: '1S' }, { label: 'Aoristo ativo', group: 'AAI', person: '1S' }] },
  G3004: { gloss: 'dizer, falar', family: 'Temas diferentes e variantes', guidance: 'Compare λέγω com o futuro ἐρῶ e o aoristo εἶπον / εἶπα. As variantes apresentadas são hipóteses do motor; nem todas têm a mesma distribuição nos textos.', anchors: [{ label: 'Presente ativo', group: 'PAI', person: '1S' }, { label: 'Futuro ativo', group: 'FAI', person: '1S' }, { label: 'Aoristo ativo', group: 'AAI', person: '1S' }] },
  G4160: { gloss: 'fazer', family: 'Verbo contraído em -έω', guidance: 'No presente, ποιέω tem formas contraídas como ποιῶ. Compare o futuro e o aoristo sem generalizar esta contração a todos os verbos.', anchors: [{ label: 'Presente ativo', group: 'PAI', person: '1S' }, { label: 'Futuro ativo', group: 'FAI', person: '1S' }, { label: 'Aoristo ativo', group: 'AAI', person: '1S' }] },
  G3306: { gloss: 'permanecer, ficar', family: 'Futuro contraído e alteração no aoristo', guidance: 'Compare μένω com μενῶ e ἔμεινα. O futuro não apresenta σ visível como λύσω; consulte o paradigma e as ocorrências, sem generalizar a todos os verbos.', anchors: [{ label: 'Presente ativo', group: 'PAI', person: '1S' }, { label: 'Futuro ativo', group: 'FAI', person: '1S' }, { label: 'Aoristo ativo', group: 'AAI', person: '1S' }] },
  G1096: { gloss: 'tornar-se, acontecer', family: 'Formas médias no presente e no aoristo', guidance: 'Compare γίνομαι e ἐγενόμην: os temas diferem, e as formas médias não exigem uma tradução reflexiva ou passiva. O modelo não inclui presente ou aoristo ativos; isso não decide outros usos nem substitui o léxico.', anchors: [{ label: 'Presente médio', group: 'PMI', person: '1S' }, { label: 'Aoristo médio', group: 'AMI', person: '1S' }] },
};
/** Ligações editoriais ao recorte correspondente, sem criar novas lições ou gates. */
export const PILOT_BY_WORKSHOP_MODEL: Record<string, { strongs: string; group: string }> = {
  'presente-ativo': { strongs: 'G3089', group: 'PAI' }, 'imperfeito-ativo': { strongs: 'G3089', group: 'IAI' },
  'futuro-ativo': { strongs: 'G25', group: 'FAI' }, 'aoristo-ativo': { strongs: 'G3089', group: 'AAI' },
  'segundo-aoristo': { strongs: 'G2983', group: 'AAI' }, 'presente-medio': { strongs: 'G3089', group: 'PMI' },
  'imperfeito-medio': { strongs: 'G3089', group: 'IMI' }, 'aoristo-passivo': { strongs: 'G3089', group: 'API' },
  'aoristo-medio': { strongs: 'G3089', group: 'AMI' },
};
export const PILOT_LESSON_BY_GROUP: Record<string, string> = {
  PAI: 'gr201-u1-l1', IAI: 'gr201-u1-l2', FAI: 'gr201-u1-l3', FMI: 'gr201-u1-l3',
  AAI: 'gr201-u1-l4', PMI: 'gr201-u1-l6', IMI: 'gr201-u1-l7', API: 'gr201-u1-l8', AMI: 'gr201-u1-l9',
};
export function pilotLessonFor(strongs: string, group: string): string {
  return group === 'AAI' && ['G2983', 'G2064', 'G2192', 'G3004'].includes(strongs) ? 'gr201-u1-l5' : PILOT_LESSON_BY_GROUP[group] ?? 'gr201-u1-l1';
}

/** Evidência estrita: mesma grafia NFC (ignorando maiúsculas), etiqueta e pessoa. */
export function matchPilotAttestation(form: string, group: string, person: VerbPerson, observed: readonly VerbCorpusForm[]): VerbCorpusForm[] {
  const comparable = (value: string) => value.normalize('NFC').toLocaleLowerCase('el');
  return observed.filter((item) => item.group === group && item.person === person && comparable(item.surface) === comparable(form));
}
