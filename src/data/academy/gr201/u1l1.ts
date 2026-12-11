import type { AcademyAssessmentItem, AcademyLesson, AcademyParsingItem } from '../../../lib/academy/types';

const active = 'gr201.verb.present_active';
const eimi = 'gr201.verb.eimi';
const context = 'gr201.verb.context';

// Formas paradigmáticas não são apresentadas como citações do NT.
function parse(id: string, surface: string, parts: [string, string], answer: string, competencyId: string): AcademyParsingItem {
  return {
    id, surface, sourceKind: 'paradigm', kind: 'morphological', promptPt: 'Identifique a forma e a sua pessoa.',
    segments: competencyId === eimi
      ? [{ text: parts[0], role: 'leitura', explanation: 'Primeira parte gráfica de uma forma irregular.' }, { text: parts[1], role: 'leitura', explanation: 'Restante parte gráfica; não representa necessariamente uma desinência autónoma.' }]
      : [{ text: parts[0], role: 'base', explanation: 'Base verbal; nalgumas formas inclui vogal temática.' }, { text: parts[1], role: 'final', explanation: 'Final associado à pessoa e ao número neste paradigma.' }],
    question: 'Qual é a análise?', options: [answer, 'Futuro, 3.ª pessoa plural', 'Nome no acusativo', 'Imperfeito, 2.ª pessoa singular'], correctIndex: 0,
    answerSummaryPt: answer, competencyId,
  };
}
function question(id: string, competencyId: string, promptPt: string, right: string, wrong1: string, wrong2: string, correctIndex: number): AcademyAssessmentItem {
  const options = [wrong1, wrong2];
  options.splice(correctIndex, 0, right);
  return { id, competencyId, promptPt, options, correctIndex, feedbackPt: right, remediation: { block: 'exposicao', actionPt: 'Reveja o paradigma e retome a frase em 1 João 1.' } };
}
const lemma = (strongs: string, word: string, freqNT: number, glossPt: string, exampleRef: string, exampleGreek: string, competencyId: string) => ({
  strongs, lemma: word, freqNT, glossPt, posPt: 'Lema frequente; leia na frase.', phoneticNote: `Leia ${word} em voz alta e compare com a forma contextual.`, exampleRef, exampleGreek, competencyId,
});

