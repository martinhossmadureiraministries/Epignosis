/** Paradigmas de indicativo didáticos, com variantes explicitamente incluídas. Não são gerados a partir de regras. */
export type VerbPerson = '1S' | '2S' | '3S' | '1P' | '2P' | '3P';
export const VERB_PERSONS: readonly VerbPerson[] = ['1S', '2S', '3S', '1P', '2P', '3P'];
export const VERB_PERSON_LABEL: Record<VerbPerson, string> = {
  '1S': '1.ª singular', '2S': '2.ª singular', '3S': '3.ª singular',
  '1P': '1.ª plural', '2P': '2.ª plural', '3P': '3.ª plural',
};
export interface VerbModel {
  id: string;
  lessonId: string;
  title: string;
  clue: string;
  cells: Record<VerbPerson, readonly string[]>;
}
export const VERB_MODELS: readonly VerbModel[] = [
  { id: 'presente-ativo', lessonId: 'gr201-u1-l1', title: 'λύω · presente ativo do indicativo', clue: 'O ν final de λύουσι(ν) é móvel. As terminações ajudam, mas não dispensam o lema e o contexto.', cells: { '1S': ['λύω'], '2S': ['λύεις'], '3S': ['λύει'], '1P': ['λύομεν'], '2P': ['λύετε'], '3P': ['λύουσι', 'λύουσιν'] } },
  { id: 'imperfeito-ativo', lessonId: 'gr201-u1-l2', title: 'λύω · imperfeito ativo do indicativo', clue: 'ἔλυον pode ser 1.ª singular ou 3.ª plural neste paradigma. O aumento, isolado, não identifica o tempo.', cells: { '1S': ['ἔλυον'], '2S': ['ἔλυες'], '3S': ['ἔλυε', 'ἔλυεν'], '1P': ['ἐλύομεν'], '2P': ['ἐλύετε'], '3P': ['ἔλυον'] } },
  { id: 'futuro-ativo', lessonId: 'gr201-u1-l3', title: 'λύω · futuro ativo do indicativo', clue: 'λύσω também pode ter outra análise fora deste paradigma, como aoristo subjuntivo. A oração é necessária para decidir.', cells: { '1S': ['λύσω'], '2S': ['λύσεις'], '3S': ['λύσει'], '1P': ['λύσομεν'], '2P': ['λύσετε'], '3P': ['λύσουσι', 'λύσουσιν'] } },
  { id: 'aoristo-ativo', lessonId: 'gr201-u1-l4', title: 'λύω · primeiro aoristo ativo do indicativo', clue: 'O σ é uma pista deste modelo; outros aoristos têm formações diferentes. O aoristo, por si só, não determina duração.', cells: { '1S': ['ἔλυσα'], '2S': ['ἔλυσας'], '3S': ['ἔλυσε', 'ἔλυσεν'], '1P': ['ἐλύσαμεν'], '2P': ['ἐλύσατε'], '3P': ['ἔλυσαν'] } },
  { id: 'segundo-aoristo', lessonId: 'gr201-u1-l5', title: 'λαμβάνω · segundo aoristo ativo do indicativo', clue: 'ἔλαβον coincide na 1.ª singular e 3.ª plural. Em João 1:12, o sujeito plural resolve a análise contextual.', cells: { '1S': ['ἔλαβον'], '2S': ['ἔλαβες'], '3S': ['ἔλαβε', 'ἔλαβεν'], '1P': ['ἐλάβομεν'], '2P': ['ἐλάβετε'], '3P': ['ἔλαβον'] } },
  { id: 'presente-medio', lessonId: 'gr201-u1-l6', title: 'λύω · presente médio-passivo do indicativo', clue: 'As formas são partilhadas por leituras médias e passivas. λύει também coincide com a 3.ª singular ativa fora deste paradigma.', cells: { '1S': ['λύομαι'], '2S': ['λύῃ', 'λύει'], '3S': ['λύεται'], '1P': ['λυόμεθα'], '2P': ['λύεσθε'], '3P': ['λύονται'] } },
  { id: 'imperfeito-medio', lessonId: 'gr201-u1-l7', title: 'λύω · imperfeito médio-passivo do indicativo', clue: 'As formas são partilhadas por leituras médias e passivas. Em verbos compostos o aumento pode não estar no início.', cells: { '1S': ['ἐλυόμην'], '2S': ['ἐλύου'], '3S': ['ἐλύετο'], '1P': ['ἐλυόμεθα'], '2P': ['ἐλύεσθε'], '3P': ['ἐλύοντο'] } },
  { id: 'aoristo-passivo', lessonId: 'gr201-u1-l8', title: 'λύω · aoristo passivo do indicativo', clue: 'O modelo apresenta θη; existem outras formações. Etiqueta passiva não determina mecanicamente a tradução.', cells: { '1S': ['ἐλύθην'], '2S': ['ἐλύθης'], '3S': ['ἐλύθη'], '1P': ['ἐλύθημεν'], '2P': ['ἐλύθητε'], '3P': ['ἐλύθησαν'] } },
  { id: 'aoristo-medio', lessonId: 'gr201-u1-l9', title: 'λύω · primeiro aoristo médio do indicativo', clue: 'A forma média não obriga a uma tradução reflexiva. Outros verbos podem ter temas diferentes.', cells: { '1S': ['ἐλυσάμην'], '2S': ['ἐλύσω'], '3S': ['ἐλύσατο'], '1P': ['ἐλυσάμεθα'], '2P': ['ἐλύσασθε'], '3P': ['ἐλύσαντο'] } },
];

