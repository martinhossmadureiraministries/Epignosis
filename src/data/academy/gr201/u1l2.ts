import type { AcademyAssessmentItem, AcademyLesson, AcademyParsingItem } from '../../../lib/academy/types';

const imperfect = 'gr201.verb.imperfect_active';
const past = 'gr201.verb.past_context';
const eimi = 'gr201.verb.eimi';
const present = 'gr201.verb.present_active';

function question(id: string, competencyId: string, promptPt: string, correct: string, wrong1: string, wrong2: string, correctIndex: number, feedbackPt: string): AcademyAssessmentItem {
  const options = [wrong1, wrong2]; options.splice(correctIndex, 0, correct);
  return { id, competencyId, promptPt, options, correctIndex, feedbackPt, remediation: { block: 'exposicao', actionPt: 'Reveja o paradigma e interprete a forma na passagem.' } };
}
function form(id: string, surface: string, segments: string[], answer: string, competencyId: string, note: string): AcademyParsingItem {
  return { id, surface, sourceKind: 'paradigm', kind: 'morphological', promptPt: 'Reconheça a forma e interprete-a no paradigma apresentado.',
    segments: segments.map((text, i) => ({ text, role: i === 0 ? 'início' : 'continuação', explanation: note })),
    question: 'Qual a melhor análise?', options: [answer, 'Presente ativo, 2.ª singular', 'Substantivo acusativo'], correctIndex: 0,
    answerSummaryPt: answer, competencyId };
}
const lemma = (strongs: string, word: string, freqNT: number, glossPt: string, exampleRef: string, exampleGreek: string, competencyId: string) => ({
  strongs, lemma: word, freqNT, glossPt, posPt: 'Lema frequente em contexto', phoneticNote: `Leia ${word} e compare com ${exampleGreek}.`, exampleRef, exampleGreek, competencyId,
});

