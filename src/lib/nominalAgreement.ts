import type { DeclensionCase, DeclensionNumber } from './declension';

export type Gender = 'M' | 'F' | 'N';
export type AgreementModelId = 'article' | 'agathos';
export type AgreementAnalysis = `${DeclensionCase}${DeclensionNumber}${Gender}`;
export const GENDER_LABEL: Record<Gender, string> = { M: 'masculino', F: 'feminino', N: 'neutro' };
export const NUMBER_LABEL: Record<DeclensionNumber, string> = { S: 'singular', P: 'plural' };

// Paradigmas didáticos de GR102 1.1 e 1.2; não representam frequências ou atestação.
// O vocativo não integra o paradigma produtivo do artigo; ὦ é partícula, não artigo.
type ModelTable = Partial<Record<DeclensionCase, Record<DeclensionNumber, Record<Gender, string>>>>;
export const AGREEMENT_TABLES: Record<AgreementModelId, ModelTable> = {
  article: {
    N: { S: { M: 'ὁ', F: 'ἡ', N: 'τό' }, P: { M: 'οἱ', F: 'αἱ', N: 'τά' } },
    G: { S: { M: 'τοῦ', F: 'τῆς', N: 'τοῦ' }, P: { M: 'τῶν', F: 'τῶν', N: 'τῶν' } },
    D: { S: { M: 'τῷ', F: 'τῇ', N: 'τῷ' }, P: { M: 'τοῖς', F: 'ταῖς', N: 'τοῖς' } },
    A: { S: { M: 'τόν', F: 'τήν', N: 'τό' }, P: { M: 'τούς', F: 'τάς', N: 'τά' } },
  },
  agathos: {
    N: { S: { M: 'ἀγαθός', F: 'ἀγαθή', N: 'ἀγαθόν' }, P: { M: 'ἀγαθοί', F: 'ἀγαθαί', N: 'ἀγαθά' } },
    G: { S: { M: 'ἀγαθοῦ', F: 'ἀγαθῆς', N: 'ἀγαθοῦ' }, P: { M: 'ἀγαθῶν', F: 'ἀγαθῶν', N: 'ἀγαθῶν' } },
    D: { S: { M: 'ἀγαθῷ', F: 'ἀγαθῇ', N: 'ἀγαθῷ' }, P: { M: 'ἀγαθοῖς', F: 'ἀγαθαῖς', N: 'ἀγαθοῖς' } },
    A: { S: { M: 'ἀγαθόν', F: 'ἀγαθήν', N: 'ἀγαθόν' }, P: { M: 'ἀγαθούς', F: 'ἀγαθάς', N: 'ἀγαθά' } },
    V: { S: { M: 'ἀγαθέ', F: 'ἀγαθή', N: 'ἀγαθόν' }, P: { M: 'ἀγαθοί', F: 'ἀγαθαί', N: 'ἀγαθά' } },
  },
};
export const AGREEMENT_CASES: DeclensionCase[] = ['N', 'G', 'D', 'A', 'V'];
export const GENDERS: Gender[] = ['M', 'F', 'N'];
export const NUMBERS: DeclensionNumber[] = ['S', 'P'];

/** Análises possíveis apenas dentro do paradigma selecionado, não todos os lemas da língua. */
export function analyzeModelForm(model: AgreementModelId, form: string): AgreementAnalysis[] {
  const normalized = form.trim().normalize('NFC').toLocaleLowerCase('el');
  return AGREEMENT_CASES.flatMap((c) => NUMBERS.flatMap((n) => GENDERS.flatMap((g) =>
    AGREEMENT_TABLES[model][c]?.[n][g]?.normalize('NFC').toLocaleLowerCase('el') === normalized ? [`${c}${n}${g}` as AgreementAnalysis] : [],
  )));
}
export function sameAnalyses(selected: readonly AgreementAnalysis[], correct: readonly AgreementAnalysis[]): boolean {
  const a = new Set(selected), b = new Set(correct);
  return a.size === b.size && [...a].every((x) => b.has(x));
}

export interface SyncretismQuestion {
  id: string; model: AgreementModelId; form: string; choices: AgreementAnalysis[]; explanation: string;
}
export const SYNCRETISM_QUESTIONS: SyncretismQuestion[] = [
  { id: 'ton-gen-pl', model: 'article', form: 'τῶν', choices: ['GSM', 'GPN', 'DPN', 'GPM', 'GPF'], explanation: 'τῶν é genitivo plural nos três géneros. O substantivo e o contexto ajudam a identificar o género.' },
  { id: 'toi-dat-sg', model: 'article', form: 'τῷ', choices: ['DSF', 'DSM', 'GSM', 'DSN', 'DPN'], explanation: 'τῷ é dativo singular masculino ou neutro; o iota subscrito é importante.' },
  { id: 'to-neut-sg', model: 'article', form: 'τό', choices: ['ASM', 'NSN', 'NPN', 'ASN', 'NSM'], explanation: 'τό pode ser nominativo ou acusativo neutro singular. A frase decide a função.' },
  { id: 'agathon', model: 'agathos', form: 'ἀγαθόν', choices: ['NSM', 'ASM', 'ASN', 'ASF', 'VSN', 'NSN'], explanation: 'ἀγαθόν pode ser acusativo masculino singular ou nominativo, acusativo e vocativo neutro singular dentro deste paradigma.' },
  { id: 'agathon-gen-pl', model: 'agathos', form: 'ἀγαθῶν', choices: ['GPM', 'GSM', 'GPF', 'DPM', 'GPN'], explanation: 'ἀγαθῶν é genitivo plural para masculino, feminino e neutro; procure o substantivo ou o contexto.' },
  { id: 'agathai', model: 'agathos', form: 'ἀγαθαί', choices: ['APF', 'NPF', 'NSF', 'NPN', 'VPF'], explanation: 'ἀγαθαί é nominativo ou vocativo feminino plural no modelo. A coincidência de forma não equivale à mesma função.' },
];

