import type { AcademyAssessmentItem, AcademyLesson, AcademyParsingItem } from '../../../lib/academy/types';

const second = 'gr201.verb.second_aorist';
const context = 'gr201.verb.second_aorist_context';
const first = 'gr201.verb.aorist_active';
const imperfect = 'gr201.verb.imperfect_active';

function question(id: string, competencyId: string, promptPt: string, correct: string, wrong1: string, wrong2: string, correctIndex: number, feedbackPt: string, trapId?: string): AcademyAssessmentItem {
  const options = [wrong1, wrong2];
  options.splice(correctIndex, 0, correct);
  return { id, competencyId, promptPt, options, correctIndex, feedbackPt, remediation: { block: 'exposicao', actionPt: 'Compare os paradigmas e procure sujeito, lema e contexto.', ...(trapId ? { trapId } : {}) } };
}
function form(id: string, surface: string, parts: [string, string, string][], correct: string, wrong1: string, wrong2: string, correctIndex: number, competencyId: string, source?: { ref: string; strongs: string; morphCode: string }): AcademyParsingItem {
  const options = [wrong1, wrong2];
  options.splice(correctIndex, 0, correct);
  return { id, surface, sourceKind: source ? 'nt' : 'paradigm', ...source, kind: 'morphological', promptPt: 'Analise a forma no paradigma indicado ou na passagem citada.',
    segments: parts.map(([text, role, explanation]) => ({ text, role, explanation })), question: 'Qual é a análise adequada?', options, correctIndex, answerSummaryPt: correct, competencyId };
}
const lemma = (strongs: string, word: string, freqNT: number, glossPt: string, exampleRef: string, exampleGreek: string, competencyId: string) => ({
  strongs, lemma: word, freqNT, glossPt, posPt: 'Lema frequente em contexto', phoneticNote: `Leia ${word} e compare com ${exampleGreek}.`, exampleRef, exampleGreek, competencyId,
});