/** Encontra pessoas possíveis apenas no paradigma escolhido, preservando os diacríticos. */
export function personsForModelForm(model: VerbModel, form: string): VerbPerson[] {
  const normalized = form.trim().normalize('NFC').toLocaleLowerCase('el');
  return VERB_PERSONS.filter((person) => model.cells[person].some((answer) => answer.normalize('NFC').toLocaleLowerCase('el') === normalized));
}
export function sameVerbPersons(a: readonly VerbPerson[], b: readonly VerbPerson[]): boolean {
  const left = new Set(a), right = new Set(b);
  return left.size === right.size && [...left].every((person) => right.has(person));
}

export interface VerbContextQuestion {
  lessonId: string; verseId: string; bookOrder: number; chapter: number; verse: number;
  ref: string; excerpt: string; surface: string; strongs: number; morphCode: string;
  prompt: string; choices: readonly string[]; correct: number; explanation: string;
}
/** Citações e análise do SBLGNT/MorphGNT; as perguntas privilegiam pistas da frase. */
export const VERB_CONTEXT_QUESTIONS: readonly VerbContextQuestion[] = [
  { lessonId:'gr201-u1-l1', verseId:'1JN.1.7', bookOrder:62, chapter:1, verse:7, ref:'1 Jo 1:7', excerpt:'κοινωνίαν ἔχομεν μετ’ ἀλλήλων', surface:'ἔχομεν', strongs:2192, morphCode:'V-PAI-1P', prompt:'Que pessoa é expressa por ἔχομεν nesta frase?', choices:['1.ª plural: temos','3.ª singular: tem','2.ª plural: tendes'], correct:0, explanation:'ἔχομεν é presente ativo do indicativo, 1.ª plural de ἔχω: «temos».' },
  { lessonId:'gr201-u1-l2', verseId:'1JN.1.1', bookOrder:62, chapter:1, verse:1, ref:'1 Jo 1:1', excerpt:'Ὃ ἦν ἀπ’ ἀρχῆς', surface:'ἦν', strongs:1510, morphCode:'V-IAI-3S', prompt:'Como é analisado ἦν nesta oração?', choices:['Presente ativo, 1.ª plural','Imperfeito de εἰμί, 3.ª singular','Aoristo passivo, 2.ª singular'], correct:1, explanation:'O corpus etiqueta ἦν como imperfeito do indicativo, 3.ª singular; ὅ remete ao que era desde o princípio.' },
  { lessonId:'gr201-u1-l3', verseId:'1JN.3.2', bookOrder:62, chapter:3, verse:2, ref:'1 Jo 3:2', excerpt:'οὔπω ἐφανερώθη τί ἐσόμεθα', surface:'ἐσόμεθα', strongs:1510, morphCode:'V-FMI-1P', prompt:'O que expressa ἐσόμεθα neste contexto?', choices:['«Ele era»: imperfeito, 3.ª singular','«Vós sois»: presente, 2.ª plural','«Seremos»: futuro de εἰμί, 1.ª plural'], correct:2, explanation:'O corpus etiqueta a forma como futuro médio, 1.ª plural. A tradução «seremos» não é automaticamente passiva.' },
  { lessonId:'gr201-u1-l4', verseId:'1JN.4.10', bookOrder:62, chapter:4, verse:10, ref:'1 Jo 4:10', excerpt:'ἀλλ’ ὅτι αὐτὸς ἠγάπησεν ἡμᾶς', surface:'ἠγάπησεν', strongs:25, morphCode:'V-AAI-3S', prompt:'Quem é o sujeito expresso de ἠγάπησεν?', choices:['αὐτός: ele','ἡμᾶς: nós como objeto','Não há pista no trecho'], correct:0, explanation:'αὐτός é o sujeito; ἡμᾶς é o objeto. A forma é aoristo ativo, 3.ª singular de ἀγαπάω.' },
  { lessonId:'gr201-u1-l5', verseId:'JHN.1.12', bookOrder:43, chapter:1, verse:12, ref:'Jo 1:12', excerpt:'ὅσοι δὲ ἔλαβον αὐτόν', surface:'ἔλαβον', strongs:2983, morphCode:'V-AAI-3P', prompt:'Que pista favorece a 3.ª plural de ἔλαβον nesta oração?', choices:['αὐτόν, objeto singular','ὅσοι, sujeito plural','O final -ον obriga sempre à 3.ª plural'], correct:1, explanation:'ὅσοι é plural; αὐτόν é objeto. Isoladamente, ἔλαβον pode ser 1.ª singular ou 3.ª plural.' },
  { lessonId:'gr201-u1-l6', verseId:'MRK.2.5', bookOrder:41, chapter:2, verse:5, ref:'Mc 2:5', excerpt:'ἀφίενταί σου αἱ ἁμαρτίαι', surface:'ἀφίενταί', strongs:863, morphCode:'V-PPI-3P', prompt:'Qual é o sujeito plural associado a ἀφίενταί?', choices:['σου','τέκνον','αἱ ἁμαρτίαι'], correct:2, explanation:'αἱ ἁμαρτίαι («os pecados») é sujeito plural. A etiqueta do corpus é presente passivo, 3.ª plural; avalie a voz no contexto.' },
  { lessonId:'gr201-u1-l7', verseId:'MRK.1.35', bookOrder:41, chapter:1, verse:35, ref:'Mc 1:35', excerpt:'κἀκεῖ προσηύχετο', surface:'προσηύχετο', strongs:4336, morphCode:'V-IMI-3S', prompt:'Como se analisa προσηύχετο no relato?', choices:['Imperfeito médio, 3.ª singular: orava','Aoristo passivo, 1.ª plural','Presente ativo, 2.ª singular'], correct:0, explanation:'A forma de προσεύχομαι é etiquetada como imperfeito médio; não exige «orava a si mesmo».' },
  { lessonId:'gr201-u1-l8', verseId:'MRK.1.9', bookOrder:41, chapter:1, verse:9, ref:'Mc 1:9', excerpt:'καὶ ἐβαπτίσθη εἰς τὸν Ἰορδάνην ὑπὸ Ἰωάννου', surface:'ἐβαπτίσθη', strongs:907, morphCode:'V-API-3S', prompt:'Que expressão identifica o agente do batismo nesta frase?', choices:['εἰς τὸν Ἰορδάνην','ὑπὸ Ἰωάννου','Não há agente expresso'], correct:1, explanation:'ὑπὸ Ἰωάννου indica «por João». ἐβαπτίσθη é aoristo passivo, 3.ª singular de βαπτίζω.' },
  { lessonId:'gr201-u1-l9', verseId:'JHN.15.16', bookOrder:43, chapter:15, verse:16, ref:'Jo 15:16', excerpt:'ἀλλ’ ἐγὼ ἐξελεξάμην ὑμᾶς', surface:'ἐξελεξάμην', strongs:1586, morphCode:'V-AMI-1S', prompt:'Quem escolhe e quem é escolhido nesta oração?', choices:['Vós escolheis a mim','Eu escolho a mim mesmo','Eu escolhi-vos'], correct:2, explanation:'ἐγώ é sujeito e ὑμᾶς é objeto; ἐξελεξάμην é aoristo médio, 1.ª singular. A forma não exige reflexividade.' },
];