export interface AgreementContextQuestion {
  id: string; bookOrder: number; chapter: number; verse: number; ref: string;
  phrase: string; tokens: Array<{ surface: string; strong: number; morph: string }>;
  question: string; choices: string[]; correct: number; explanation: string;
}
export const AGREEMENT_CONTEXT_QUESTIONS: AgreementContextQuestion[] = [
  { id: 'jhn-1-33', bookOrder: 43, chapter: 1, verse: 33, ref: 'Jo 1:33', phrase: 'πνεύματι ἁγίῳ', tokens: [{ surface: 'πνεύματι', strong: 4151, morph: 'N-DSN' }, { surface: 'ἁγίῳ', strong: 40, morph: 'A-DSN' }], question: 'Como concordam o substantivo e o adjetivo neste trecho?', choices: ['Dativo singular neutro', 'Acusativo singular masculino', 'Genitivo plural feminino'], correct: 0, explanation: 'Ambos são dativo singular neutro, embora pertençam a declinações diferentes e não terminem da mesma maneira.' },
  { id: 'luk-4-36', bookOrder: 42, chapter: 4, verse: 36, ref: 'Lc 4:36', phrase: 'τοῖς ἀκαθάρτοις πνεύμασιν', tokens: [{ surface: 'τοῖς', strong: 3588, morph: 'RA-DPN' }, { surface: 'ἀκαθάρτοις', strong: 169, morph: 'A-DPN' }, { surface: 'πνεύμασιν', strong: 4151, morph: 'N-DPN' }], question: 'Qual é a análise do grupo neste contexto?', choices: ['Dativo plural masculino', 'Genitivo singular neutro', 'Dativo plural neutro'], correct: 2, explanation: 'O grupo está no dativo plural neutro; τοῖς isolado também poderia ser masculino, mas πνεύμασιν é neutro.' },
  { id: 'mat-5-16', bookOrder: 40, chapter: 5, verse: 16, ref: 'Mt 5:16', phrase: 'τὰ καλὰ ἔργα', tokens: [{ surface: 'τὰ', strong: 3588, morph: 'RA-APN' }, { surface: 'καλὰ', strong: 2570, morph: 'A-APN' }, { surface: 'ἔργα', strong: 2041, morph: 'N-APN' }], question: 'Como o grupo é analisado aqui, ligado a ἴδωσιν («vejam»)?', choices: ['Nominativo plural masculino', 'Acusativo plural neutro', 'Genitivo singular neutro'], correct: 1, explanation: 'O grupo é objeto de ἴδωσιν e está no acusativo plural neutro. As mesmas formas neutras também podem ter nominativo noutro contexto.' },
  { id: 'mat-12-35', bookOrder: 40, chapter: 12, verse: 35, ref: 'Mt 12:35', phrase: 'τοῦ ἀγαθοῦ θησαυροῦ', tokens: [{ surface: 'τοῦ', strong: 3588, morph: 'RA-GSM' }, { surface: 'ἀγαθοῦ', strong: 18, morph: 'A-GSM' }, { surface: 'θησαυροῦ', strong: 2344, morph: 'N-GSM' }], question: 'Que análise partilham as três palavras nesta expressão?', choices: ['Dativo singular feminino', 'Acusativo plural neutro', 'Genitivo singular masculino'], correct: 2, explanation: 'O grupo é genitivo singular masculino. τοῦ e ἀγαθοῦ, isoladamente, também poderiam ser neutros.' },
  { id: 'mat-9-35', bookOrder: 40, chapter: 9, verse: 35, ref: 'Mt 9:35', phrase: 'τὰς πόλεις πάσας', tokens: [{ surface: 'τὰς', strong: 3588, morph: 'RA-APF' }, { surface: 'πόλεις', strong: 4172, morph: 'N-APF' }, { surface: 'πάσας', strong: 3956, morph: 'A-APF' }], question: 'Qual é a concordância, apesar das terminações diferentes?', choices: ['Genitivo plural masculino', 'Acusativo plural feminino', 'Nominativo singular feminino'], correct: 1, explanation: 'Artigo, πόλεις e πάσας concordam em acusativo plural feminino. A 3.ª declinação não precisa rimar com o artigo.' },
  { id: '3jn-1-1', bookOrder: 64, chapter: 1, verse: 1, ref: '3 Jo 1:1', phrase: 'Γαΐῳ τῷ ἀγαπητῷ', tokens: [{ surface: 'Γαΐῳ', strong: 1050, morph: 'N-DSM' }, { surface: 'τῷ', strong: 3588, morph: 'RA-DSM' }, { surface: 'ἀγαπητῷ', strong: 27, morph: 'A-DSM' }], question: 'Que análise concorda com Γαΐῳ neste contexto?', choices: ['Dativo singular masculino', 'Dativo plural neutro', 'Genitivo singular feminino'], correct: 0, explanation: 'Γαΐῳ, τῷ e ἀγαπητῷ estão no dativo singular masculino. τῷ sozinho não determina masculino em todas as frases.' },
];