/** Lição-modelo: começa pelo presente; imperfeito e restantes tempos ficam para lições posteriores. */
export const GR201_U1_L1: AcademyLesson = {
  schema: 'academy.v1', id: 'gr201-u1-l1', code: 'GR201 · 1.1', courseId: 'GR201', semester: 2,
  unitId: 'gr201-u1', unitTitle: 'Unidade 1 · Fundamentos do Verbo', unitIndex: 1, lessonIndex: 1,
  title: 'O verbo em ação: presente ativo e εἰμί',
  subtitle: 'Pessoa, número, presente temático e cópula em 1 João 1:5–8; uma primeira observação de modo e aspeto.',
  status: 'model_for_review', anchorLabel: '1 Jo 1:5–8',
  unitSummaryPt: 'Fundamentos do verbo: 1.1 presente ativo e εἰμί; 1.2 imperfeito ativo e εἰμί; 1.3 futuro ativo e formas médias; 1.4 primeiro aoristo ativo; 1.5 segundo aoristo; 1.6 presente médio-passivo e voz em contexto; 1.7 imperfeito médio-passivo em narrativa; 1.8 aoristo passivo e participantes; 1.9 primeiro aoristo médio, em 1 João, Marcos e João. As lições estão em validação; outros tempos e vozes serão estudados progressivamente.',
  summaryWatchPt: 'Separar pessoa e número da interpretação: ἔχομεν é 1.ª plural; ἐστιν é 3.ª singular. O presente não significa sempre ação contínua e -μεν não identifica sozinho o modo; em ἐὰν περιπατῶμεν é subjuntivo.',
  readingTrackHint: { bookOrder: 62, chapter: 1, label: '1 João 1 inteiro' },
  competencies: [active, eimi, context],
  blocks: {
    objetivos: {
      estimatedMin: 45, prerequisites: ['GR101 U1 e GR102: leitura grega, casos e grupos nominais.'],
      outcomes: ['Reconhecer pessoa e número no presente ativo de verbos temáticos.', 'Ler as seis formas do presente de εἰμί e identificar sujeito e predicado.', 'Analisar ἔχομεν e ἐστιν em 1 João 1:5–8.', 'Distinguir forma, modo e interpretação contextual sem impor continuidade automática.'],
      strands: ['input', 'form', 'output', 'fluency'],
      companionRefs: [{ work: 'Mounce, Básico do Grego Bíblico', locator: 'introdução ao presente ativo do indicativo e εἰμί' }, { work: 'Merkle & Plummer, Beginning with New Testament Greek', locator: 'verbos temáticos e presente do indicativo' }],
      diagnosticPrompt: 'Em κοινωνίαν ἔχομεν, quem tem comunhão? Como sabe sem pronome explícito?',
    },
    exposicao: {
      sections: [
        { id: 's1-person', title: '1 · O verbo indica pessoa e número', bodyPt: 'Um verbo finito apresenta pessoa e número: em **ἔχομεν**, «temos», a forma é 1.ª pessoa plural, e o sujeito «nós» pode estar implícito. Em 1 Jo 1:7, [κοινωνίαν] é o objeto e ἔχομεν o verbo; a posição inicial não o torna sujeito. Em português é útil identificar primeiro «nós temos» e depois completar o que temos. Isto retoma a atenção aos casos de GR102.', examples: [{ greek: 'κοινωνίαν ἔχομεν μετ’ ἀλλήλων', sourceKind: 'nt', ref: '1 Jo 1:7', verseId: '1JN.1.7', focus: 'Objeto acusativo + 1.ª plural', note: '«Temos comunhão uns com os outros».' }] },
        { id: 's2-active', title: '2 · Presente ativo do indicativo: modelo λύω', bodyPt: 'O paradigma didático **λύω** («solto») apresenta seis pessoas: λύω, λύεις, λύει, λύομεν, λύετε, λύουσι(ν). A forma lexical termina em -ω. Compare as terminações completas para leitura inicial; a análise histórica distingue tema, vogal temática e desinência, mas não se deve tomar cada vogal como desinência isolada. O ν móvel pode aparecer no fim de λύουσι(ν). Em ἔχομεν (ἔχω), a sequência -ομεν indica 1.ª plural do presente ativo do indicativo.', examples: [{ greek: 'ἔχομεν', sourceKind: 'nt', ref: '1 Jo 1:7', strongs: 'G2192', morphCode: 'V-PAI-1P', focus: 'Presente ativo indicativo, 1.ª plural', note: '«Temos»; o sujeito está na forma verbal.' }], table: { title: 'Paradigma didático: λύω', columns: ['Pessoa', 'Singular', 'Plural'], rows: [['1.ª', 'λύω · solto', 'λύομεν · soltamos'], ['2.ª', 'λύεις · soltas', 'λύετε · soltais'], ['3.ª', 'λύει · solta', 'λύουσι(ν) · soltam']], note: 'Formas paradigmáticas: não são apresentadas como citações bíblicas.' } },
        { id: 's3-eimi', title: '3 · εἰμί: ser, estar ou existir', bodyPt: 'O presente de **εἰμί** é irregular: εἰμί, εἶ, ἐστί(ν), ἐσμέν, ἐστέ, εἰσί(ν). Em 1 Jo 1:5, **ὁ θεὸς φῶς ἐστιν** tem sujeito articulado ὁ θεός e predicado φῶς: «Deus é luz». A cópula não é um objeto e o português escolhe «ser», «estar» ou «existir» conforme a construção. A presença ou ausência de ν final em algumas formas não muda a pessoa. A acentuação de formas enclíticas varia com a posição.', examples: [{ greek: 'ὁ θεὸς φῶς ἐστιν', sourceKind: 'nt', ref: '1 Jo 1:5', verseId: '1JN.1.5', focus: 'Sujeito + predicado + cópula', note: '«Deus é luz».' }], table: { title: 'Presente de εἰμί', columns: ['Pessoa', 'Singular', 'Plural'], rows: [['1.ª', 'εἰμί', 'ἐσμέν'], ['2.ª', 'εἶ', 'ἐστέ'], ['3.ª', 'ἐστί(ν)', 'εἰσί(ν)']] } },
        { id: 's4-context', title: '4 · Modo, aspeto e contexto', bodyPt: 'O presente frequentemente apresenta a situação de dentro, sem declarar por si só o seu início ou fim; em contexto pode descrever uma ação atual, habitual ou uma afirmação geral. Não traduza sempre por «estar a». Também não identifique o modo só por -μεν: em 1 Jo 1:7 **ἔχομεν** é indicativo, mas **ἐὰν … περιπατῶμεν** é subjuntivo presente após ἐάν; -μεν marca 1.ª plural em ambos. Verbos contraídos como περιπατέω e πλανάω serão estudados em detalhe noutra lição. O imperfeito também fica para a sequência.', examples: [{ greek: 'ἐὰν δὲ ἐν τῷ φωτὶ περιπατῶμεν', sourceKind: 'nt', ref: '1 Jo 1:7', verseId: '1JN.1.7', focus: 'ἐάν + subjuntivo', note: 'A condição não transforma περιπατῶμεν em indicativo.' }, { greek: 'ἁμαρτίαν οὐκ ἔχομεν', sourceKind: 'nt', ref: '1 Jo 1:8', verseId: '1JN.1.8', focus: 'Indicativo negado por οὐκ', note: '«Não temos pecado», dentro da hipótese que o autor está a discutir.' }] },
        { id: 's5-carta', title: '5 · ἀγαπῶ na saudação de 2 João', bodyPt: 'Em 2 Jo 1:1, **οὓς ἐγὼ ἀγαπῶ ἐν ἀληθείᾳ** inclui **ἀγαπῶ**, presente ativo do indicativo, 1.ª singular de ἀγαπάω: «eu amo». O pronome **ἐγώ** identifica e destaca quem ama; **οὓς** é o relativo no acusativo plural, objeto do verbo. O presente contraído de ἀγαπάω não deve ser formado pela simples substituição mecânica das terminações de λύω. O versículo continua no seguinte; as escolhas de tradução e o contexto requerem atenção. Este acréscimo e o paradigma da oficina estão em revisão.', examples: [{ greek: 'οὓς ἐγὼ ἀγαπῶ ἐν ἀληθείᾳ', sourceKind: 'nt', ref: '2 Jo 1:1', verseId: '2JN.1.1', focus: 'Presente ativo 1.ª singular', note: 'O corpus associa ἀγαπῶ a G25 e V-PAI-1S; οὓς é objeto do verbo.' }] },
      ],
      traps: [
        { id: 't1', competencyId: active, wrong: 'ἔχομεν significa «ele tem».', right: 'ἔχομεν é 1.ª plural: «temos».', why: 'A forma indica pessoa e número.', coachScript: 'Peça ao aluno que compare ἔχει e ἔχομεν, depois diga em voz alta quem é o sujeito de cada forma.' },
        { id: 't2', competencyId: eimi, wrong: 'φῶς é objeto direto de ἐστιν.', right: 'φῶς é predicado da cópula; ὁ θεός é sujeito.', why: 'εἰμί liga sujeito e predicado na construção.', coachScript: 'Sublinhe ὁ θεός e circule φῶς; pergunte se «é» está a agir sobre um objeto ou a ligar uma afirmação.' },
        { id: 't3', competencyId: context, wrong: 'Todo o presente significa necessariamente «está a».', right: 'O contexto decide entre leituras atuais, habituais ou gerais.', why: 'A forma não determina por si toda a interpretação temporal.', coachScript: 'Compare uma afirmação geral com uma ação em curso e peça ao aluno que explique por que o mesmo tempo não exige tradução idêntica.' },
        { id: 't4', competencyId: context, wrong: 'Toda a forma em -μεν é indicativo.', right: 'ἔχομεν é indicativo; περιπατῶμεν é subjuntivo em 1 Jo 1:7.', why: 'Pessoa/número e modo são dimensões diferentes.', coachScript: 'Peça que localize ἐάν e compare os dois verbos: ambos têm -μεν, mas a análise do modo exige observar a forma e o contexto.' },
      ],
    },
    voz_alta: { instructionsPt: 'Leia antes de ouvir. Compare pessoa e número e faça pausas por grupos de sentido.', items: [
      { id: 'v1', greek: 'λύω · λύεις · λύει · λύομεν · λύετε · λύουσιν', sourceKind: 'paradigm', focus: 'Presente ativo temático', competencyId: active, echoTip: 'Diga a pessoa em português depois de cada forma.' },
      { id: 'v2', greek: 'εἰμί · εἶ · ἐστί · ἐσμέν · ἐστέ · εἰσί', sourceKind: 'paradigm', focus: 'Presente de εἰμί', competencyId: eimi, echoTip: 'Alterne singular e plural.' },
      { id: 'v3', greek: 'κοινωνίαν ἔχομεν μετ’ ἀλλήλων', sourceKind: 'nt', ref: '1 Jo 1:7', verseId: '1JN.1.7', focus: 'Objeto e verbo', competencyId: active, echoTip: 'κοινωνίαν | ἔχομεν | μετ’ ἀλλήλων.' },
      { id: 'v4', greek: 'ὁ θεὸς φῶς ἐστιν', sourceKind: 'nt', ref: '1 Jo 1:5', verseId: '1JN.1.5', focus: 'Cópula', competencyId: eimi, echoTip: 'ὁ θεός | φῶς ἐστιν.' },
      { id: 'v5', greek: 'ἁμαρτίαν οὐκ ἔχομεν', sourceKind: 'nt', ref: '1 Jo 1:8', verseId: '1JN.1.8', focus: 'Negação contextual', competencyId: context, echoTip: 'ἁμαρτίαν | οὐκ ἔχομεν.' },
    ] },
    lexico: { band: 'Revisão frequente no NT · ≥35 ocorrências', items: [
      lemma('G1510','εἰμί',2456,'ser, estar, existir','1 Jo 1:5','ἐστιν',eimi), lemma('G2192','ἔχω',706,'ter, possuir','1 Jo 1:7','ἔχομεν',active),
      lemma('G1097','γινώσκω',221,'conhecer','1 Jo 2:3','γινώσκομεν',active), lemma('G3004','λέγω',2345,'dizer, falar','1 Jo 2:4','λέγων',context),
      lemma('G4105','πλανάω',39,'enganar, desviar','1 Jo 1:8','πλανῶμεν',context), lemma('G2316','θεός',1307,'Deus','1 Jo 1:5','ὁ θεός',eimi),
      lemma('G5457','φῶς',72,'luz','1 Jo 1:5','φῶς',eimi), lemma('G225','ἀλήθεια',109,'verdade','1 Jo 1:8','ἡ ἀλήθεια',context),
      lemma('G266','ἁμαρτία',172,'pecado','1 Jo 1:8','ἁμαρτίαν',context), lemma('G25','ἀγαπάω',143,'amar','1 Jo 4:7','ἀγαπῶμεν',context),
    ] },
    analise: { items: [
      parse('p1','λύω',['λύ','ω'],'Presente ativo indicativo, 1.ª singular',active), parse('p2','λύεις',['λύ','εις'],'Presente ativo indicativo, 2.ª singular',active),
      parse('p3','λύει',['λύ','ει'],'Presente ativo indicativo, 3.ª singular',active), parse('p4','λύομεν',['λύ','ομεν'],'Presente ativo indicativo, 1.ª plural',active),
      parse('p5','λύετε',['λύ','ετε'],'Presente ativo indicativo, 2.ª plural',active), parse('p6','λύουσιν',['λύ','ουσιν'],'Presente ativo indicativo, 3.ª plural',active),
      parse('p7','ἔχομεν',['ἔχ','ομεν'],'Presente ativo indicativo, 1.ª plural: temos',active), parse('p8','ἐσμέν',['ἐσ','μέν'],'Presente indicativo de εἰμί, 1.ª plural',eimi),
      parse('p9','ἐστέ',['ἐσ','τέ'],'Presente indicativo de εἰμί, 2.ª plural',eimi), parse('p10','ἐστιν',['ἐστ','ιν'],'Presente indicativo de εἰμί, 3.ª singular',eimi),
    ] },
    workbook: {
      grToPt: [
        { id: 'w1', verseId: '1JN.1.5', ref: '1 Jo 1:5', greek: 'ὁ θεὸς φῶς ἐστιν', taskPt: 'Traduza e identifique sujeito e predicado.', competencyId: eimi, hints: ['ὁ θεός é sujeito.', 'ἐστιν liga o sujeito ao predicado.'], rubric: [{id:'r1',labelPt:'Identifica Deus como sujeito',required:true},{id:'r2',labelPt:'Identifica luz como predicado',required:true},{id:'r3',labelPt:'Traduz a cópula',required:true}], referencePt: 'Deus é luz.', alternativesPt: [{text:'Deus é a luz.',whenValid:'Como tradução contextual, sem inferir que o grego tem artigo antes de φῶς.'}], commentaryPt: 'Não há objeto direto de ἐστιν.' },
        { id: 'w2', verseId: '1JN.1.7', ref: '1 Jo 1:7', greek: 'κοινωνίαν ἔχομεν μετ’ ἀλλήλων', taskPt: 'Traduza, identificando a pessoa verbal.', competencyId: active, hints: ['ἔχομεν indica nós.', 'μετ’ ἀλλήλων: uns com os outros.'], rubric: [{id:'r1',labelPt:'Traduz «temos»',required:true},{id:'r2',labelPt:'Reconhece comunhão como objeto',required:true},{id:'r3',labelPt:'Inclui a relação recíproca',required:true}], referencePt: 'Temos comunhão uns com os outros.', alternativesPt: [{text:'Temos participação mútua.',whenValid:'Se mantiver a relação recíproca do contexto.'}], commentaryPt: 'O sujeito «nós» está implícito na forma.' },
      ],
      ptToGr: [
        { id:'pg1',promptPt:'Escreva «Deus é luz» pela ordem de 1 Jo 1:5.',competencyId:eimi,hints:['Comece pelo artigo e θεός.','Conclua com φῶς e ἐστι(ν).'],acceptedForms:['ὁ θεὸς φῶς ἐστιν','ὁ θεὸς φῶς ἐστι'],referenceGreek:'ὁ θεὸς φῶς ἐστιν',commentaryPt:'O ν final é móvel; conserve acentos e espíritos.' },
        { id:'pg2',promptPt:'Escreva «temos comunhão» pela ordem de 1 Jo 1:7.',competencyId:active,hints:['Comece por κοινωνίαν.','Use ἔχομεν para «temos».'],acceptedForms:['κοινωνίαν ἔχομεν','ἔχομεν κοινωνίαν'],referenceGreek:'κοινωνίαν ἔχομεν',commentaryPt:'Ambas as ordens são aceites; a primeira segue a passagem.' },
      ],
      explainForm: [{ id:'ex1',promptPt:'Explique por que ἔχομεν e περιπατῶμεν não têm necessariamente o mesmo modo.',competencyId:context,trapId:'t4',hintPt:'Distinga a pessoa -μεν da construção com ἐάν.',requiredNotions:[{id:'n1',labelPt:'Identifica a 1.ª plural',required:true},{id:'n2',labelPt:'Reconhece ἔχομεν como indicativo',required:true},{id:'n3',labelPt:'Reconhece ἐάν + subjuntivo em περιπατῶμεν',required:true}],modelAnswerPt:'Ambas as formas referem a 1.ª pessoa plural, pelo final -μεν. Em 1 Jo 1:7, ἔχομεν é presente ativo do indicativo: «temos». Já περιπατῶμεν está numa condição introduzida por ἐάν e é presente ativo do subjuntivo. A pessoa e o modo são dimensões distintas: a semelhança da desinência não permite classificar o modo por si só.' }],
    },
    leitura: { track:'1jn',title:'1 João 1:5–8 · luz, comunhão e verdade',verseIds:['1JN.1.5','1JN.1.6','1JN.1.7','1JN.1.8'],rareWordThresholdFreq:30,preStudyStrongs:['G1510','G2192','G5457','G225'],
      chunks:[{id:'c1',verseId:'1JN.1.5',greek:'ὁ θεὸς φῶς ἐστιν',taskPt:'Identifique sujeito, predicado e verbo.',competencyId:eimi},{id:'c2',verseId:'1JN.1.7',greek:'κοινωνίαν ἔχομεν μετ’ ἀλλήλων',taskPt:'Descubra a pessoa do verbo e o objeto.',competencyId:active}],
      observations:[{id:'o1',verseId:'1JN.1.5',promptPt:'Selecione as três formas de εἰμί (a mesma forma repetida conta uma vez).',expectedTokens:['ἔστιν','ἐστιν'],feedbackPt:'O corpus apresenta ἔστιν e ἐστιν; a forma ἔστιν repete-se no versículo.',competencyId:eimi},{id:'o2',verseId:'1JN.1.7',promptPt:'Selecione o verbo indicativo «temos».',expectedTokens:['ἔχομεν'],feedbackPt:'ἔχομεν é presente ativo indicativo, 1.ª plural.',competencyId:active},{id:'o3',verseId:'1JN.1.7',promptPt:'Selecione o verbo da condição introduzida por ἐάν.',expectedTokens:['περιπατῶμεν'],feedbackPt:'περιπατῶμεν é subjuntivo presente; a pessoa é 1.ª plural.',competencyId:context}],
    },
    avaliacao: { passPct:80,competencyMasteryPct:80,items:[
      question('a1',active,'ἔχομεν é:', '1.ª plural do presente ativo indicativo','3.ª singular','Nome',0),
      question('a2',eimi,'Em ὁ θεὸς φῶς ἐστιν, φῶς é:', 'Predicado do sujeito','Objeto direto','Verbo',1),
      question('a3',context,'O presente exige sempre «estar a»?', 'Não; depende do contexto','Sim, sempre','Só em plural',2),
      question('a4',active,'λύετε é:', '2.ª plural do presente ativo','1.ª singular','3.ª plural',1),
      question('a5',eimi,'ἐσμέν significa:', 'somos / estamos','és / estás','são / estão',0),
      question('a6',context,'Em ἐὰν … περιπατῶμεν o modo é:', 'Subjuntivo','Indicativo','Imperativo',1),
      question('a7',active,'λύουσι(ν) indica:', '3.ª plural','2.ª singular','1.ª plural',2),
      question('a8',eimi,'ἐστι(ν) indica:', '3.ª singular','2.ª plural','1.ª singular',0),
      question('a9',context,'O final -μεν por si só:', 'Indica 1.ª plural, mas não determina sempre o modo','Prova sempre indicativo','Prova sempre imperativo',1),
      question('a10',active,'κοινωνίαν em κοινωνίαν ἔχομεν é:', 'Objeto acusativo','Sujeito nominativo','Cópula',2),
      question('a11',eimi,'εἶ pode traduzir-se:', 'tu és / estás','nós somos','eles são',0),
      question('a12',context,'Como interpretar o presente?', 'Examinando a frase e o contexto','Impondo sempre ação contínua','Ignorando o modo',1),
    ],remediationChecks:[
      question('rc1',active,'ἔχομεν é:', '1.ª plural','3.ª singular','2.ª plural',0),
      question('rc2',eimi,'Em ὁ θεὸς φῶς ἐστιν, φῶς é:', 'Predicado','Objeto','Verbo',1),
      question('rc3',context,'ἐὰν … περιπατῶμεν usa:', 'Subjuntivo','Só um nome','Imperativo',2),
    ] },
  },
};
