import type { AcademyAssessmentItem, AcademyLesson, AcademyParsingItem } from '../../../lib/academy/types';

const aorist = 'gr201.verb.aorist_active';
const context = 'gr201.verb.aorist_context';
const imperfect = 'gr201.verb.imperfect_active';
const future = 'gr201.verb.future_active';

function question(id: string, competencyId: string, promptPt: string, correct: string, wrong1: string, wrong2: string, correctIndex: number, feedbackPt: string, trapId?: string): AcademyAssessmentItem {
  const options = [wrong1, wrong2];
  options.splice(correctIndex, 0, correct);
  return { id, competencyId, promptPt, options, correctIndex, feedbackPt, remediation: { block: 'exposicao', actionPt: 'Releia o paradigma e compare a forma com a oração completa.', ...(trapId ? { trapId } : {}) } };
}

function form(id: string, surface: string, parts: [string, string, string][], correct: string, wrong1: string, wrong2: string, correctIndex: number, competencyId: string, source?: { ref: string; strongs: string; morphCode: string }): AcademyParsingItem {
  const options = [wrong1, wrong2];
  options.splice(correctIndex, 0, correct);
  return { id, surface, sourceKind: source ? 'nt' : 'paradigm', ...source, kind: 'morphological', promptPt: 'Analise a forma na oração ou no paradigma indicado.',
    segments: parts.map(([text, role, explanation]) => ({ text, role, explanation })), question: 'Qual é a análise mais adequada?', options, correctIndex, answerSummaryPt: correct, competencyId };
}

const lemma = (strongs: string, word: string, freqNT: number, glossPt: string, exampleRef: string, exampleGreek: string, competencyId: string) => ({
  strongs, lemma: word, freqNT, glossPt, posPt: 'Lema frequente em contexto', phoneticNote: `Leia ${word} e compare com ${exampleGreek}.`, exampleRef, exampleGreek, competencyId,
});