/** Lição em validação; a classificação dos exemplos segue o corpus e o contexto. */
export const GR201_U1_L5: AcademyLesson = {
  schema: 'academy.v1', id: 'gr201-u1-l5', code: 'GR201 · 1.5', courseId: 'GR201', semester: 2,
  unitId: 'gr201-u1', unitTitle: 'Unidade 1 · Fundamentos do Verbo', unitIndex: 1, lessonIndex: 5,
  title: 'O segundo aoristo: reconhecer temas diferentes',
  subtitle: 'λαμβάνω, ἔρχομαι e ὁράω em João 1:9–12 e Marcos 1.',
  status: 'model_for_review', anchorLabel: 'Jo 1:9–12 · Mc 1:16–20',
  summaryWatchPt: 'ἔλαβον é segundo aoristo ativo de λαμβάνω; isoladamente pode ser 1.ª singular ou 3.ª plural. Em Jo 1:12, ὅσοι identifica o sujeito plural. Primeiro e segundo aoristo designam padrões de formação, não tempos com significados automaticamente distintos. ἦλθεν é aoristo ativo de ἔρχομαι; ἐγένετο, por sua vez, tem forma média.',
  readingTrackHint: { bookOrder: 43, chapter: 1, label: 'João 1 inteiro' },
  competencies: [second, context, first, imperfect],
  blocks: {
    objetivos: { estimatedMin: 55,
      prerequisites: ['GR201 · 1.2 e 1.4: imperfeito e aoristo ativo de λύω.', 'GR102: reconhecer relativos, sujeitos e objetos.'],
      outcomes: ['Reconhecer as seis formas do segundo aoristo ativo de λαμβάνω.', 'Contrastar o tema de aoristo λαβ- com o tema de presente λαμβαν-.', 'Resolver a ambiguidade de ἔλαβον pelo sujeito na oração.', 'Distinguir primeiro e segundo aoristo como padrões de forma e analisar o seu sentido em contexto.'],
      strands: ['input', 'form', 'output', 'fluency'],
      companionRefs: [{ work: 'Mounce, Básico do Grego Bíblico', locator: 'segundo aoristo ativo e médio' }, { work: 'Merkle & Plummer, Beginning with New Testament Greek', locator: 'segundo aoristo e partes principais' }],
      diagnosticPrompt: 'Em ὅσοι δὲ ἔλαβον αὐτόν, como sabe quem recebeu e quem foi recebido?',
    },
    exposicao: {
      sections: [
        { id: 's1', title: '1 · Uma forma e duas pessoas possíveis', bodyPt: 'Em Jo 1:12, **ὅσοι δὲ ἔλαβον αὐτόν** significa «mas a quantos o receberam»; ὅσοι identifica o grupo que recebe, e αὐτόν é o objeto. **ἔλαβον** é aoristo ativo de λαμβάνω, «receber / tomar», 3.ª plural nesta oração. A forma isolada também pode ser 1.ª singular: em Jo 1:15 a forma **εἶπον**, de λέγω, tem a mesma ambiguidade de pessoa, resolvida pelo contexto como 1.ª singular. Não leia o final -ον como uma pessoa única sem considerar a oração.', examples: [{ greek: 'ὅσοι δὲ ἔλαβον αὐτόν', sourceKind: 'nt', ref: 'Jo 1:12', verseId: 'JHN.1.12', focus: 'Relativo plural + aoristo + objeto', note: 'ὅσοι funciona como sujeito de ἔλαβον.' }, { greek: 'εἶπον', sourceKind: 'nt', ref: 'Jo 1:15', strongs: 'G3004', morphCode: 'V-AAI-1S', focus: 'Forma contextual de 1.ª singular', note: '«Eu disse»; a pessoa é determinada pelo discurso.' }] },
        { id: 's2', title: '2 · Paradigma de λαμβάνω', bodyPt: 'O segundo aoristo ativo do indicativo de **λαμβάνω** usa um tema diferente do presente: λαμβαν- no presente e λαβ- no aoristo. O paradigma didático é **ἔλαβον, ἔλαβες, ἔλαβε(ν), ἐλάβομεν, ἐλάβετε, ἔλαβον**. Há aumento no indicativo e terminações secundárias comparáveis às do imperfeito temático. A 1.ª singular e a 3.ª plural coincidem neste paradigma; é necessário observar o sujeito e o contexto. O ν final de ἔλαβε(ν) é móvel. Em textos koiné existem também variantes de final, por isso este paradigma não esgota todas as formas documentadas.', examples: [{ greek: 'ἐλάβομεν', sourceKind: 'nt', ref: 'Jo 1:16', strongs: 'G2983', morphCode: 'V-AAI-1P', focus: 'Segundo aoristo, 1.ª plural', note: '«Recebemos»; o pronome ἡμεῖς reforça a pessoa.' }], table: { title: 'λαμβάνω · segundo aoristo ativo do indicativo', columns: ['Pessoa', 'Singular', 'Plural'], rows: [['1.ª', 'ἔλαβον · recebi', 'ἐλάβομεν · recebemos'], ['2.ª', 'ἔλαβες · recebeste', 'ἐλάβετε · recebestes'], ['3.ª', 'ἔλαβε(ν) · recebeu', 'ἔλαβον · receberam']], note: 'Paradigma didático: ἔλαβον exige contexto para decidir a pessoa.' } },
        { id: 's3', title: '3 · Primeiro aoristo, segundo aoristo e imperfeito', bodyPt: 'Compare **ἔλυσα** (primeiro aoristo) e **ἔλαβον** (segundo aoristo): os nomes distinguem padrões de formação, não dois significados obrigatoriamente diferentes de aoristo. O primeiro aoristo regular de λύω apresenta σ; o segundo aoristo de λαμβάνω apresenta outro tema e finais temáticos, sem esse σ. Compare ainda **ἐλάμβανον** (imperfeito de λαμβάνω) com ἔλαβον: ambos têm aumento e podem ser 1.ª singular ou 3.ª plural, mas os temas diferem. Reconheça o lema antes de traduzir; nem todo o aoristo tem de seguir um destes dois modelos.', examples: [{ greek: 'ἠγάπησεν', sourceKind: 'nt', ref: '1 Jo 4:10', strongs: 'G25', morphCode: 'V-AAI-3S', focus: 'Aoristo ativo com tema em σ', note: 'Retoma a lição 1.4; «amou» em contexto.' }, { greek: 'ἔλαβον', sourceKind: 'nt', ref: 'Jo 1:12', strongs: 'G2983', morphCode: 'V-AAI-3P', focus: 'Segundo aoristo de λαμβάνω', note: '«Receberam» nesta oração.' }] },
        { id: 's4', title: '4 · Outras formas, outras vozes e contexto', bodyPt: 'Em Jo 1:11 **ἦλθεν** é aoristo ativo de **ἔρχομαι**, «veio», embora o presente tenha forma média. Em Mc 1:16 **εἶδεν** é aoristo ativo de ὁράω, «viu»; ambos requerem aprender temas e lemas. Em Jo 1:10 **ἐγένετο** é aoristo com forma média de γίνομαι: não o classifique como ativo por significar «veio a existir». ἔγνω e ἔδωκεν são outros padrões de aoristo, não exemplos do paradigma temático de ἔλαβον. Em Jo 1:39, ἦλθαν mostra um final plural em -αν: as variantes merecem atenção.', examples: [{ greek: 'ἦλθεν', sourceKind: 'nt', ref: 'Jo 1:11', strongs: 'G2064', morphCode: 'V-AAI-3S', focus: 'Aoristo ativo de ἔρχομαι', note: 'A forma do presente não determina a voz do aoristo.' }, { greek: 'εἶδεν', sourceKind: 'nt', ref: 'Mc 1:16', strongs: 'G3708', morphCode: 'V-AAI-3S', focus: 'Aoristo ativo de ὁράω', note: '«Viu» na narrativa.' }, { greek: 'ἐγένετο', sourceKind: 'nt', ref: 'Jo 1:10', strongs: 'G1096', morphCode: 'V-AMI-3S', focus: 'Aoristo com forma média', note: 'A forma média não se classifica como ativa só pela tradução.' }] },
      ],
      traps: [
        { id: 't1', competencyId: second, wrong: 'ἔλαβον é sempre 1.ª singular.', right: 'Pode ser 1.ª singular ou 3.ª plural; o contexto decide.', why: 'As duas pessoas partilham a forma no paradigma.', coachScript: 'Recite o paradigma de λαμβάνω e peça que encontre ὅσοι como sujeito em Jo 1:12 antes de escolher a pessoa.' },
        { id: 't2', competencyId: context, wrong: 'ἦλθεν é médio porque ἔρχομαι tem forma média no presente.', right: 'ἦλθεν é aoristo ativo do indicativo de ἔρχομαι.', why: 'A voz morfológica deve ser identificada em cada forma.', coachScript: 'Compare ἐρχόμενον em Jo 1:9 com ἦλθεν em 1:11 e peça que não transfira automaticamente a etiqueta entre formas.' },
        { id: 't3', competencyId: first, wrong: 'Segundo aoristo indica um segundo acontecimento ou uma ação mais breve.', right: 'Primeiro e segundo são rótulos para padrões de formação.', why: 'A diferença morfológica não impõe ordem de eventos nem duração.', coachScript: 'Compare ἠγάπησεν e ἔλαβον e peça que indique o padrão de cada um sem construir uma cronologia apenas a partir dos nomes.' },
        { id: 't4', competencyId: imperfect, wrong: 'Todo o verbo aumentado terminado em -ον é imperfeito.', right: 'ἔλαβον é aoristo; ἐλάμβανον é imperfeito.', why: 'Tema, paradigma e contexto são necessários além do aumento e do final.', coachScript: 'Peça que compare λαβ- e λαμβαν- nas duas formas, depois identifique tempo e pessoas possíveis de cada uma.' },
      ],
    },
    voz_alta: { instructionsPt: 'Leia e reconheça o lema antes de dizer a pessoa; compare os temas.', items: [
      { id: 'v1', greek: 'ἔλαβον · ἔλαβες · ἔλαβεν · ἐλάβομεν · ἐλάβετε · ἔλαβον', sourceKind: 'paradigm', focus: 'Segundo aoristo ativo de λαμβάνω', competencyId: second, echoTip: 'A primeira e a última formas coincidem: diga as duas pessoas.' },
      { id: 'v2', greek: 'λαμβάνω · ἐλάμβανον · ἔλαβον', sourceKind: 'paradigm', focus: 'Presente, imperfeito e aoristo', competencyId: imperfect, echoTip: 'Compare λαμβαν- e λαβ-; o contexto decide a pessoa nas duas formas em -ον.' },
      { id: 'v3', greek: 'ὅσοι δὲ ἔλαβον αὐτόν', sourceKind: 'nt', ref: 'Jo 1:12', verseId: 'JHN.1.12', focus: 'Sujeito plural e objeto', competencyId: context, echoTip: 'ὅσοι | ἔλαβον | αὐτόν.' },
      { id: 'v4', greek: 'εἰς τὰ ἴδια ἦλθεν', sourceKind: 'nt', ref: 'Jo 1:11', verseId: 'JHN.1.11', focus: 'Aoristo de ἔρχομαι', competencyId: context, echoTip: 'Reconheça ἦλθεν como ativo, 3.ª singular.' },
      { id: 'v5', greek: 'ὁ κόσμος αὐτὸν οὐκ ἔγνω', sourceKind: 'nt', ref: 'Jo 1:10', verseId: 'JHN.1.10', focus: 'Sujeito, objeto e negação', competencyId: context, echoTip: 'Identifique ὁ κόσμος como sujeito, antes de traduzir.' },
      { id: 'v6', greek: 'ἐκάλεσεν αὐτούς', sourceKind: 'nt', ref: 'Mc 1:20', verseId: 'MRK.1.20', focus: 'Revisão: primeiro aoristo', competencyId: first, echoTip: 'Compare a forma com o aoristo temático εἶδεν em Mc 1:16.' },
    ] },
    lexico: { band: 'Lemas frequentes no NT · ≥35 ocorrências', items: [
      lemma('G2983', 'λαμβάνω', 258, 'receber, tomar', 'Jo 1:12', 'ἔλαβον', second),
      lemma('G2064', 'ἔρχομαι', 631, 'vir, ir', 'Jo 1:11', 'ἦλθεν', context),
      lemma('G3708', 'ὁράω', 476, 'ver', 'Mc 1:16', 'εἶδεν', context),
      lemma('G3880', 'παραλαμβάνω', 49, 'receber, acolher', 'Jo 1:11', 'παρέλαβον', context),
      lemma('G1097', 'γινώσκω', 221, 'conhecer, reconhecer', 'Jo 1:10', 'ἔγνω', context),
      lemma('G1510', 'εἰμί', 2456, 'ser, estar, existir', 'Jo 1:10', 'ἦν', imperfect),
      lemma('G2889', 'κόσμος', 185, 'mundo', 'Jo 1:10', 'κόσμος', context),
      lemma('G5457', 'φῶς', 72, 'luz', 'Jo 1:9', 'φῶς', context),
      lemma('G1325', 'δίδωμι', 415, 'dar, conceder', 'Jo 1:12', 'ἔδωκεν', context),
      lemma('G1849', 'ἐξουσία', 102, 'autoridade, direito', 'Jo 1:12', 'ἐξουσίαν', context),
      lemma('G5043', 'τέκνον', 99, 'filho, criança', 'Jo 1:12', 'τέκνα', context),
      lemma('G2564', 'καλέω', 148, 'chamar', 'Mc 1:20', 'ἐκάλεσεν', first),
    ] },
    analise: { items: [
      form('p1', 'ἔλαβον', [['ἔ', 'aumento', 'Aumento do indicativo.'], ['λαβ', 'tema aoristo', 'Tema diferente do presente λαμβαν-.'], ['ον', 'final', 'Pode ser 1.ª singular ou 3.ª plural.']], 'Segundo aoristo ativo: 1.ª singular ou 3.ª plural', 'Imperfeito ativo: apenas 2.ª singular', 'Futuro ativo: 3.ª singular', 0, second),
      form('p2', 'ἔλαβες', [['ἔ', 'aumento', 'Aumento do indicativo.'], ['λαβ', 'tema aoristo', 'Tema de λαμβάνω.'], ['ες', 'final', '2.ª singular no paradigma.']], 'Segundo aoristo ativo: 2.ª singular', 'Aoristo ativo: 3.ª plural', 'Imperfeito ativo: 1.ª plural', 1, second),
      form('p3', 'ἔλαβεν', [['ἔ', 'aumento', 'Aumento do indicativo.'], ['λαβ', 'tema aoristo', 'Tema de λαμβάνω.'], ['εν', 'final', '3.ª singular com ν móvel.']], 'Segundo aoristo ativo: 3.ª singular', 'Futuro ativo: 2.ª plural', 'Imperfeito ativo: 1.ª plural', 2, second),
      form('p4', 'ἐλάβομεν', [['ἐ', 'aumento', 'Aumento do indicativo.'], ['λάβ', 'tema aoristo', 'Tema de λαμβάνω.'], ['ομεν', 'final', '1.ª plural no paradigma.']], 'Segundo aoristo ativo: 1.ª plural', 'Imperfeito ativo: 2.ª singular', 'Futuro ativo: 3.ª singular', 0, second, { ref: 'Jo 1:16', strongs: 'G2983', morphCode: 'V-AAI-1P' }),
      form('p5', 'ἐλάβετε', [['ἐ', 'aumento', 'Aumento do indicativo.'], ['λάβ', 'tema aoristo', 'Tema de λαμβάνω.'], ['ετε', 'final', '2.ª plural no paradigma.']], 'Segundo aoristo ativo: 2.ª plural', 'Imperfeito ativo: 3.ª plural', 'Futuro ativo: 1.ª plural', 1, second),
      form('p6', 'ἦλθεν', [['ἦλθεν', 'forma aorista', 'Aoristo de ἔρχομαι; forma ativa, 3.ª singular.']], 'Aoristo ativo de ἔρχομαι: 3.ª singular', 'Aoristo médio: 1.ª plural', 'Presente ativo: 3.ª plural', 2, context, { ref: 'Jo 1:11', strongs: 'G2064', morphCode: 'V-AAI-3S' }),
      form('p7', 'εἶδεν', [['εἶδεν', 'forma aorista', 'Tema aoristo de ὁράω; 3.ª singular com ν móvel.']], 'Aoristo ativo de ὁράω: 3.ª singular', 'Presente ativo de εἰμί', 'Imperfeito ativo de λαμβάνω', 0, context, { ref: 'Mc 1:16', strongs: 'G3708', morphCode: 'V-AAI-3S' }),
      form('p8', 'ἐγένετο', [['ἐγένετο', 'forma aorista', 'Aoristo com forma média de γίνομαι, 3.ª singular.']], 'Aoristo médio de γίνομαι: 3.ª singular', 'Aoristo ativo de ἔρχομαι', 'Futuro ativo de λύω', 1, context, { ref: 'Jo 1:10', strongs: 'G1096', morphCode: 'V-AMI-3S' }),
      form('p9', 'ἔλυσα', [['ἔ', 'aumento', 'Aumento do indicativo.'], ['λυ', 'tema', 'Tema de λύω.'], ['σα', 'final aorista', 'Primeiro aoristo regular, 1.ª singular.']], 'Primeiro aoristo ativo: 1.ª singular', 'Segundo aoristo de λαμβάνω', 'Imperfeito ativo: 3.ª plural', 2, first),
      form('p10', 'ἐλάμβανον', [['ἐ', 'aumento', 'Aumento do indicativo.'], ['λάμβαν', 'tema de presente', 'Tema de λαμβάνω usado no imperfeito.'], ['ον', 'final', '1.ª singular ou 3.ª plural.']], 'Imperfeito ativo: 1.ª singular ou 3.ª plural', 'Segundo aoristo de λαμβάνω', 'Futuro ativo: 2.ª singular', 0, imperfect),
    ] },
    workbook: {
      grToPt: [
        { id: 'w1', verseId: 'JHN.1.12', ref: 'Jo 1:12', greek: 'ὅσοι δὲ ἔλαβον αὐτόν', taskPt: 'Traduza o recorte e identifique o sujeito plural e o objeto.', competencyId: context, hints: ['ὅσοι indica «quantos / todos os que».', 'αὐτόν é o objeto de ἔλαβον.'], rubric: [{ id: 'r1', labelPt: 'Traduz ὅσοι como grupo plural', required: true }, { id: 'r2', labelPt: 'Traduz o recebimento no passado', required: true }, { id: 'r3', labelPt: 'Inclui «o / a ele» como objeto', required: true }], referencePt: 'Mas a quantos o receberam', alternativesPt: [{ text: 'Mas todos os que o receberam', whenValid: 'Como recorte ligado à continuação da frase; ὅσοι é retomado na construção.' }], commentaryPt: 'A expressão é parte da frase maior; prossiga com ἔδωκεν αὐτοῖς para relacionar o grupo com o que lhe foi dado.' },
        { id: 'w2', verseId: 'JHN.1.11', ref: 'Jo 1:11', greek: 'οἱ ἴδιοι αὐτὸν οὐ παρέλαβον', taskPt: 'Traduza e explique quem não recebeu quem.', competencyId: context, hints: ['οἱ ἴδιοι são «os seus».', 'οὐ nega παρέλαβον; αὐτόν é o objeto.'], rubric: [{ id: 'r1', labelPt: 'Identifica «os seus» como sujeito', required: true }, { id: 'r2', labelPt: 'Traduz a negação e o recebimento', required: true }, { id: 'r3', labelPt: 'Inclui «o / a ele» como objeto', required: true }], referencePt: 'Os seus não o receberam.', alternativesPt: [{ text: 'Os seus não o acolheram.', whenValid: 'Quando acolher traduz o sentido contextual de παραλαμβάνω.' }], commentaryPt: 'O plural οἱ ἴδιοι determina a 3.ª plural de παρέλαβον nesta frase.' },
      ],
      ptToGr: [
        { id: 'pg1', promptPt: 'Escreva «mas quantos o receberam» como em Jo 1:12.', competencyId: second, hints: ['Comece por ὅσοι δέ na forma do texto.', 'Use ἔλαβον αὐτόν.'], acceptedForms: ['ὅσοι δὲ ἔλαβον αὐτόν', 'ὅσοι δὲ ἔλαβον αὐτόν.'], referenceGreek: 'ὅσοι δὲ ἔλαβον αὐτόν', commentaryPt: 'A ordem e a acentuação correspondem ao recorte do corpus.' },
        { id: 'pg2', promptPt: 'Escreva «nós todos recebemos» como em Jo 1:16, sem a conjunção inicial ὅτι.', competencyId: second, hints: ['Use ἡμεῖς πάντες.', 'Conclua com ἐλάβομεν.'], acceptedForms: ['ἡμεῖς πάντες ἐλάβομεν', 'ἡμεῖς πάντες ἐλάβομεν.'], referenceGreek: 'ἡμεῖς πάντες ἐλάβομεν', commentaryPt: 'A referência não inclui ὅτι; a forma é 1.ª plural.' },
      ],
      explainForm: [{ id: 'ex1', promptPt: 'Explique como ὅσοι ajuda a analisar ἔλαβον em Jo 1:12.', competencyId: context, trapId: 't1', hintPt: 'Distinga a forma isolada da sua função na oração.', requiredNotions: [{ id: 'n1', labelPt: 'Identifica as duas pessoas possíveis da forma isolada', required: true }, { id: 'n2', labelPt: 'Reconhece ὅσοι como sujeito plural', required: true }, { id: 'n3', labelPt: 'Identifica αὐτόν como objeto e traduz a oração', required: true }], modelAnswerPt: 'ἔλαβον é segundo aoristo ativo do indicativo de λαμβάνω; isoladamente pode ser 1.ª singular ou 3.ª plural. Em ὅσοι δὲ ἔλαβον αὐτόν, o relativo plural ὅσοι funciona como sujeito, pelo que a forma é 3.ª plural: «quantos o receberam». O pronome αὐτόν é o objeto. A leitura prossegue com ἔδωκεν αὐτοῖς, que retoma o grupo beneficiário; o contexto evita reduzir a análise a uma desinência isolada.' }],
    },
    leitura: { track: 'john', title: 'João 1:9–12 · veio e receberam', verseIds: ['JHN.1.9', 'JHN.1.10', 'JHN.1.11', 'JHN.1.12'], rareWordThresholdFreq: 30, preStudyStrongs: ['G2983', 'G2064', 'G3880', 'G1510', 'G1097'],
      chunks: [{ id: 'c1', verseId: 'JHN.1.11', greek: 'εἰς τὰ ἴδια ἦλθεν', taskPt: 'Identifique o aoristo e o seu lema.', competencyId: context }, { id: 'c2', verseId: 'JHN.1.11', greek: 'οἱ ἴδιοι αὐτὸν οὐ παρέλαβον', taskPt: 'Identifique sujeito plural, objeto e negação.', competencyId: context }, { id: 'c3', verseId: 'JHN.1.12', greek: 'ὅσοι δὲ ἔλαβον αὐτόν', taskPt: 'Use o sujeito para escolher a pessoa de ἔλαβον.', competencyId: second }],
      observations: [{ id: 'o1', verseId: 'JHN.1.12', promptPt: 'Selecione o sujeito e o verbo «quantos receberam».', expectedTokens: ['ὅσοι', 'ἔλαβον'], feedbackPt: 'ὅσοι é plural e determina a análise de ἔλαβον como 3.ª plural.', competencyId: second }, { id: 'o2', verseId: 'JHN.1.11', promptPt: 'Selecione o sujeito «os seus» e o aoristo «não receberam».', expectedTokens: ['οἱ', 'ἴδιοι', 'οὐ', 'παρέλαβον'], feedbackPt: 'οἱ ἴδιοι é sujeito plural; οὐ nega παρέλαβον.', competencyId: context }, { id: 'o3', verseId: 'JHN.1.10', promptPt: 'Selecione o imperfeito «era / estava».', expectedTokens: ['ἦν'], feedbackPt: 'ἦν é imperfeito de εἰμί; não se confunde com ἐγένετο.', competencyId: imperfect }],
    },
    avaliacao: { passPct: 80, competencyMasteryPct: 80, items: [
      question('a1', second, 'ἔλαβον isolado pode ser:', '1.ª singular ou 3.ª plural', 'Apenas 2.ª singular', 'Apenas 3.ª singular', 0, 'O contexto escolhe entre as duas pessoas.', 't1'),
      question('a2', context, 'Em Jo 1:12, quem é o sujeito de ἔλαβον?', 'ὅσοι, plural', 'αὐτόν, singular', 'ἐξουσίαν, singular', 1, 'ὅσοι é sujeito; αὐτόν é objeto.'),
      question('a3', first, 'Primeiro e segundo aoristo designam:', 'Padrões de formação diferentes', 'Uma primeira e uma segunda ação necessariamente', 'Durações obrigatoriamente diferentes', 2, 'Os rótulos não impõem cronologia ou duração.', 't3'),
      question('a4', imperfect, 'ἐλάμβανον é:', 'Imperfeito de λαμβάνω', 'Segundo aoristo de ὁράω', 'Futuro de εἰμί', 0, 'O tema λαμβαν- pertence ao imperfeito de λαμβάνω.', 't4'),
      question('a5', second, 'ἐλάβομεν é:', 'Segundo aoristo ativo, 1.ª plural', 'Imperfeito ativo, 2.ª singular', 'Futuro ativo, 3.ª plural', 1, 'Compare o final -ομεν no paradigma.'),
      question('a6', context, 'ἦλθεν em Jo 1:11 é:', 'Aoristo ativo de ἔρχομαι, 3.ª singular', 'Aoristo médio, 1.ª plural', 'Presente ativo de λαμβάνω', 2, 'Apesar da forma média do presente ἔρχομαι, ἦλθεν é ativo.', 't2'),
      question('a7', first, 'No paradigma regular, ἔλυσα é:', 'Primeiro aoristo ativo, 1.ª singular', 'Segundo aoristo de λαμβάνω', 'Imperfeito, 2.ª plural', 0, 'O tema em σ distingue este modelo de ἔλαβον.'),
      question('a8', imperfect, 'O aumento e -ον bastam para reconhecer imperfeito?', 'Não; ἔλαβον também tem aumento e -ον', 'Sim, sempre', 'Sim, se o verbo tiver objeto', 1, 'Compare os temas de ἐλάμβανον e ἔλαβον.', 't4'),
      question('a9', second, 'Qual é o tema do segundo aoristo em ἔλαβον?', 'λαβ-', 'λαμβαν-', 'λυ-', 2, 'O tema é diferente do presente λαμβαν-.'),
      question('a10', context, 'ἐγένετο em Jo 1:10 tem forma:', 'Aoristo médio de γίνομαι', 'Aoristo ativo de ἔρχομαι', 'Futuro ativo de ὁράω', 0, 'A tradução «veio a existir» não torna a forma morfologicamente ativa.'),
      question('a11', first, 'ἠγάπησεν em 1 Jo 4:10 é:', 'Aoristo ativo, 3.ª singular', 'Imperfeito, 2.ª plural', 'Futuro, 1.ª singular', 1, 'A forma é aoristo ativo de ἀγαπάω.'),
      question('a12', imperfect, 'ἔλυον isolado pode ser:', 'Imperfeito, 1.ª singular ou 3.ª plural', 'Só aoristo, 2.ª singular', 'Só futuro, 3.ª singular', 2, 'O contexto desambigua a pessoa.'),
      question('a13', second, 'ἔλαβες no paradigma é:', 'Segundo aoristo ativo, 2.ª singular', 'Imperfeito, 3.ª plural', 'Futuro, 1.ª plural', 0, 'O final -ες identifica 2.ª singular neste paradigma.'),
      question('a14', context, 'εἶδεν em Mc 1:16 pertence ao lema:', 'ὁράω, ver', 'λαμβάνω, receber', 'εἰμί, ser', 1, 'O aoristo de ὁράω usa o tema εἰδ-.'),
      question('a15', first, 'A distinção primeiro/segundo aoristo prova que um é mais breve?', 'Não; não indica duração por si só', 'Sim, o segundo é sempre mais breve', 'Sim, o primeiro é sempre mais longo', 2, 'A diferença diz respeito à formação.', 't3'),
      question('a16', imperfect, 'ἦν em Jo 1:10 é:', 'Imperfeito de εἰμί', 'Futuro de λαμβάνω', 'Aoristo ativo de ὁράω', 0, 'ἦν é uma forma irregular do imperfeito de εἰμί.'),
    ], remediationChecks: [
      question('rc1', second, 'ἔλαβον pode ser:', '1.ª singular ou 3.ª plural', 'Só 2.ª singular', 'Só 3.ª singular', 0, 'O contexto permite escolher a pessoa.', 't1'),
      question('rc2', context, 'ἦλθεν em Jo 1:11 é:', 'Aoristo ativo de ἔρχομαι', 'Aoristo médio de γίνομαι', 'Imperfeito de εἰμί', 1, 'A forma do presente não dita a voz do aoristo.', 't2'),
      question('rc3', first, 'O termo «segundo aoristo» implica uma segunda ação?', 'Não; designa um padrão de formação', 'Sim, sempre', 'Apenas em frases negativas', 2, 'O rótulo não estabelece a ordem dos acontecimentos.', 't3'),
      question('rc4', imperfect, 'ἐλάμβανον é:', 'Imperfeito de λαμβάνω', 'Segundo aoristo de ὁράω', 'Futuro de εἰμί', 0, 'O tema λαμβαν- distingue-o de ἔλαβον.', 't4'),
    ] },
  },
};
