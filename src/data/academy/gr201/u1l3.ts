import type { AcademyAssessmentItem, AcademyLesson, AcademyParsingItem } from '../../../lib/academy/types';

const future = 'gr201.verb.future_active';
const context = 'gr201.verb.future_context';
const eimi = 'gr201.verb.eimi';
const imperfect = 'gr201.verb.imperfect_active';

function question(id: string, competencyId: string, promptPt: string, correct: string, wrong1: string, wrong2: string, correctIndex: number, feedbackPt: string): AcademyAssessmentItem {
  const options = [wrong1, wrong2]; options.splice(correctIndex, 0, correct);
  return { id, competencyId, promptPt, options, correctIndex, feedbackPt, remediation: { block: 'exposicao', actionPt: 'Compare o paradigma com as frases e volte a analisar a forma no contexto.' } };
}
function form(id: string, surface: string, segments: string[], answer: string, competencyId: string, note: string): AcademyParsingItem {
  return { id, surface, sourceKind: 'paradigm', kind: 'morphological', promptPt: 'Analise a forma na função indicada; fora de contexto pode haver homografias.',
    segments: segments.map((text, i) => ({ text, role: i === 0 ? 'início' : 'continuação', explanation: note })),
    question: 'Qual é a análise apresentada?', options: [answer, 'Imperfeito ativo, 2.ª singular', 'Substantivo no acusativo'], correctIndex: 0, answerSummaryPt: answer, competencyId };
}
const lemma = (strongs: string, word: string, freqNT: number, glossPt: string, exampleRef: string, exampleGreek: string, competencyId: string) => ({
  strongs, lemma: word, freqNT, glossPt, posPt: 'Lema frequente em contexto', phoneticNote: `Leia ${word} e compare com ${exampleGreek}.`, exampleRef, exampleGreek, competencyId,
});