/** Lição para revisão pedagógica e filológica; os exemplos distinguem texto de paradigma. */
export const GR201_U1_L4: AcademyLesson = {
  schema: 'academy.v1', id: 'gr201-u1-l4', code: 'GR201 · 1.4', courseId: 'GR201', semester: 2,
  unitId: 'gr201-u1', unitTitle: 'Unidade 1 · Fundamentos do Verbo', unitIndex: 1, lessonIndex: 4,
  title: 'O aoristo em contexto: forma e perspetiva',
  subtitle: 'Aoristo ativo regular, contraste com o imperfeito e leitura em 1 João 4:8–11 e Marcos 1.',
  status: 'model_for_review', anchorLabel: '1 Jo 4:8–11 · Mc 1:17–21',
  summaryWatchPt: 'ἔλυσα é aoristo ativo do indicativo de λύω; ἔλυον é imperfeito. Ambos apresentam aumento neste paradigma. O aoristo apresenta a situação globalmente, mas não prova que durou um instante ou ocorreu uma única vez. ἠγάπησεν em 1 Jo 4:10 é aoristo ativo, 3.ª singular: «amou».',
  readingTrackHint: { bookOrder: 62, chapter: 4, label: '1 João 4 inteiro' },
  competencies: [aorist, context, imperfect, future],
  blocks: {
    objetivos: {
      estimatedMin: 55,
      prerequisites: ['GR201 · 1.1–1.3: pessoa e número, presente, imperfeito e futuro.', 'GR102: identificar sujeitos, objetos e preposições.'],
      outcomes: ['Reconhecer as seis formas do aoristo ativo regular de λύω.', 'Comparar aumento e terminações do aoristo e do imperfeito.', 'Interpretar aoristos em 1 João e Marcos sem deduzir duração ou repetição da forma isolada.', 'Traduzir uma oração, identificar os participantes e justificar uma escolha de leitura.'],
      strands: ['input', 'form', 'output', 'fluency'],
      companionRefs: [{ work: 'Mounce, Básico do Grego Bíblico', locator: 'primeiro aoristo ativo do indicativo' }, { work: 'Merkle & Plummer, Beginning with New Testament Greek', locator: 'aoristo e contraste com o imperfeito' }],
      diagnosticPrompt: 'Em αὐτὸς ἠγάπησεν ἡμᾶς, quem ama, quem é amado e qual é a forma verbal?',
    },
    exposicao: {
      sections: [
        { id: 's1', title: '1 · Uma oração para observar', bodyPt: 'Em 1 Jo 4:10, **αὐτὸς ἠγάπησεν ἡμᾶς** apresenta «ele amou-nos»: αὐτός é o sujeito expresso, ἠγάπησεν é aoristo ativo do indicativo de ἀγαπάω, 3.ª singular, e ἡμᾶς é o objeto «nos». A frase continua com **ἀπέστειλεν τὸν υἱὸν αὐτοῦ**, outro aoristo ativo, «enviou o seu Filho». Leia as duas afirmações no argumento mais amplo de 4:8–11 antes de construir conclusões. O tempo verbal não responde sozinho a todas as questões sobre o amor ou o envio.', examples: [{ greek: 'αὐτὸς ἠγάπησεν ἡμᾶς', sourceKind: 'nt', ref: '1 Jo 4:10', verseId: '1JN.4.10', focus: 'Sujeito + aoristo + objeto', note: '«Ele amou-nos».' }, { greek: 'ἀπέστειλεν τὸν υἱὸν αὐτοῦ', sourceKind: 'nt', ref: '1 Jo 4:10', verseId: '1JN.4.10', focus: 'Aoristo e objeto', note: '«Enviou o seu Filho».' }] },
        { id: 's2', title: '2 · Paradigma: primeiro aoristo de λύω', bodyPt: 'O modelo didático do aoristo ativo do indicativo é **ἔλυσα, ἔλυσας, ἔλυσε(ν), ἐλύσαμεν, ἐλύσατε, ἔλυσαν**. Compare a 1.ª singular ἔλυσα com o imperfeito ἔλυον: ambas têm aumento, mas as terminações e o tema ajudam a distinguir os paradigmas. No modelo regular, ἐ- é o aumento e σ é o marcador do tema aoristo; o ν final de ἔλυσε(ν) é móvel. Verbos vocálicos e compostos podem alterar o aumento ou a forma do tema. Primeiro e segundo aoristo distinguem sobretudo padrões de formação, não dois significados temporais diferentes.', examples: [{ greek: 'ἠγάπησεν', sourceKind: 'nt', ref: '1 Jo 4:10', strongs: 'G25', morphCode: 'V-AAI-3S', focus: 'Aoristo ativo, 3.ª singular', note: 'Verbo em vogal: a forma tem aumento diferente do modelo com ἐ- inicial.' }], table: { title: 'λύω · aoristo ativo do indicativo', columns: ['Pessoa', 'Singular', 'Plural'], rows: [['1.ª', 'ἔλυσα · soltei', 'ἐλύσαμεν · soltámos'], ['2.ª', 'ἔλυσας · soltaste', 'ἐλύσατε · soltastes'], ['3.ª', 'ἔλυσε(ν) · soltou', 'ἔλυσαν · soltaram']], note: 'Paradigma didático; as traduções são possibilidades dependentes do contexto.' } },
        { id: 's3', title: '3 · Aoristo e imperfeito: perspetiva, não cronómetro', bodyPt: 'O aoristo apresenta geralmente uma situação de forma global, sem pôr o seu desenvolvimento interno em primeiro plano; o imperfeito apresenta a situação passada numa perspetiva interna. Em Mc 1:20 **ἐκάλεσεν αὐτούς** é aoristo («chamou-os»); em 1:21 **ἐδίδασκεν** é imperfeito («ensinava»). Os contextos são diferentes: este contraste ilustra formas, não uma prova sobre duração. Um aoristo não garante ação momentânea, única ou breve; o imperfeito não garante repetição nem continuidade interminável. Traduções portuguesas são decisões contextuais, não equivalências automáticas.', examples: [{ greek: 'ἐκάλεσεν αὐτούς', sourceKind: 'nt', ref: 'Mc 1:20', verseId: 'MRK.1.20', focus: 'Aoristo em narrativa', note: '«Chamou-os».' }, { greek: 'ἐδίδασκεν', sourceKind: 'nt', ref: 'Mc 1:21', strongs: 'G1321', morphCode: 'V-IAI-3S', focus: 'Imperfeito em narrativa', note: '«Ensinava».' }] },
        { id: 's4', title: '4 · Do padrão à frase', bodyPt: 'Em Mc 1:18, **ἠκολούθησαν αὐτῷ** tem aoristo ativo de ἀκολουθέω, 3.ª plural: «seguiram-no», com o referente recuperado do contexto. Em 1 Jo 4:10, ἀπέστειλεν também é aoristo ativo, mas o seu tema não corresponde a acrescentar simplesmente σ ao presente ἀποστέλλω: o estudo de temas diferentes continua adiante. Não classifique cada forma com σ como aoristo nem suponha que aumento, isoladamente, distingue aoristo de imperfeito. O futuro **ἀγαπήσω** em Jo 14:21 lembra que σ também ocorre noutros temas; a forma λύσω pode ainda ser aoristo subjuntivo conforme a construção.', examples: [{ greek: 'ἠκολούθησαν αὐτῷ', sourceKind: 'nt', ref: 'Mc 1:18', verseId: 'MRK.1.18', focus: 'Aoristo ativo, 3.ª plural', note: '«Seguiram-no».' }, { greek: 'ἀγαπήσω', sourceKind: 'nt', ref: 'Jo 14:21', strongs: 'G25', morphCode: 'V-FAI-1S', focus: 'Futuro ativo', note: '«Amarei» no contexto; σ não identifica sozinho o tempo.' }] },
        { id: 's5-1joao', title: '5 · Andou e andar em 1 João 2', bodyPt: 'Em 1 Jo 2:6, **καθὼς ἐκεῖνος περιεπάτησεν** inclui περιεπάτησεν, aoristo ativo do indicativo, 3.ª singular de περιπατέω: «como ele andou». A mesma frase usa **περιπατεῖν**, infinitivo presente, dependente de ὀφείλει: «deve andar». O aumento pode aparecer no interior de um composto; observe a forma atestada em vez de gerar por regra improvisada. Não infira duração exata do aoristo; o infinitivo é introduzido aqui, não ensinado integralmente. Em revisão.', examples: [{ greek: 'καθὼς ἐκεῖνος περιεπάτησεν', sourceKind: 'nt', ref: '1 Jo 2:6', verseId: '1JN.2.6', focus: 'Aoristo finito de περιπατέω', note: 'περιεπάτησεν: V-AAI-3S.' }, { greek: 'καὶ αὐτὸς περιπατεῖν', sourceKind: 'nt', ref: '1 Jo 2:6', verseId: '1JN.2.6', focus: 'Infinitivo presente', note: 'περιπατεῖν: V-PAN.' }] },
      ],
      traps: [
        { id: 't1', competencyId: aorist, wrong: 'O aumento ἐ- prova que a forma é aoristo.', right: 'O aumento aparece também no imperfeito; compare tema e terminações.', why: 'Aumento isolado não distingue os dois tempos.', coachScript: 'Escreva ἔλυσα e ἔλυον; peça ao aluno que encontre o aumento comum e depois contraste os finais no paradigma.' },
        { id: 't2', competencyId: context, wrong: 'O aoristo prova que a ação durou apenas um instante ou aconteceu uma só vez.', right: 'A forma apresenta a situação globalmente; duração e repetição dependem de outros indícios.', why: 'Perspetiva gramatical e duração efetiva não são a mesma questão.', coachScript: 'Peça uma paráfrase de ἠγάπησεν ἡμᾶς e pergunte se a forma, por si só, informa quanto tempo durou esse amor.' },
        { id: 't3', competencyId: imperfect, wrong: 'O imperfeito prova que a ação não terminou.', right: 'O imperfeito apresenta a situação em perspetiva interna; o contexto informa mais.', why: 'A forma não decide, por si só, os limites reais da situação.', coachScript: 'Compare ἐδίδασκεν com ἐκάλεσεν no seu contexto e distinga o ponto de vista verbal da duração histórica dos acontecimentos.' },
        { id: 't4', competencyId: future, wrong: 'Qualquer forma com σ é aoristo.', right: 'σ ocorre no modelo futuro λύσω e no modelo aoristo ἔλυσα.', why: 'É necessário considerar a forma inteira e a construção.', coachScript: 'Faça o aluno comparar ἀγαπήσω em Jo 14:21 e ἠγάπησεν em 1 Jo 4:10, identificando pessoa, tempo e contexto.' },
      ],
    },
    voz_alta: { instructionsPt: 'Leia primeiro os paradigmas e depois as orações; identifique quem pratica a ação.', items: [
      { id: 'v1', greek: 'ἔλυσα · ἔλυσας · ἔλυσεν · ἐλύσαμεν · ἐλύσατε · ἔλυσαν', sourceKind: 'paradigm', focus: 'Aoristo ativo de λύω', competencyId: aorist, echoTip: 'Diga a pessoa e o número de cada forma.' },
      { id: 'v2', greek: 'ἔλυον · ἔλυσα · λύσω', sourceKind: 'paradigm', focus: 'Contraste de tempos', competencyId: imperfect, echoTip: 'Compare imperfeito, aoristo e futuro no paradigma indicado.' },
      { id: 'v3', greek: 'αὐτὸς ἠγάπησεν ἡμᾶς', sourceKind: 'nt', ref: '1 Jo 4:10', verseId: '1JN.4.10', focus: 'Sujeito e objeto', competencyId: context, echoTip: 'αὐτός | ἠγάπησεν | ἡμᾶς.' },
      { id: 'v4', greek: 'ἀπέστειλεν τὸν υἱὸν αὐτοῦ', sourceKind: 'nt', ref: '1 Jo 4:10', verseId: '1JN.4.10', focus: 'Aoristo e objeto', competencyId: aorist, echoTip: 'ἀπέστειλεν | τὸν υἱὸν αὐτοῦ.' },
      { id: 'v5', greek: 'ἠκολούθησαν αὐτῷ', sourceKind: 'nt', ref: 'Mc 1:18', verseId: 'MRK.1.18', focus: 'Aoristo, 3.ª plural', competencyId: aorist, echoTip: 'O sujeito plural é recuperado do contexto narrativo.' },
      { id: 'v6', greek: 'ἐκάλεσεν αὐτούς', sourceKind: 'nt', ref: 'Mc 1:20', verseId: 'MRK.1.20', focus: 'Aoristo na narrativa', competencyId: context, echoTip: 'Diga quem chama e quem é chamado no contexto.' },
    ] },
    lexico: { band: 'Lemas frequentes no NT · ≥35 ocorrências', items: [
      lemma('G25', 'ἀγαπάω', 143, 'amar', '1 Jo 4:10', 'ἠγάπησεν', aorist),
      lemma('G649', 'ἀποστέλλω', 132, 'enviar', '1 Jo 4:10', 'ἀπέστειλεν', aorist),
      lemma('G26', 'ἀγάπη', 116, 'amor', '1 Jo 4:10', 'ἀγάπη', context),
      lemma('G5207', 'υἱός', 375, 'filho', '1 Jo 4:10', 'υἱὸν', context),
      lemma('G2316', 'θεός', 1307, 'Deus', '1 Jo 4:10', 'θεόν', context),
      lemma('G266', 'ἁμαρτία', 172, 'pecado', '1 Jo 4:10', 'ἁμαρτιῶν', context),
      lemma('G190', 'ἀκολουθέω', 89, 'seguir', 'Mc 1:18', 'ἠκολούθησαν', aorist),
      lemma('G2564', 'καλέω', 148, 'chamar', 'Mc 1:20', 'ἐκάλεσεν', aorist),
      lemma('G1321', 'διδάσκω', 96, 'ensinar', 'Mc 1:21', 'ἐδίδασκεν', imperfect),
      lemma('G3004', 'λέγω', 2345, 'dizer', 'Mc 1:17', 'εἶπεν', context),
      lemma('G3708', 'ὁράω', 476, 'ver', 'Mc 1:19', 'εἶδεν', context),
      lemma('G1510', 'εἰμί', 2456, 'ser, estar, existir', '1 Jo 4:10', 'ἐστὶν', context),
    ] },
    analise: { items: [
      form('p1', 'ἔλυσα', [['ἔ', 'aumento', 'Aumento silábico do modelo.'], ['λυ', 'tema', 'Tema do verbo λύω.'], ['σα', 'final do aoristo', 'σ do tema aoristo e final de 1.ª singular.']], 'Aoristo ativo indicativo, 1.ª singular', 'Imperfeito ativo, 1.ª singular ou 3.ª plural', 'Futuro ativo, 1.ª singular', 0, aorist),
      form('p2', 'ἔλυσας', [['ἔ', 'aumento', 'Aumento do modelo.'], ['λυ', 'tema', 'Tema de λύω.'], ['σας', 'final', 'Forma de 2.ª singular no paradigma.']], 'Aoristo ativo indicativo, 2.ª singular', 'Aoristo ativo, 3.ª plural', 'Imperfeito ativo, 2.ª plural', 1, aorist),
      form('p3', 'ἔλυσεν', [['ἔ', 'aumento', 'Aumento do modelo.'], ['λυ', 'tema', 'Tema de λύω.'], ['σεν', 'final', '3.ª singular com ν móvel.']], 'Aoristo ativo indicativo, 3.ª singular', 'Futuro ativo, 3.ª singular', 'Imperfeito ativo, 1.ª plural', 2, aorist),
      form('p4', 'ἐλύσαμεν', [['ἐ', 'aumento', 'Aumento do modelo.'], ['λύ', 'tema', 'Tema de λύω.'], ['σαμεν', 'final', 'Forma de 1.ª plural no paradigma.']], 'Aoristo ativo indicativo, 1.ª plural', 'Aoristo ativo, 3.ª plural', 'Imperfeito ativo, 1.ª singular', 0, aorist),
      form('p5', 'ἐλύσατε', [['ἐ', 'aumento', 'Aumento do modelo.'], ['λύ', 'tema', 'Tema de λύω.'], ['σατε', 'final', 'Forma de 2.ª plural no paradigma.']], 'Aoristo ativo indicativo, 2.ª plural', 'Futuro ativo, 2.ª plural', 'Imperfeito ativo, 2.ª singular', 1, aorist),
      form('p6', 'ἔλυσαν', [['ἔ', 'aumento', 'Aumento do modelo.'], ['λυ', 'tema', 'Tema de λύω.'], ['σαν', 'final', 'Forma de 3.ª plural no paradigma.']], 'Aoristo ativo indicativo, 3.ª plural', 'Imperfeito ativo, 1.ª singular', 'Aoristo ativo, 2.ª singular', 2, aorist),
      form('p7', 'ἠγάπησεν', [['ἠ', 'início aumentado', 'O verbo começa por vogal e tem aumento temporal.'], ['γάπη', 'tema', 'Tema do aoristo de ἀγαπάω.'], ['σεν', 'final', '3.ª singular com ν móvel.']], 'Aoristo ativo indicativo, 3.ª singular de ἀγαπάω', 'Futuro ativo, 1.ª singular', 'Imperfeito ativo, 3.ª plural', 0, aorist, { ref: '1 Jo 4:10', strongs: 'G25', morphCode: 'V-AAI-3S' }),
      form('p8', 'ἀπέστειλεν', [['ἀπέστειλεν', 'forma composta', 'Aoristo de ἀποστέλλω; o tema não se identifica pela simples adição de σ.']], 'Aoristo ativo indicativo, 3.ª singular de ἀποστέλλω', 'Futuro ativo, 1.ª singular', 'Imperfeito de εἰμί', 1, context, { ref: '1 Jo 4:10', strongs: 'G649', morphCode: 'V-AAI-3S' }),
      form('p9', 'ἐδίδασκεν', [['ἐ', 'aumento', 'Aumento silábico.'], ['δίδασκ', 'tema', 'Tema de διδάσκω.'], ['εν', 'final', 'Final do imperfeito, 3.ª singular, com ν móvel.']], 'Imperfeito ativo indicativo, 3.ª singular', 'Aoristo ativo, 1.ª plural', 'Futuro ativo, 2.ª plural', 2, imperfect, { ref: 'Mc 1:21', strongs: 'G1321', morphCode: 'V-IAI-3S' }),
      form('p10', 'ἀγαπήσω', [['ἀγαπήσω', 'forma no contexto', 'Em Jo 14:21 a forma é futuro ativo; σ não basta para determinar o tempo.']], 'Futuro ativo indicativo, 1.ª singular no contexto de Jo 14:21', 'Imperfeito, 3.ª plural', 'Aoristo indicativo, 2.ª plural', 0, future, { ref: 'Jo 14:21', strongs: 'G25', morphCode: 'V-FAI-1S' }),
    ] },
    workbook: {
      grToPt: [
        { id: 'w1', verseId: '1JN.4.10', ref: '1 Jo 4:10', greek: 'αὐτὸς ἠγάπησεν ἡμᾶς', taskPt: 'Traduza e indique o sujeito e o objeto.', competencyId: context, hints: ['αὐτός é o sujeito expresso.', 'ἡμᾶς significa «nos».'], rubric: [{ id: 'r1', labelPt: 'Identifica «ele» como sujeito', required: true }, { id: 'r2', labelPt: 'Traduz o verbo no contexto passado', required: true }, { id: 'r3', labelPt: 'Identifica «nos» como objeto', required: true }], referencePt: 'Ele amou-nos.', alternativesPt: [{ text: 'Ele nos amou.', whenValid: 'Conforme a variedade do português usada, preservando os participantes.' }], commentaryPt: 'A frase em si não especifica a duração do amor; leia também o contexto de 4:8–11.' },
        { id: 'w2', verseId: '1JN.4.10', ref: '1 Jo 4:10', greek: 'ἀπέστειλεν τὸν υἱὸν αὐτοῦ', taskPt: 'Traduza, indicando o objeto e o possuidor.', competencyId: aorist, hints: ['ἀπέστειλεν: enviou.', 'τὸν υἱὸν αὐτοῦ: o seu Filho.'], rubric: [{ id: 'r1', labelPt: 'Traduz o envio', required: true }, { id: 'r2', labelPt: 'Identifica o Filho como objeto', required: true }, { id: 'r3', labelPt: 'Inclui a referência ao possuidor', required: true }], referencePt: 'Enviou o seu Filho.', alternativesPt: [{ text: 'Ele enviou o Filho dele.', whenValid: 'Se «dele» se referir ao mesmo possuidor identificado no contexto.' }], commentaryPt: 'O sujeito é recuperado da oração anterior; ἀπέστειλεν é aoristo ativo.' },
      ],
      ptToGr: [
        { id: 'pg1', promptPt: 'Escreva «ele amou-nos» como em 1 Jo 4:10.', competencyId: aorist, hints: ['Comece por αὐτός na forma do texto.', 'Depois escreva ἠγάπησεν ἡμᾶς.'], acceptedForms: ['αὐτὸς ἠγάπησεν ἡμᾶς', 'αὐτὸς ἠγάπησεν ἡμᾶς.'], referenceGreek: 'αὐτὸς ἠγάπησεν ἡμᾶς', commentaryPt: 'A atividade solicita a ordem e os acentos da passagem, não todas as frases gregas possíveis.' },
        { id: 'pg2', promptPt: 'Escreva «chamou-os» como em Mc 1:20.', competencyId: context, hints: ['Use ἐκάλεσεν.', 'Termine com αὐτούς na forma do texto.'], acceptedForms: ['ἐκάλεσεν αὐτούς', 'ἐκάλεσεν αὐτούς.'], referenceGreek: 'ἐκάλεσεν αὐτούς', commentaryPt: 'A ordem reproduz o recorte da narrativa.' },
      ],
      explainForm: [{ id: 'ex1', promptPt: 'Explique o que ἠγάπησεν permite e não permite concluir sobre o amor em 1 Jo 4:10.', competencyId: context, trapId: 't2', hintPt: 'Separe a análise da forma de afirmações sobre a duração.', requiredNotions: [{ id: 'n1', labelPt: 'Identifica aoristo ativo, 3.ª singular', required: true }, { id: 'n2', labelPt: 'Identifica sujeito e objeto na oração', required: true }, { id: 'n3', labelPt: 'Não infere duração ou repetição apenas do aoristo', required: true }], modelAnswerPt: 'ἠγάπησεν é aoristo ativo do indicativo de ἀγαπάω, na 3.ª pessoa singular. Na oração αὐτὸς ἠγάπησεν ἡμᾶς, o sujeito é «ele» e o objeto é «nós»: «ele amou-nos». O aoristo apresenta a situação globalmente, mas não prova que o amor durou um instante, cessou ou ocorreu uma única vez. Para interpretar o argumento e as suas implicações é necessário considerar a passagem e o contexto mais amplo.' }],
    },
    leitura: { track: '1jn', title: '1 João 4:8–11 · amor e envio', verseIds: ['1JN.4.8', '1JN.4.9', '1JN.4.10', '1JN.4.11'], rareWordThresholdFreq: 30, preStudyStrongs: ['G25', 'G26', 'G649', 'G5207', 'G266'],
      chunks: [{ id: 'c1', verseId: '1JN.4.10', greek: 'αὐτὸς ἠγάπησεν ἡμᾶς', taskPt: 'Identifique sujeito, verbo e objeto.', competencyId: context }, { id: 'c2', verseId: '1JN.4.10', greek: 'ἀπέστειλεν τὸν υἱὸν αὐτοῦ', taskPt: 'Identifique o outro verbo no aoristo e o seu objeto.', competencyId: aorist }, { id: 'c3', verseId: '1JN.4.11', greek: 'ὁ θεὸς ἠγάπησεν ἡμᾶς', taskPt: 'Quem é o sujeito e quem recebe a ação?', competencyId: context }],
      observations: [{ id: 'o1', verseId: '1JN.4.10', promptPt: 'Selecione os dois verbos no aoristo ativo do indicativo.', expectedTokens: ['ἠγάπησεν', 'ἀπέστειλεν'], feedbackPt: 'Ambos são aoristos ativos do indicativo, 3.ª singular; ἀπέστειλεν pertence a ἀποστέλλω.', competencyId: aorist }, { id: 'o2', verseId: '1JN.4.11', promptPt: 'Selecione o sujeito expresso e o objeto de ἠγάπησεν.', expectedTokens: ['θεὸς', 'ἡμᾶς'], feedbackPt: 'ὁ θεός é o sujeito; ἡμᾶς é o objeto.', competencyId: context }, { id: 'o3', verseId: '1JN.4.9', promptPt: 'Selecione a forma de ἀποστέλλω no perfeito, não no aoristo.', expectedTokens: ['ἀπέσταλκεν'], feedbackPt: 'ἀπέσταλκεν é perfeito ativo, 3.ª singular; não é o aoristo ἀπέστειλεν de 4:10.', competencyId: context }],
    },
    avaliacao: { passPct: 80, competencyMasteryPct: 80, items: [
      question('a1', aorist, 'No paradigma de λύω, ἔλυσα é:', 'Aoristo ativo, 1.ª singular', 'Imperfeito, 3.ª plural', 'Futuro, 2.ª plural', 0, 'ἔλυσα é aoristo ativo indicativo, 1.ª singular.', 't1'),
      question('a2', context, 'O aoristo prova uma ação instantânea?', 'Não; a duração depende de outros indícios', 'Sim, sempre', 'Sim, mas só com objeto', 1, 'A perspetiva global não determina a duração.', 't2'),
      question('a3', imperfect, 'ἔλυον no paradigma é:', 'Imperfeito, 1.ª singular ou 3.ª plural', 'Aoristo, apenas 2.ª singular', 'Futuro, 3.ª singular', 2, 'As duas pessoas partilham a forma ἔλυον.'),
      question('a4', future, 'Em Jo 14:21, ἀγαπήσω é:', 'Futuro ativo, 1.ª singular', 'Imperfeito, 3.ª plural', 'Aoristo indicativo, 2.ª singular', 0, 'O contexto e o corpus identificam o futuro.', 't4'),
      question('a5', aorist, 'ἔλυσαν no paradigma é:', 'Aoristo ativo, 3.ª plural', 'Imperfeito, 2.ª plural', 'Futuro, 1.ª singular', 1, 'A forma é 3.ª plural do aoristo ativo.'),
      question('a6', context, 'Em αὐτὸς ἠγάπησεν ἡμᾶς, quem recebe a ação?', 'Nós, expressos por ἡμᾶς', 'Ele, expresso por αὐτός', 'O Filho, expresso por υἱός', 2, 'ἡμᾶς é objeto; αὐτός é sujeito.'),
      question('a7', imperfect, 'O aumento isolado distingue imperfeito e aoristo?', 'Não; ambos podem ter aumento', 'Sim, é exclusivo do aoristo', 'Sim, é exclusivo do imperfeito', 0, 'Compare ἔλυον com ἔλυσα.', 't1'),
      question('a8', future, 'No paradigma indicado, λύσομεν é:', 'Futuro ativo, 1.ª plural', 'Aoristo ativo, 3.ª plural', 'Imperfeito ativo, 2.ª singular', 1, 'λύσομεν é futuro; ἐλύσαμεν é aoristo.'),
      question('a9', aorist, 'ἠγάπησεν em 1 Jo 4:10 é:', 'Aoristo ativo, 3.ª singular', 'Futuro ativo, 1.ª singular', 'Imperfeito médio, 3.ª plural', 2, 'O corpus identifica V-AAI-3S.'),
      question('a10', context, 'Em 1 Jo 4:10, ἀπέστειλεν é:', 'Aoristo ativo de ἀποστέλλω, 3.ª singular', 'Perfeito passivo, 1.ª plural', 'Futuro ativo, 2.ª singular', 0, 'O tema difere do presente; a forma é aoristo ativo.'),
      question('a11', imperfect, 'Qual é a análise de ἐδίδασκεν em Mc 1:21?', 'Imperfeito ativo, 3.ª singular', 'Aoristo ativo, 3.ª plural', 'Futuro médio, 1.ª singular', 1, 'O corpus identifica V-IAI-3S.'),
      question('a12', future, 'A presença de σ prova por si só um aoristo?', 'Não; σ também aparece em futuros regulares', 'Sim, em qualquer forma', 'Sim, quando a forma é plural', 2, 'Compare λύσω e ἔλυσα.', 't4'),
      question('a13', aorist, 'ἐλύσαμεν no paradigma é:', 'Aoristo ativo, 1.ª plural', 'Imperfeito ativo, 2.ª singular', 'Futuro ativo, 3.ª plural', 0, 'O final -σαμεν indica 1.ª plural no paradigma.'),
      question('a14', context, 'Como comparar ἐκάλεσεν e ἐδίδασκεν?', 'Aoristo e imperfeito; leia cada um no contexto', 'Ambos são futuros', 'O primeiro prova que a ação foi instantânea', 1, 'Aoristo e imperfeito apresentam perspetivas distintas sem medir duração.'),
      question('a15', imperfect, 'O imperfeito garante que o acontecimento nunca acabou?', 'Não; o contexto precisa de ser considerado', 'Sim, sempre', 'Sim, desde que tenha aumento', 2, 'O imperfeito não prova duração infinita.', 't3'),
      question('a16', future, 'Em Jo 14:15, τηρήσετε é:', 'Futuro ativo, 2.ª plural', 'Aoristo ativo, 1.ª singular', 'Imperfeito, 3.ª plural', 0, 'O corpus regista V-FAI-2P.'),
    ], remediationChecks: [
      question('rc1', aorist, 'ἔλυσαν no paradigma é:', 'Aoristo ativo, 3.ª plural', 'Futuro, 2.ª singular', 'Imperfeito, 1.ª singular', 0, 'Compare as seis formas do paradigma.', 't1'),
      question('rc2', context, 'O aoristo prova duração instantânea?', 'Não; a duração depende do contexto', 'Sim, sempre', 'Sim, quando tem σ', 1, 'Perspetiva verbal não mede duração.', 't2'),
      question('rc3', imperfect, 'ἔλυον pode ser:', 'Imperfeito, 1.ª singular ou 3.ª plural', 'Apenas futuro, 2.ª plural', 'Apenas aoristo, 3.ª singular', 2, 'O contexto distingue as pessoas.', 't3'),
      question('rc4', future, 'λύσομεν no paradigma é:', 'Futuro ativo, 1.ª plural', 'Aoristo ativo, 2.ª singular', 'Imperfeito ativo, 3.ª singular', 0, 'Compare λύσομεν com ἐλύσαμεν.', 't4'),
    ] },
  },
};