export const GR201_U1_L2: AcademyLesson = {
  schema: 'academy.v1', id: 'gr201-u1-l2', code: 'GR201 · 1.2', courseId: 'GR201', semester: 2,
  unitId: 'gr201-u1', unitTitle: 'Unidade 1 · Fundamentos do Verbo', unitIndex: 1, lessonIndex: 2,
  title: 'O passado em perspetiva: imperfeito e εἰμί',
  subtitle: 'Aumento, terminações e função narrativa em 1 João 1:1–4 e Marcos 1:21–22.',
  status: 'model_for_review', anchorLabel: '1 Jo 1:1–4 · Mc 1:21–22',
  summaryWatchPt: 'ἔλυον pode ser 1.ª singular ou 3.ª plural; o contexto decide. ἦν pode ser 1.ª ou 3.ª singular e em 1 Jo 1:1 é 3.ª singular. O imperfeito apresenta uma situação passada numa perspetiva interna sem garantir, por si só, repetição ou duração sem fim.',
  readingTrackHint: {bookOrder:62,chapter:1,label:'1 João 1 inteiro'},
  competencies: [imperfect, past, eimi, present],
  blocks: {
    objetivos: {
      estimatedMin: 45, prerequisites: ['GR201 · 1.1: presente ativo, pessoa/número e εἰμί.', 'GR102: reconhecer sujeito e grupo nominal.'],
      outcomes: ['Reconhecer o paradigma do imperfeito ativo de λύω e o aumento silábico.', 'Identificar a ambiguidade ἔλυον e contextualizar ἦν.', 'Comparar imperfeito e presente sem impor uma tradução automática.', 'Analisar ἦν em 1 João e ἐδίδασκεν em Marcos.'],
      strands: ['input','form','output','fluency'], companionRefs: [{work:'Mounce, Básico do Grego Bíblico',locator:'imperfeito do indicativo e aumento'}, {work:'Merkle & Plummer, Beginning with New Testament Greek',locator:'imperfeito de εἰμί e de verbos temáticos'}],
      diagnosticPrompt: 'Em Ὃ ἦν ἀπ’ ἀρχῆς, como reconhece a forma passada e qual é o seu sujeito?',
    },
    exposicao: {
      sections: [
        {id:'s1',title:'1 · Presente e imperfeito em contexto',bodyPt:'Na lição anterior, **ἐστιν** pode significar «é» ou «está». Em 1 Jo 1:1, **ἦν** é imperfeito do indicativo de εἰμί e, na frase relativa Ὃ ἦν ἀπ’ ἀρχῆς, funciona na 3.ª singular: «o que era / existia desde o princípio». O pronome relativo Ὃ é sujeito da oração. A forma isolada ἦν pode também ser 1.ª singular; neste trecho a construção identifica a 3.ª singular. Compare o tempo verbal sem transformar por si só o imperfeito numa explicação completa da teologia do texto.',examples:[{greek:'Ὃ ἦν ἀπ’ ἀρχῆς',sourceKind:'nt',ref:'1 Jo 1:1',verseId:'1JN.1.1',focus:'Relativo sujeito + imperfeito',note:'«O que existia desde o princípio».'}]},
        {id:'s2',title:'2 · Aumento e paradigma temático',bodyPt:'O imperfeito do indicativo de λύω apresenta normalmente aumento silábico **ἐ-** antes de tema iniciado por consoante: ἔλυον, ἔλυες, ἔλυε(ν), ἐλύομεν, ἐλύετε, ἔλυον. O final -ον aparece tanto na 1.ª singular como na 3.ª plural: a pessoa depende do contexto. O acento muda conforme a forma e o ν final pode ser móvel. O aumento não é uma regra universal para qualquer verbo: formas iniciadas por vogal podem exibir aumento temporal, e compostos/irregulares exigem atenção própria.',examples:[{greek:'ἐδίδασκεν',sourceKind:'nt',ref:'Mc 1:21',strongs:'G1321',morphCode:'V-IAI-3S',focus:'Aumento + tema διδασκ- + final',note:'«Ensinava»; o corpus regista imperfeito ativo, 3.ª singular.'}],table:{title:'λύω · imperfeito ativo do indicativo',columns:['Pessoa','Singular','Plural'],rows:[['1.ª','ἔλυον · eu soltava','ἐλύομεν · nós soltávamos'],['2.ª','ἔλυες · tu soltavas','ἐλύετε · vós soltáveis'],['3.ª','ἔλυε(ν) · ele/ela soltava','ἔλυον · eles/elas soltavam']],note:'Paradigma didático. As traduções são possibilidades, não regras únicas.'}},
        {id:'s3',title:'3 · Imperfeito de εἰμί',bodyPt:'O imperfeito de εἰμί tem formas próprias: ἤμην, ἦς, ἦν, ἦμεν, ἦτε, ἦσαν. Podem ocorrer variantes; ἦν é frequentemente 3.ª singular, mas também pode ser 1.ª singular. Em 1 Jo 1:2, o antecedente vida determina a concordância na relativa **ἥτις ἦν πρὸς τὸν πατέρα**. Compare com 1 Jo 1:5 **ὁ θεὸς φῶς ἐστιν**: uma forma passada e uma presente de εἰμί, ambas analisadas dentro da sua oração.',examples:[{greek:'ἥτις ἦν πρὸς τὸν πατέρα',sourceKind:'nt',ref:'1 Jo 1:2',verseId:'1JN.1.2',focus:'Relativa com ἦν',note:'«A qual estava junto do Pai».'}],table:{title:'εἰμί · imperfeito do indicativo',columns:['Pessoa','Singular','Plural'],rows:[['1.ª','ἤμην (também ἦν)','ἦμεν'],['2.ª','ἦς','ἦτε'],['3.ª','ἦν','ἦσαν']],note:'O contexto desambigua ἦν; podem ocorrer variantes.'}},
        {id:'s4',title:'4 · Aspeto e narrativa sem automatismos',bodyPt:'O imperfeito situa, em geral, uma situação no passado e apresenta-a a partir do seu desenvolvimento ou enquadramento interno. Consoante o contexto pode indicar pano de fundo, continuidade, repetição ou outra nuance: a forma, por si só, não prova «sempre» nem «sem interrupção». Em Mc 1:21 **ἐδίδασκεν** apresenta a atividade de ensinar; em 1:22 **ἦν διδάσκων** combina imperfeito de εἰμί com particípio presente, construção perifrástica que descreve a atividade. A reação ἐξεπλήσσοντο é imperfeito passivo na análise do corpus; voz e particípios serão aprofundados adiante.',examples:[{greek:'ἦν γὰρ διδάσκων αὐτοὺς',sourceKind:'nt',ref:'Mc 1:22',verseId:'MRK.1.22',focus:'εἰμί no imperfeito + particípio',note:'«Pois ensinava-os»; não confundir particípio com verbo finito.'}]},
        {id:'s5-1joao',title:'5 · Do imperfeito ao perfeito no prólogo',bodyPt:'Em 1 Jo 1:1, **Ὃ ἦν ἀπ’ ἀρχῆς** usa o imperfeito de εἰμί; logo depois, **ὃ ἀκηκόαμεν** usa o perfeito ativo do indicativo, 1.ª plural de ἀκούω. O v. 3 retoma **ἑωράκαμεν καὶ ἀκηκόαμεν**, duas formas perfeitas, e prossegue com ἀπαγγέλλομεν, presente do indicativo. O v. 10 contém outro perfeito, ἡμαρτήκαμεν. Não reduza o perfeito a «passado concluído» nem deduza automaticamente duração; interprete a forma e o contraste na frase. Este é um primeiro contacto, não um paradigma completo do perfeito. Em revisão.',examples:[{greek:'Ὃ ἦν ἀπ’ ἀρχῆς',sourceKind:'nt',ref:'1 Jo 1:1',verseId:'1JN.1.1',focus:'Imperfeito de εἰμί',note:'ἦν: V-IAI-3S no corpus.'},{greek:'ὃ ἀκηκόαμεν',sourceKind:'nt',ref:'1 Jo 1:1',verseId:'1JN.1.1',focus:'Perfeito de ἀκούω',note:'ἀκηκόαμεν: V-XAI-1P no corpus.'},{greek:'οὐχ ἡμαρτήκαμεν',sourceKind:'nt',ref:'1 Jo 1:10',verseId:'1JN.1.10',focus:'Perfeito em oração dependente',note:'ἡμαρτήκαμεν: V-XAI-1P no corpus.'}]},
        {id:'s6-1joao',title:'6 · Conhecer e ter: presente, perfeito e imperfeito',bodyPt:'Em 1 Jo 2:3, **γινώσκομεν ὅτι ἐγνώκαμεν αὐτόν** combina presente e perfeito de γινώσκω, ambos 1.ª plural. Traduza conforme o contexto; o nome perfeito não obriga a uma única forma portuguesa nem define sozinho duração. No v. 7, **εἴχετε** é imperfeito de ἔχω, 2.ª plural, contrastando com o presente ἔχομεν em 2:1. Estes contrastes são introdutórios, sem paradigma completo do perfeito. Em revisão.',examples:[{greek:'γινώσκομεν ὅτι ἐγνώκαμεν αὐτόν',sourceKind:'nt',ref:'1 Jo 2:3',verseId:'1JN.2.3',focus:'Presente e perfeito',note:'γινώσκομεν: V-PAI-1P; ἐγνώκαμεν: V-XAI-1P.'},{greek:'ἣν εἴχετε ἀπ’ ἀρχῆς',sourceKind:'nt',ref:'1 Jo 2:7',verseId:'1JN.2.7',focus:'Imperfeito de ἔχω',note:'εἴχετε: V-IAI-2P.'}]},
      ],
      traps: [
        {id:'t1',competencyId:imperfect,wrong:'ἔλυον é sempre 1.ª singular.',right:'Pode ser 1.ª singular ou 3.ª plural.',why:'As duas pessoas têm a mesma forma neste paradigma.',coachScript:'Peça que recite o paradigma e depois procure o sujeito ou a referência anterior que resolve a pessoa na frase.'},
        {id:'t2',competencyId:past,wrong:'O imperfeito prova que a ação nunca terminou.',right:'O imperfeito não informa por si só se a ação terminou.',why:'Perspetiva verbal e duração real são questões distintas.',coachScript:'Compare uma descrição passada com um evento posterior e pergunte que conclusão sobre o fim depende do contexto.'},
        {id:'t3',competencyId:eimi,wrong:'ἦν é necessariamente 3.ª singular em todas as frases.',right:'Pode ser 1.ª ou 3.ª singular; aqui é 3.ª.',why:'As formas podem coincidir e a oração resolve a pessoa.',coachScript:'Mostre o relativo Ὃ em 1 Jo 1:1 e peça a identificação do sujeito, antes de determinar a pessoa verbal.'},
        {id:'t4',competencyId:imperfect,wrong:'Todo o verbo no passado tem obrigatoriamente um prefixo ἐ- visível.',right:'O aumento varia com a forma verbal; há vogais iniciais e compostos.',why:'O aumento silábico em consoante não esgota o sistema.',coachScript:'Compare ἔλυον com ἦν e pergunte por que não se deve procurar mecanicamente a mesma sequência em todo o verbo.'},
      ],
    },
    voz_alta:{instructionsPt:'Leia primeiro; identifique pessoa e contexto antes de ouvir.',items:[
      {id:'v1',greek:'ἔλυον · ἔλυες · ἔλυεν · ἐλύομεν · ἐλύετε · ἔλυον',sourceKind:'paradigm',focus:'Paradigma de λύω',competencyId:imperfect,echoTip:'A primeira e a última formas são iguais; diga as duas pessoas.'},
      {id:'v2',greek:'ἤμην · ἦς · ἦν · ἦμεν · ἦτε · ἦσαν',sourceKind:'paradigm',focus:'Imperfeito de εἰμί',competencyId:eimi,echoTip:'Associe cada forma à pessoa.'},
      {id:'v3',greek:'Ὃ ἦν ἀπ’ ἀρχῆς',sourceKind:'nt',ref:'1 Jo 1:1',verseId:'1JN.1.1',focus:'Relativo e ἦν',competencyId:eimi,echoTip:'Leia como um grupo de sentido.'},
      {id:'v4',greek:'ἥτις ἦν πρὸς τὸν πατέρα',sourceKind:'nt',ref:'1 Jo 1:2',verseId:'1JN.1.2',focus:'Relativa e relação',competencyId:past,echoTip:'ἥτις ἦν | πρὸς τὸν πατέρα.'},
      {id:'v5',greek:'ἦν γὰρ διδάσκων αὐτοὺς',sourceKind:'nt',ref:'Mc 1:22',verseId:'MRK.1.22',focus:'Perífrase narrativa',competencyId:past,echoTip:'ἦν γὰρ | διδάσκων αὐτούς.'},
    ]},
    lexico:{band:'Revisão frequente no NT · ≥35 ocorrências',items:[
      lemma('G1510','εἰμί',2456,'ser, estar, existir','1 Jo 1:1','ἦν',eimi), lemma('G2222','ζωή',135,'vida','1 Jo 1:2','ἡ ζωὴ',past),
      lemma('G3056','λόγος',330,'palavra, mensagem','1 Jo 1:1','λόγου',past), lemma('G3962','πατήρ',414,'pai','1 Jo 1:2','πατέρα',past),
      lemma('G2192','ἔχω',706,'ter, possuir','1 Jo 1:7','ἔχομεν',present), lemma('G3004','λέγω',2345,'dizer, falar','Mc 1:37','λέγουσιν',present),
      lemma('G1097','γινώσκω',221,'conhecer','1 Jo 2:3','γινώσκομεν',present), lemma('G1125','γράφω',190,'escrever','1 Jo 1:4','γράφομεν',present),
      lemma('G1321','διδάσκω',96,'ensinar','Mc 1:21','ἐδίδασκεν',imperfect), lemma('G5342','φέρω',66,'trazer, levar','Mc 1:32','ἔφερον',imperfect),
    ]},
    analise:{items:[
      form('p1','ἔλυον',['ἔ','λυ','ον'],'Imperfeito ativo: 1.ª singular ou 3.ª plural',imperfect,'ἐ- é aumento no modelo; -ον admite duas pessoas.'),
      form('p2','ἔλυες',['ἔ','λυ','ες'],'Imperfeito ativo: 2.ª singular',imperfect,'Aumento, tema e final da forma paradigmática.'),
      form('p3','ἔλυεν',['ἔ','λυ','εν'],'Imperfeito ativo: 3.ª singular',imperfect,'O ν é móvel; a sequência final identifica a forma no paradigma.'),
      form('p4','ἐλύομεν',['ἐ','λύ','ομεν'],'Imperfeito ativo: 1.ª plural',imperfect,'Compare o aumento e a sequência final com λύομεν.'),
      form('p5','ἐλύετε',['ἐ','λύ','ετε'],'Imperfeito ativo: 2.ª plural',imperfect,'Compare com o presente λύετε.'),
      form('p6','ἐδίδασκεν',['ἐ','δίδασκ','εν'],'Imperfeito ativo: 3.ª singular',imperfect,'Aumento ἐ-, tema διδασκ- e final com ν móvel.'),
      form('p7','ἦν',['ἦν'],'Imperfeito de εἰμί: 1.ª ou 3.ª singular',eimi,'Forma irregular; a pessoa depende do contexto.'),
      form('p8','ἦμεν',['ἦμεν'],'Imperfeito de εἰμί: 1.ª plural',eimi,'Reconheça a forma irregular no paradigma.'),
      form('p9','ἦτε',['ἦτε'],'Imperfeito de εἰμί: 2.ª plural',eimi,'Reconheça a forma irregular no paradigma.'),
      form('p10','ἔχομεν',['ἔχ','ομεν'],'Presente ativo: 1.ª plural',present,'A forma é presente, não imperfeito; compare com εἴχομεν.'),
    ]},
    workbook:{
      grToPt:[
        {id:'w1',verseId:'1JN.1.1',ref:'1 Jo 1:1',greek:'Ὃ ἦν ἀπ’ ἀρχῆς',taskPt:'Traduza e indique o sujeito de ἦν.',competencyId:eimi,hints:['ὃ é relativo neutro singular.','ἦν aqui tem sujeito de 3.ª singular.'],rubric:[{id:'r1',labelPt:'Traduz o relativo',required:true},{id:'r2',labelPt:'Traduz ἦν no passado',required:true},{id:'r3',labelPt:'Inclui a referência ao princípio',required:true}],referencePt:'O que existia desde o princípio.',alternativesPt:[{text:'O que era desde o princípio.',whenValid:'Quando o contexto permite manter a cópula sem explicitação.'}],commentaryPt:'ἦν, nesta relativa, é 3.ª singular; a forma isolada pode também ser 1.ª singular.'},
        {id:'w2',verseId:'1JN.1.2',ref:'1 Jo 1:2',greek:'ἥτις ἦν πρὸς τὸν πατέρα',taskPt:'Traduza a relativa e associe-a à vida.',competencyId:past,hints:['ἥτις retoma a vida.','πρὸς τὸν πατέρα indica relação «junto do Pai».'],rubric:[{id:'r1',labelPt:'Retoma o antecedente',required:true},{id:'r2',labelPt:'Traduz o verbo no passado',required:true},{id:'r3',labelPt:'Inclui a relação com o Pai',required:true}],referencePt:'A qual estava junto do Pai.',alternativesPt:[{text:'Que estava com o Pai.',whenValid:'Como tradução contextual da relação expressa por πρός.'}],commentaryPt:'A forma verbal sozinha não define todas as implicações temporais da frase.'},
      ],
      ptToGr:[
        {id:'pg1',promptPt:'Escreva «estava junto do Pai» como em 1 Jo 1:2, sem o relativo.',competencyId:eimi,hints:['Use ἦν.','Depois escreva πρὸς τὸν πατέρα.'],acceptedForms:['ἦν πρὸς τὸν πατέρα','ἦν πρὸς τὸν πατέρα.'],referenceGreek:'ἦν πρὸς τὸν πατέρα',commentaryPt:'Inclua espírito e acentos; o sujeito é recuperado pela frase.'},
        {id:'pg2',promptPt:'Escreva «ensinava» no singular, como em Mc 1:21, com e sem ν móvel.',competencyId:imperfect,hints:['O tema é διδασκ-.','Acrescente o aumento e o final do imperfeito.'],acceptedForms:['ἐδίδασκεν','ἐδίδασκε'],referenceGreek:'ἐδίδασκεν',commentaryPt:'O texto em Mc 1:21 tem ἐδίδασκεν; o ν é móvel.'},
      ],
      explainForm:[{id:'ex1',promptPt:'Explique por que ἔλυον e ἦν exigem contexto.',competencyId:imperfect,trapId:'t1',hintPt:'Compare as pessoas que partilham as duas formas.',requiredNotions:[{id:'n1',labelPt:'ἔλυον tem duas pessoas possíveis',required:true},{id:'n2',labelPt:'ἦν pode ter duas pessoas',required:true},{id:'n3',labelPt:'O contexto identifica o sujeito',required:true}],modelAnswerPt:'No paradigma de λύω, ἔλυον pode ser 1.ª singular («eu soltava») ou 3.ª plural («eles soltavam»). Também ἦν pode ser 1.ª ou 3.ª singular de εἰμί. Em cada caso devemos observar os pronomes, o sujeito nominal e o contexto do discurso. Em 1 Jo 1:1, o relativo ὃ funciona como sujeito e conduz à leitura de 3.ª singular; a forma isolada não bastaria.'}],
    },
    leitura:{track:'1jn',title:'1 João 1:1–4 · o que era desde o princípio',verseIds:['1JN.1.1','1JN.1.2','1JN.1.3','1JN.1.4'],rareWordThresholdFreq:30,preStudyStrongs:['G1510','G2222','G3056','G3962'],
      chunks:[{id:'c1',verseId:'1JN.1.1',greek:'Ὃ ἦν ἀπ’ ἀρχῆς',taskPt:'Identifique o relativo e o verbo finito.',competencyId:eimi},{id:'c2',verseId:'1JN.1.2',greek:'ἥτις ἦν πρὸς τὸν πατέρα',taskPt:'Identifique o antecedente e a forma passada.',competencyId:past}],
      observations:[{id:'o1',verseId:'1JN.1.1',promptPt:'Selecione o verbo «era / existia».',expectedTokens:['ἦν'],feedbackPt:'ἦν é imperfeito de εἰμί; aqui é 3.ª singular.',competencyId:eimi},{id:'o2',verseId:'1JN.1.2',promptPt:'Selecione o relativo e o imperfeito da oração sobre a vida.',expectedTokens:['ἥτις','ἦν'],feedbackPt:'ἥτις retoma a vida; ἦν é 3.ª singular.',competencyId:past},{id:'o3',verseId:'1JN.1.4',promptPt:'Selecione o presente ativo «escrevemos».',expectedTokens:['γράφομεν'],feedbackPt:'γράφομεν é presente ativo indicativo, 1.ª plural.',competencyId:present}],
    },
    avaliacao:{passPct:80,competencyMasteryPct:80,items:[
      question('a1',imperfect,'ἔλυον pode ser:','1.ª singular ou 3.ª plural','Só 2.ª singular','Só 3.ª singular',0,'As duas pessoas partilham a mesma forma; procure o contexto.'),
      question('a2',eimi,'Em 1 Jo 1:1, ἦν é:','Imperfeito de εἰμί, 3.ª singular','Presente, 2.ª plural','Imperativo, 3.ª plural',1,'O relativo ὃ funciona como sujeito de 3.ª singular.'),
      question('a3',past,'O imperfeito prova uma ação sem fim?','Não; a forma não decide por si só','Sim, sempre','Só em frases negativas',2,'A forma apresenta a situação, mas não prova duração infinita.'),
      question('a4',present,'ἔχομεν é:','Presente ativo, 1.ª plural','Imperfeito, 3.ª singular','Nome plural',0,'ἔχομεν é presente ativo, 1.ª plural.'),
      question('a5',imperfect,'O aumento silábico em λύω é:','ἐ- antes do tema','Uma desinência de plural','Um artigo',1,'No modelo ἔλυον, o aumento precede o tema.'),
      question('a6',eimi,'ἦν isolado pode ser:','1.ª ou 3.ª singular','Só 3.ª plural','Só 2.ª singular',2,'O contexto distingue as duas pessoas possíveis.'),
      question('a7',past,'ἦν διδάσκων combina:','Verbo finito e particípio','Dois substantivos','Dois futuros',0,'O finito ἦν e o particípio διδάσκων formam uma construção perifrástica.'),
      question('a8',present,'λύετε é:','Presente ativo, 2.ª plural','Imperfeito, 1.ª singular','Aoristo, 3.ª singular',1,'Compare λύετε com o imperfeito ἐλύετε.'),
      question('a9',imperfect,'ἐδίδασκεν é:','Imperfeito ativo, 3.ª singular','Presente, 1.ª plural','Infinitivo',2,'Em Mc 1:21 o corpus identifica V-IAI-3S.'),
      question('a10',eimi,'ἦμεν é:','Imperfeito de εἰμί, 1.ª plural','Presente, 3.ª singular','Imperativo',0,'ἦμεν significa «éramos / estávamos».'),
      question('a11',past,'A repetição de uma ação no imperfeito:','Depende do contexto','É obrigatória','Nunca é possível',1,'O contexto pode apoiar repetição, mas a forma não a impõe.'),
      question('a12',present,'No presente de λύω, λύουσι(ν) é:','3.ª plural','1.ª singular','2.ª singular',2,'λύουσι(ν) é 3.ª plural do presente ativo.'),
    ],remediationChecks:[
      question('rc1',imperfect,'ἔλυον admite:','1.ª singular ou 3.ª plural','Só 2.ª singular','Só 3.ª singular',0,'As duas pessoas partilham a forma.'),
      question('rc2',eimi,'ἦν isolado admite:','1.ª ou 3.ª singular','Só 2.ª plural','Só 3.ª plural',1,'A oração esclarece a pessoa.'),
      question('rc3',past,'O imperfeito prova duração sem fim?','Não','Sim','Só no plural',2,'A duração deve ser avaliada pelo contexto.'),
      question('rc4',present,'ἔχομεν é:','Presente ativo, 1.ª plural','Imperfeito, 3.ª singular','Substantivo',0,'O aumento e o contexto ajudam a distinguir os tempos.'),
    ]},
  },
};