/** Lição em validação; não esgota os tipos de futuro nem o sistema verbal. */
export const GR201_U1_L3: AcademyLesson = {
  schema: 'academy.v1', id: 'gr201-u1-l3', code: 'GR201 · 1.3', courseId: 'GR201', semester: 2,
  unitId: 'gr201-u1', unitTitle: 'Unidade 1 · Fundamentos do Verbo', unitIndex: 1, lessonIndex: 3,
  title: 'O futuro em contexto: formas e promessas',
  subtitle: 'Futuro ativo, futuro de εἰμί e formas médias em 1 João 3:1–4 e João 14:15–21.',
  status: 'model_for_review', anchorLabel: '1 Jo 3:1–4 · Jo 14:15–21',
  summaryWatchPt: 'O paradigma λύσω forma um futuro ativo regular com σ, mas λύσω também pode ser aoristo subjuntivo: é o contexto que esclarece. ἐσόμεθα e ὀψόμεθα são futuros com forma média, 1.ª plural; não se traduzem automaticamente como voz passiva. Em 1 Jo 3:2, νῦν e οὔπω ajudam a ler a tensão entre presente e futuro.',
  readingTrackHint: {bookOrder:62,chapter:3,label:'1 João 3 inteiro'},
  competencies: [future, context, eimi, imperfect],
  blocks: {
    objetivos: {
      estimatedMin: 45, prerequisites: ['GR201 · 1.1–1.2: presente, imperfeito, pessoa/número e εἰμί.', 'GR102: identificar sujeito, complementos e relativos.'],
      outcomes: ['Reconhecer o paradigma regular do futuro ativo de λύω.', 'Identificar o futuro de εἰμί e reconhecer forma média sem a traduzir automaticamente por passiva.', 'Distinguir o futuro de homografias pelo contexto.', 'Ler tempos e sujeitos em 1 João 3 e João 14 sem impor interpretação mecânica.'],
      strands: ['input','form','output','fluency'], companionRefs: [{work:'Mounce, Básico do Grego Bíblico',locator:'futuro ativo e médio do indicativo'}, {work:'Merkle & Plummer, Beginning with New Testament Greek',locator:'futuro e partes principais dos verbos'}],
      diagnosticPrompt: 'Em νῦν τέκνα θεοῦ ἐσμεν … τί ἐσόμεθα, o que muda entre as duas formas de εἰμί?',
    },
    exposicao: {
      sections: [
        {id:'s1',title:'1 · Presente e futuro: o agora e o ainda não',bodyPt:'Em 1 Jo 3:2, **νῦν τέκνα θεοῦ ἐσμεν** afirma «agora somos filhos de Deus». A sequência **οὔπω ἐφανερώθη τί ἐσόμεθα** distingue o que ainda não se manifestou daquilo que «seremos». O futuro **ἐσόμεθα** é 1.ª plural de εἰμί; o presente **ἐσμεν** tem a mesma pessoa e número. O texto constrói um contraste temporal, mas nenhuma forma isolada resolve todos os detalhes de interpretação da passagem.',examples:[{greek:'νῦν τέκνα θεοῦ ἐσμεν',sourceKind:'nt',ref:'1 Jo 3:2',verseId:'1JN.3.2',focus:'Presente de εἰμί',note:'«Agora somos filhos de Deus».'},{greek:'τί ἐσόμεθα',sourceKind:'nt',ref:'1 Jo 3:2',verseId:'1JN.3.2',focus:'Pergunta indireta com futuro',note:'«O que seremos».'}]},
        {id:'s2',title:'2 · Futuro ativo regular: λύσω',bodyPt:'No modelo didático λύω, o futuro ativo do indicativo é **λύσω, λύσεις, λύσει, λύσομεν, λύσετε, λύσουσι(ν)**. O marcador σ pertence ao tema do futuro neste paradigma; as terminações pessoais assemelham-se às do presente ativo. Compare λύομεν «soltamos» com λύσομεν «soltaremos». Não atribua σ a todos os futuros: verbos podem alterar o tema ou empregar outros padrões. O ν final em λύσουσι(ν) é móvel. Observe ainda que a forma isolada λύσω pode coincidir com o aoristo subjuntivo: não decida o modo sem contexto.',examples:[{greek:'τηρήσετε',sourceKind:'nt',ref:'Jo 14:15',strongs:'G5083',morphCode:'V-FAI-2P',focus:'Futuro ativo 2.ª plural',note:'«Guardareis»; a passagem regista futuro do indicativo.'}],table:{title:'λύω · futuro ativo do indicativo',columns:['Pessoa','Singular','Plural'],rows:[['1.ª','λύσω · soltarei','λύσομεν · soltaremos'],['2.ª','λύσεις · soltarás','λύσετε · soltareis'],['3.ª','λύσει · soltará','λύσουσι(ν) · soltarão']],note:'Paradigma didático; a forma λύσω pode ser homógrafa de outra análise.'}},
        {id:'s3',title:'3 · Futuro de εἰμί e formas médias',bodyPt:'O futuro de **εἰμί** usa formas com terminações médias: ἔσομαι, ἔσῃ (também ἔσει), ἔσται, ἐσόμεθα, ἔσεσθε, ἔσονται. Em 1 Jo 3:2, ἐσόμεθα é 1.ª plural, «seremos»; em Jo 14:17, ἔσται é 3.ª singular, «estará». Uma etiqueta morfológica média não obriga a traduzir «seremos feitos» ou qualquer passivo. A voz e os diferentes padrões lexicais serão aprofundados em lições futuras.',examples:[{greek:'ἐν ὑμῖν ἔσται',sourceKind:'nt',ref:'Jo 14:17',verseId:'JHN.14.17',focus:'Futuro de εἰμί 3.ª singular',note:'«Estará em vós».'}],table:{title:'εἰμί · futuro do indicativo',columns:['Pessoa','Singular','Plural'],rows:[['1.ª','ἔσομαι','ἐσόμεθα'],['2.ª','ἔσῃ / ἔσει','ἔσεσθε'],['3.ª','ἔσται','ἔσονται']],note:'Formas médias; tradução de εἰμί depende da construção.'}},
        {id:'s4',title:'4 · Irregularidade, contexto e leitura responsável',bodyPt:'Em 1 Jo 3:2, **ὀψόμεθα** é futuro com forma média de ὁράω, 1.ª plural, «veremos»; o tema não é simplesmente o do presente com σ acrescentado. Em Jo 14:16 **ἐρωτήσω** e **δώσει** são futuros ativos, mas pertencem a verbos com histórias morfológicas diferentes. Não deduza passividade de uma terminação média nem suponha que todo o futuro em -σω é automaticamente indicativo: um contexto como ἵνα pode introduzir subjuntivo. O contexto de cada frase é indispensável.',examples:[{greek:'ὀψόμεθα αὐτὸν καθώς ἐστιν',sourceKind:'nt',ref:'1 Jo 3:2',verseId:'1JN.3.2',focus:'Futuro de ὁράω e presente de εἰμί',note:'«Vê-lo-emos como ele é».'},{greek:'κἀγὼ ἐρωτήσω τὸν πατέρα',sourceKind:'nt',ref:'Jo 14:16',verseId:'JHN.14.16',focus:'Futuro ativo 1.ª singular',note:'«E eu pedirei ao Pai».'}]},
        {id:'s5',title:'5 · μένω: um futuro sem σ visível',bodyPt:'Em Jo 15:10, **μενεῖτε** é analisado no corpus como futuro ativo do indicativo de μένω, 2.ª plural: «permanecereis». Na mesma frase, **μένω** é presente ativo, 1.ª singular: «permaneço». Este futuro contraído contrasta com λύσω: não é necessário haver um σ visível em todos os futuros. Compare também o acento de μενεῖτε com o presente μένετε; consulte a frase e o léxico antes de escolher uma análise. O recorte de μένω na oficina é um modelo gerado em revisão, não uma garantia universal.',examples:[{greek:'μενεῖτε ἐν τῇ ἀγάπῃ μου',sourceKind:'nt',ref:'Jo 15:10',verseId:'JHN.15.10',strongs:'G3306',morphCode:'V-FAI-2P',focus:'Futuro ativo 2.ª plural',note:'«Permanecereis no meu amor».'},{greek:'καὶ μένω αὐτοῦ ἐν τῇ ἀγάπῃ',sourceKind:'nt',ref:'Jo 15:10',verseId:'JHN.15.10',strongs:'G3306',morphCode:'V-PAI-1S',focus:'Presente ativo 1.ª singular',note:'«E permaneço no seu amor».'}]},
        {id:'s6',title:'6 · A verdade e o futuro em 2 João',bodyPt:'Em 2 Jo 1:2, **τὴν ἀλήθειαν τὴν μένουσαν ἐν ἡμῖν** diz «a verdade que permanece em nós»: **μένουσαν** é particípio presente ativo, acusativo feminino singular, em concordância com ἀλήθειαν. É uma primeira observação contextual, não um paradigma completo dos particípios. Depois, **μεθ’ ἡμῶν ἔσται** emprega o futuro de εἰμί, 3.ª singular: «estará connosco». No versículo 3, ἔσται reaparece com χάρις, ἔλεος e εἰρήνη: uma tradução natural pode usar «estarão» em português. A forma média de εἰμί não exige sentido passivo; a concordância e a tradução devem ser examinadas no contexto. Conteúdo em revisão.',examples:[{greek:'τὴν ἀλήθειαν τὴν μένουσαν ἐν ἡμῖν',sourceKind:'nt',ref:'2 Jo 1:2',verseId:'2JN.1.2',focus:'Particípio ligado à verdade',note:'A forma μένουσαν é V-PAP-ASF no corpus.'},{greek:'καὶ μεθ’ ἡμῶν ἔσται εἰς τὸν αἰῶνα',sourceKind:'nt',ref:'2 Jo 1:2',verseId:'2JN.1.2',focus:'Futuro de εἰμί',note:'ἔσται: V-FMI-3S, «estará».'},{greek:'ἔσται μεθ’ ἡμῶν χάρις ἔλεος εἰρήνη',sourceKind:'nt',ref:'2 Jo 1:3',verseId:'2JN.1.3',focus:'Saudação com verbo singular',note:'A tradução portuguesa pode acomodar os três nomes com verbo plural.'}]},
      ],
      traps: [
        {id:'t1',competencyId:future,wrong:'Todo o futuro é formado acrescentando σ diretamente ao tema do presente.',right:'λύσω é um modelo regular; existem futuros irregulares e outros padrões.',why:'Os temas e processos de formação variam entre verbos.',coachScript:'Compare λύσω com ὀψόμεθα de ὁράω e peça ao aluno para verificar cada lema antes de generalizar.'},
        {id:'t2',competencyId:eimi,wrong:'ἐσόμεθα significa necessariamente «seremos feitos».',right:'É futuro de εἰμί com forma média; em 1 Jo 3:2 significa «seremos».',why:'A forma média não impõe tradução passiva.',coachScript:'Peça que leia toda a pergunta τί ἐσόμεθα e distinga a etiqueta de voz da tradução natural de εἰμί.'},
        {id:'t3',competencyId:context,wrong:'λύσω é sempre futuro indicativo.',right:'Pode também ser aoristo subjuntivo; o contexto distingue.',why:'Homografias exigem atenção à construção.',coachScript:'Apresente uma frase declarativa futura e uma subordinada com ἵνα e peça que identifique a função antes de classificar.'},
        {id:'t4',competencyId:imperfect,wrong:'ἦν é futuro de εἰμί.',right:'ἦν é forma do imperfeito; ἔσται é futuro de 3.ª singular.',why:'Tempos diferentes empregam formas diferentes.',coachScript:'Coloque ἦν, ἐστιν e ἔσται em três cartões e peça passado, presente e futuro em contexto.'},
      ],
    },
    voz_alta:{instructionsPt:'Leia primeiro e compare os verbos por pessoa e número; depois ouça.',items:[
      {id:'v1',greek:'λύσω · λύσεις · λύσει · λύσομεν · λύσετε · λύσουσιν',sourceKind:'paradigm',focus:'Futuro ativo regular',competencyId:future,echoTip:'Leia cada pessoa e diga a tradução possível.'},
      {id:'v2',greek:'ἔσομαι · ἔσῃ · ἔσται · ἐσόμεθα · ἔσεσθε · ἔσονται',sourceKind:'paradigm',focus:'Futuro de εἰμί',competencyId:eimi,echoTip:'Reconheça as formas médias sem as traduzir como passivas.'},
      {id:'v3',greek:'νῦν τέκνα θεοῦ ἐσμεν',sourceKind:'nt',ref:'1 Jo 3:2',verseId:'1JN.3.2',focus:'Presente',competencyId:eimi,echoTip:'νῦν | τέκνα θεοῦ | ἐσμεν.'},
      {id:'v4',greek:'ὅμοιοι αὐτῷ ἐσόμεθα',sourceKind:'nt',ref:'1 Jo 3:2',verseId:'1JN.3.2',focus:'Futuro',competencyId:eimi,echoTip:'ὅμοιοι αὐτῷ | ἐσόμεθα.'},
      {id:'v5',greek:'ὀψόμεθα αὐτὸν καθώς ἐστιν',sourceKind:'nt',ref:'1 Jo 3:2',verseId:'1JN.3.2',focus:'Futuro e presente',competencyId:context,echoTip:'ὀψόμεθα αὐτόν | καθώς ἐστιν.'},
    ]},
    lexico:{band:'Revisão frequente no NT · ≥35 ocorrências',items:[
      lemma('G1510','εἰμί',2456,'ser, estar, existir','1 Jo 3:2','ἐσόμεθα',eimi), lemma('G3708','ὁράω',476,'ver, contemplar','1 Jo 3:2','ὀψόμεθα',context),
      lemma('G25','ἀγαπάω',143,'amar','Jo 14:21','ἀγαπήσω',future), lemma('G5083','τηρέω',71,'guardar, observar','Jo 14:15','τηρήσετε',future),
      lemma('G1325','δίδωμι',415,'dar, conceder','Jo 14:16','δώσει',future), lemma('G2065','ἐρωτάω',62,'pedir, perguntar','Jo 14:16','ἐρωτήσω',future),
      lemma('G225','ἀλήθεια',109,'verdade','Jo 14:17','ἀληθείας',context), lemma('G5043','τέκνον',99,'filho, criança','1 Jo 3:2','τέκνα',eimi),
      lemma('G3962','πατήρ',414,'pai','Jo 14:16','πατέρα',context), lemma('G2316','θεός',1307,'Deus','1 Jo 3:2','θεοῦ',context),
    ]},
    analise:{items:[
      form('p1','λύσω',['λύ','σω'],'No paradigma futuro: 1.ª singular; isolado também pode ser aoristo subjuntivo',future,'No paradigma futuro, σ integra o tema; a forma isolada é ambígua.'),
      form('p2','λύσεις',['λύ','σεις'],'Futuro ativo indicativo: 2.ª singular',future,'Tema de futuro e final de 2.ª singular.'),
      form('p3','λύσει',['λύ','σει'],'Futuro ativo indicativo: 3.ª singular',future,'Tema de futuro e final de 3.ª singular.'),
      form('p4','λύσομεν',['λύ','σομεν'],'Futuro ativo indicativo: 1.ª plural',future,'Compare λύομεν com λύσομεν.'),
      form('p5','λύσετε',['λύ','σετε'],'Futuro ativo indicativo: 2.ª plural',future,'Compare a pessoa e o marcador σ.'),
      form('p6','λύσουσιν',['λύ','σουσιν'],'Futuro ativo indicativo: 3.ª plural',future,'A forma pode incluir ν móvel.'),
      form('p7','ἐσόμεθα',['ἐσόμεθα'],'Futuro de εἰμί: 1.ª plural',eimi,'Forma irregular de εἰμί; terminações médias não impõem passivo.'),
      form('p8','ἔσται',['ἔσται'],'Futuro de εἰμί: 3.ª singular',eimi,'Reconheça a forma como um todo.'),
      form('p9','ὀψόμεθα',['ὀψόμεθα'],'Futuro de ὁράω: 1.ª plural, forma média',context,'O tema difere do presente; interprete pelo contexto.'),
      form('p10','ἔλυον',['ἔ','λυ','ον'],'Imperfeito: 1.ª singular ou 3.ª plural',imperfect,'O contexto identifica a pessoa.'),
    ]},
    workbook:{
      grToPt:[
        {id:'w1',verseId:'1JN.3.2',ref:'1 Jo 3:2',greek:'ὅμοιοι αὐτῷ ἐσόμεθα',taskPt:'Traduza e indique pessoa e número.',competencyId:eimi,hints:['ὅμοιοι indica semelhança.','ἐσόμεθα corresponde a «seremos».'],rubric:[{id:'r1',labelPt:'Traduz a semelhança',required:true},{id:'r2',labelPt:'Inclui «a ele»',required:true},{id:'r3',labelPt:'Traduz «seremos» na 1.ª plural',required:true}],referencePt:'Seremos semelhantes a ele.',alternativesPt:[{text:'Nós seremos como ele.',whenValid:'Se a ideia de semelhança e o referente se mantiverem.'}],commentaryPt:'A forma média de εἰμί não é automaticamente passiva.'},
        {id:'w2',verseId:'1JN.3.2',ref:'1 Jo 3:2',greek:'ὀψόμεθα αὐτὸν καθώς ἐστιν',taskPt:'Traduza, distinguindo os dois tempos verbais.',competencyId:context,hints:['ὀψόμεθα: veremos.','καθώς ἐστιν: como ele é.'],rubric:[{id:'r1',labelPt:'Traduz o futuro «veremos»',required:true},{id:'r2',labelPt:'Inclui o objeto «a ele»',required:true},{id:'r3',labelPt:'Distingue o presente «é»',required:true}],referencePt:'Vê-lo-emos como ele é.',alternativesPt:[{text:'Nós o veremos tal como ele é.',whenValid:'Mantendo objeto, futuro e comparação.'}],commentaryPt:'ὀψόμεθα tem forma média, mas traduz-se naturalmente por «veremos».'},
      ],
      ptToGr:[
        {id:'pg1',promptPt:'Escreva «seremos semelhantes a ele» na ordem de 1 Jo 3:2.',competencyId:eimi,hints:['Comece por ὅμοιοι αὐτῷ.','Conclua com ἐσόμεθα.'],acceptedForms:['ὅμοιοι αὐτῷ ἐσόμεθα','ὅμοιοι αὐτῷ ἐσόμεθα.'],referenceGreek:'ὅμοιοι αὐτῷ ἐσόμεθα',commentaryPt:'O dativo αὐτῷ acompanha ὅμοιοι.'},
        {id:'pg2',promptPt:'Escreva «não vos deixarei órfãos» como em Jo 14:18.',competencyId:future,hints:['Comece pela negação οὐκ.','Use ἀφήσω ὑμᾶς ὀρφανούς.'],acceptedForms:['οὐκ ἀφήσω ὑμᾶς ὀρφανούς','Οὐκ ἀφήσω ὑμᾶς ὀρφανούς'],referenceGreek:'οὐκ ἀφήσω ὑμᾶς ὀρφανούς',commentaryPt:'A segunda forma reproduz a maiúscula do início do versículo.'},
      ],
      explainForm:[{id:'ex1',promptPt:'Explique por que ἐσόμεθα não deve ser traduzido mecanicamente por um passivo.',competencyId:eimi,trapId:'t2',hintPt:'Diferencie forma morfológica e sentido de εἰμί.',requiredNotions:[{id:'n1',labelPt:'Identifica o futuro de εἰμί',required:true},{id:'n2',labelPt:'Identifica 1.ª plural e forma média',required:true},{id:'n3',labelPt:'Traduz no contexto sem impor passivo',required:true}],modelAnswerPt:'ἐσόμεθα é futuro do indicativo de εἰμί, na 1.ª pessoa plural, com forma morfológica média. Em 1 Jo 3:2, a construção ὅμοιοι αὐτῷ ἐσόμεθα significa «seremos semelhantes a ele». A etiqueta de forma média não exige uma tradução passiva: é necessário considerar o verbo, a frase e o contexto antes de escolher como expressar o sentido em português.'}],
    },
    leitura:{track:'1jn',title:'1 João 3:1–4 · agora e o que seremos',verseIds:['1JN.3.1','1JN.3.2','1JN.3.3','1JN.3.4'],rareWordThresholdFreq:30,preStudyStrongs:['G1510','G3708','G5043','G2316'],
      chunks:[{id:'c1',verseId:'1JN.3.2',greek:'νῦν τέκνα θεοῦ ἐσμεν',taskPt:'Identifique o presente e o marcador temporal.',competencyId:eimi},{id:'c2',verseId:'1JN.3.2',greek:'ὅμοιοι αὐτῷ ἐσόμεθα',taskPt:'Identifique o futuro e o dativo de semelhança.',competencyId:eimi},{id:'c3',verseId:'1JN.3.2',greek:'ὀψόμεθα αὐτὸν καθώς ἐστιν',taskPt:'Distinga futuro e presente na mesma frase.',competencyId:context}],
      observations:[{id:'o1',verseId:'1JN.3.2',promptPt:'Selecione o presente «somos» e o futuro «seremos».',expectedTokens:['ἐσμεν','ἐσόμεθα'],feedbackPt:'Ambos são 1.ª plural de εἰμί, em tempos diferentes; ἐσόμεθα repete-se.',competencyId:eimi},{id:'o2',verseId:'1JN.3.2',promptPt:'Selecione o futuro «veremos».',expectedTokens:['ὀψόμεθα'],feedbackPt:'ὀψόμεθα é futuro de ὁράω, 1.ª plural, com forma média.',competencyId:context},{id:'o3',verseId:'1JN.3.2',promptPt:'Selecione o advérbio «agora».',expectedTokens:['νῦν'],feedbackPt:'νῦν ajuda a ler o contraste presente/futuro.',competencyId:context}],
    },
    avaliacao:{passPct:80,competencyMasteryPct:80,items:[
      question('a1',future,'No paradigma de λύω, λύσομεν é:','Futuro ativo, 1.ª plural','Imperfeito, 3.ª singular','Nome plural',0,'λύσομεν é futuro ativo indicativo, 1.ª plural.'),
      question('a2',eimi,'ἐσόμεθα em 1 Jo 3:2 é:','Futuro de εἰμί, 1.ª plural','Presente, 2.ª singular','Imperfeito, 3.ª plural',1,'A forma traduz-se naturalmente por «seremos».'),
      question('a3',context,'A forma isolada λύσω é sempre futuro indicativo?','Não; pode ser aoristo subjuntivo','Sim, sempre','Só pode ser substantivo',2,'A construção e o contexto resolvem a homografia.'),
      question('a4',imperfect,'ἔλυον pode ser:','Imperfeito, 1.ª singular ou 3.ª plural','Futuro, 2.ª plural','Só presente',0,'A pessoa depende do contexto.'),
      question('a5',future,'τηρήσετε em Jo 14:15 é:','Futuro ativo, 2.ª plural','Presente, 1.ª singular','Particípio',1,'O corpus identifica V-FAI-2P.'),
      question('a6',eimi,'ἔσται é:','Futuro de εἰμί, 3.ª singular','Imperfeito de λύω','Presente, 1.ª plural',2,'ἔσται pode significar «será / estará» conforme o contexto.'),
      question('a7',context,'ὀψόμεθα em 1 Jo 3:2 significa:','Veremos','Fomos vistos','Eles viam',0,'É futuro de ὁράω com forma média e sentido ativo no contexto.'),
      question('a8',imperfect,'ἦν em 1 Jo 1:1 é:','Imperfeito de εἰμί, 3.ª singular','Futuro, 2.ª plural','Infinitivo',1,'O relativo Ὃ é o sujeito da oração.'),
      question('a9',future,'O σ de λύσω:','Caracteriza este tema futuro regular','Surge obrigatoriamente em todos os futuros','É um artigo',2,'O padrão regular não esgota os futuros gregos.'),
      question('a10',eimi,'O futuro de εἰμί tem formas:','Com terminações médias, sem tradução passiva obrigatória','Exclusivamente passivas em português','Idênticas ao imperfeito',0,'Forma média e sentido passivo não são equivalentes automáticos.'),
      question('a11',context,'Qual a relação entre ἐσμεν e ἐσόμεθα em 1 Jo 3:2?','Presente e futuro, ambos 1.ª plural','Ambos imperfeito','Singular e plural do mesmo tempo',1,'νῦν e οὔπω ajudam a compreender o contraste.'),
      question('a12',imperfect,'ἐδίδασκεν em Mc 1:21 é:','Imperfeito ativo, 3.ª singular','Futuro, 1.ª plural','Nome',2,'O corpus identifica V-IAI-3S.'),
    ],remediationChecks:[
      question('rc1',future,'λύσομεν é:','Futuro ativo, 1.ª plural','Imperfeito, 3.ª singular','Nome',0,'O paradigma distingue λύσομεν de λύομεν.'),
      question('rc2',eimi,'ἐσόμεθα em 1 Jo 3:2 é:','Futuro de εἰμί, 1.ª plural','Futuro, 2.ª singular','Imperfeito',1,'A forma é média e traduz-se «seremos» no contexto.'),
      question('rc3',context,'λύσω isolado tem análise única?','Não; pode ter outra análise conforme o contexto','Sim, sempre futuro','É sempre um nome',2,'Aoristo subjuntivo pode ter a mesma forma.'),
      question('rc4',imperfect,'ἔλυον pode ser:','1.ª singular ou 3.ª plural','Só 2.ª singular','Só futuro',0,'O contexto desambigua a pessoa.'),
    ]},
  },
};
