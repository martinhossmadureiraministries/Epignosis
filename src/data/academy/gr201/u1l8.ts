import type { AcademyAssessmentItem, AcademyLesson, AcademyParsingItem } from '../../../lib/academy/types';

const passive = 'gr201.verb.aorist_passive_form';
const interpretation = 'gr201.verb.aorist_passive_context';
const active = 'gr201.verb.second_aorist';
const imperfect = 'gr201.verb.imperfect_middle_passive';

function question(id: string, competencyId: string, promptPt: string, correct: string, wrong1: string, wrong2: string, correctIndex: number, feedbackPt: string, trapId?: string): AcademyAssessmentItem {
  const options = [wrong1, wrong2];
  options.splice(correctIndex, 0, correct);
  return { id, competencyId, promptPt, options, correctIndex, feedbackPt, remediation: { block: 'exposicao', actionPt: 'Reveja o paradigma e identifique os participantes e o lema no contexto.', ...(trapId ? { trapId } : {}) } };
}
function form(id: string, surface: string, segments: [string, string, string][], correct: string, wrong1: string, wrong2: string, correctIndex: number, competencyId: string, source?: { ref: string; strongs: string; morphCode: string }): AcademyParsingItem {
  const options = [wrong1, wrong2];
  options.splice(correctIndex, 0, correct);
  return { id, surface, sourceKind: source ? 'nt' : 'paradigm', ...source, kind: 'morphological', promptPt: 'Analise a forma no paradigma ou na passagem indicada.', segments: segments.map(([text, role, explanation]) => ({ text, role, explanation })), question: 'Qual é a análise adequada?', options, correctIndex, answerSummaryPt: correct, competencyId };
}
const lemma = (strongs: string, word: string, freqNT: number, glossPt: string, exampleRef: string, exampleGreek: string, competencyId: string) => ({ strongs, lemma: word, freqNT, glossPt, posPt: 'Lema frequente em contexto', phoneticNote: `Leia ${word} e compare com ${exampleGreek}.`, exampleRef, exampleGreek, competencyId });

/** Introdução em validação; as etiquetas morfológicas não substituem a análise semântica. */
export const GR201_U1_L8: AcademyLesson = {
  schema: 'academy.v1', id: 'gr201-u1-l8', code: 'GR201 · 1.8', courseId: 'GR201', semester: 2,
  unitId: 'gr201-u1', unitTitle: 'Unidade 1 · Fundamentos do Verbo', unitIndex: 1, lessonIndex: 8,
  title: 'Aoristo passivo: forma e participantes', subtitle: 'O padrão em -θη- e a leitura de Marcos 1:9–13.',
  status: 'model_for_review', anchorLabel: 'Mc 1:9–13 · Mc 4:41',
  summaryWatchPt: 'O paradigma de λύω apresenta ἐλύθην, ἐλύθης, ἐλύθη, ἐλύθημεν, ἐλύθητε e ἐλύθησαν. Em Mc 1:9, ἐβαπτίσθη significa «foi batizado» e ὑπὸ Ἰωάννου identifica João como agente. Uma forma tradicionalmente chamada passiva nem sempre tem sentido passivo: ἐφοβήθησαν em Mc 4:41 significa «temeram».',
  readingTrackHint: { bookOrder: 41, chapter: 1, label: 'Marcos 1 inteiro' },
  competencies: [passive, interpretation, active, imperfect],
  blocks: {
    objetivos: {
      estimatedMin: 55,
      prerequisites: ['GR201 · 1.4–1.5: aoristo ativo e temas verbais.', 'GR201 · 1.6–1.7: formas médias e passivas no presente e no imperfeito.'],
      outcomes: ['Reconhecer as seis pessoas do aoristo passivo de λύω.', 'Identificar sujeito e agente expresso por ὑπό com genitivo em Mc 1:9.', 'Distinguir etiqueta morfológica e sentido em ἐβαπτίσθη e ἐφοβήθησαν.', 'Contrastar o aoristo passivo com o segundo aoristo ativo e o imperfeito médio.'],
      strands: ['input', 'form', 'output', 'fluency'],
      companionRefs: [{ work: 'Mounce, Básico do Grego Bíblico', locator: 'aoristo passivo do indicativo' }, { work: 'Merkle & Plummer, Beginning with New Testament Greek', locator: 'formas do aoristo passivo e sentido em contexto' }],
      diagnosticPrompt: 'Em ἐβαπτίσθη ὑπὸ Ἰωάννου, quem foi batizado e quem realizou a ação?',
    },
    exposicao: { sections: [
      { id: 's1', title: '1 · O paradigma em -θη-', bodyPt: 'O aoristo passivo do indicativo de λύω é **ἐλύθην, ἐλύθης, ἐλύθη, ἐλύθημεν, ἐλύθητε, ἐλύθησαν**. No paradigma, reconheça o aumento ἐ-, o tema λυ-, o elemento θη e as terminações pessoais. Por exemplo, ἐλύθην é 1.ª singular e ἐλύθησαν é 3.ª plural. O nome «passivo» descreve esta série tradicional de formas; é necessário examinar o sentido de cada verbo em contexto antes de escolher a tradução.', examples: [{ greek: 'ἐλύθησαν', sourceKind: 'paradigm', focus: 'Aoristo passivo, 3.ª plural', note: 'Forma didática de λύω, não citação da passagem.' }], table: { title: 'λύω · aoristo passivo do indicativo', columns: ['Pessoa', 'Singular', 'Plural'], rows: [['1.ª', 'ἐλύθην', 'ἐλύθημεν'], ['2.ª', 'ἐλύθης', 'ἐλύθητε'], ['3.ª', 'ἐλύθη', 'ἐλύθησαν']], note: 'Paradigma em -θη-; existem também aoristos passivos de outras formações.' } },
      { id: 's2', title: '2 · Marcos 1:9: sujeito e agente', bodyPt: 'Em Mc 1:9, **Ἰησοῦς** é o sujeito recuperado pela concordância e pelo fio da frase: Jesus veio e **ἐβαπτίσθη**, «foi batizado». A expressão **ὑπὸ Ἰωάννου** indica João como agente da ação; ὑπό acompanha aqui um nome no genitivo. A direção ou local do batismo é introduzido por εἰς τὸν Ἰορδάνην. Não confunda a pessoa que recebe a ação com quem a realiza, nem suponha que toda construção passiva indique explicitamente o agente.', examples: [{ greek: 'ἐβαπτίσθη', sourceKind: 'nt', ref: 'Mc 1:9', strongs: 'G907', morphCode: 'V-API-3S', focus: 'Aoristo passivo, 3.ª singular', note: 'O sujeito é Jesus; ὑπὸ Ἰωάννου nomeia o agente.' }, { greek: 'ὑπὸ Ἰωάννου', sourceKind: 'nt', ref: 'Mc 1:9', verseId: 'MRK.1.9', focus: 'Agente expresso', note: '«Por João»; Ἰωάννου está no genitivo.' }] },
      { id: 's3', title: '3 · Forma passiva nem sempre significa passividade', bodyPt: 'Em Mc 4:41, **ἐφοβήθησαν** é etiquetado pelo corpus como aoristo passivo, 3.ª plural, de φοβέω; na frase, o sentido é «temeram» ou «ficaram com medo». Não é necessário inventar um agente nem traduzir «foram temidos». A morfologia em -θη- e a voz semântica não são equivalentes mecânicos. Além disso, há aoristos passivos sem θη: em Mc 7:35, ἠνοίγησαν («foram abertos / abriram-se») é um aoristo passivo de ἀνοίγω, 3.ª plural, sem θ. Não conclua que a ausência destas letras exclui sempre a análise passiva.', examples: [{ greek: 'ἐφοβήθησαν', sourceKind: 'nt', ref: 'Mc 4:41', strongs: 'G5399', morphCode: 'V-API-3P', focus: 'Forma passiva, sentido de temer', note: '«Temeram»; observe os participantes da cena.' }, { greek: 'ἠνοίγησαν', sourceKind: 'nt', ref: 'Mc 7:35', strongs: 'G455', morphCode: 'V-API-3P', focus: 'Aoristo passivo sem θ', note: '«Foram abertos / abriram-se»; o sujeito é αἱ ἀκοαί, os ouvidos.' }] },
      { id: 's4', title: '4 · Comparar sem confundir os tempos', bodyPt: 'Na mesma narrativa, **ἦλθεν** em Mc 1:9 é aoristo ativo de ἔρχομαι, 3.ª singular: «veio». Já **ἐγένετο** em 1:11 é aoristo médio de γίνομαι, «veio / surgiu» em referência à voz: é uma forma diferente do padrão em -θη-. Compare ainda **προσηύχετο** em 1:35, imperfeito médio de προσεύχομαι, «orava». O aumento não basta para identificar uma forma. O aoristo, por si só, não prova duração instantânea ou uma conclusão teológica.', examples: [{ greek: 'ἦλθεν', sourceKind: 'nt', ref: 'Mc 1:9', strongs: 'G2064', morphCode: 'V-AAI-3S', focus: 'Segundo aoristo ativo', note: '«Veio», com Jesus como sujeito.' }, { greek: 'προσηύχετο', sourceKind: 'nt', ref: 'Mc 1:35', strongs: 'G4336', morphCode: 'V-IMI-3S', focus: 'Imperfeito médio', note: '«Orava»; contraste com o aoristo passivo.' }] },
    ], traps: [
      { id: 't1', competencyId: passive, wrong: 'ἐλύθησαν é 1.ª singular do presente.', right: 'No paradigma é aoristo passivo, 3.ª plural.', why: 'A forma reúne aumento, θη e o final da 3.ª plural.', coachScript: 'Compare ἐλύθην e ἐλύθησαν; peça ao aluno que identifique o tempo e indique a pessoa e o número de cada forma.' },
      { id: 't2', competencyId: interpretation, wrong: 'Todas as formas de aoristo em -θη- devem ser traduzidas por «foi / foram» mais particípio.', right: 'A interpretação depende do verbo e da frase: ἐφοβήθησαν significa «temeram».', why: 'A etiqueta morfológica não determina sozinha a voz semântica.', coachScript: 'Leia Mc 1:9 e 4:41 e peça duas traduções naturais, comparando quem participa na ação em cada oração.' },
      { id: 't3', competencyId: active, wrong: 'ἦλθεν é aoristo passivo porque tem aumento.', right: 'ἦλθεν é aoristo ativo de ἔρχομαι, 3.ª singular.', why: 'O aumento ocorre também noutros tempos e vozes do indicativo.', coachScript: 'Peça o lema e a análise de ἦλθεν em Mc 1:9 e contraste a forma inteira com ἐβαπτίσθη no mesmo versículo.' },
      { id: 't4', competencyId: imperfect, wrong: 'προσηύχετο é aoristo passivo em -θη-.', right: 'É imperfeito médio de προσεύχομαι, 3.ª singular.', why: 'A forma e o lema precisam de análise própria.', coachScript: 'Compare προσηύχετο em Mc 1:35 com ἐβαπτίσθη em 1:9, indicando pessoa, tempo, voz e tradução contextual.' },
    ] },
    voz_alta: { instructionsPt: 'Leia o paradigma e depois acompanhe quem participa em cada oração.', items: [
      { id: 'v1', greek: 'ἐλύθην · ἐλύθης · ἐλύθη · ἐλύθημεν · ἐλύθητε · ἐλύθησαν', sourceKind: 'paradigm', focus: 'Aoristo passivo de λύω', competencyId: passive, echoTip: 'Diga as três pessoas do singular e depois as do plural.' },
      { id: 'v2', greek: 'ἐλύθην · ἐλύθησαν', sourceKind: 'paradigm', focus: '1.ª singular e 3.ª plural', competencyId: passive, echoTip: 'Compare os finais -ν e -σαν no paradigma.' },
      { id: 'v3', greek: 'ὑπὸ Ἰωάννου', sourceKind: 'nt', ref: 'Mc 1:9', verseId: 'MRK.1.9', focus: 'Agente expresso', competencyId: interpretation, echoTip: 'A expressão indica João como agente do batismo.' },
      { id: 'v4', greek: 'ἐφοβήθησαν', sourceKind: 'nt', ref: 'Mc 4:41', focus: 'Forma passiva e sentido', competencyId: interpretation, echoTip: 'Na cena, «temeram» é uma tradução natural.' },
      { id: 'v5', greek: 'ἦλθεν', sourceKind: 'nt', ref: 'Mc 1:9', focus: 'Aoristo ativo de ἔρχομαι', competencyId: active, echoTip: 'A forma significa «veio» no versículo.' },
      { id: 'v6', greek: 'προσηύχετο', sourceKind: 'nt', ref: 'Mc 1:35', focus: 'Imperfeito médio', competencyId: imperfect, echoTip: 'Compare «orava» com o aoristo do batismo.' },
    ] },
    lexico: { band: 'Lemas frequentes no NT · ≥35 ocorrências', items: [
      lemma('G907', 'βαπτίζω', 77, 'batizar', 'Mc 1:9', 'ἐβαπτίσθη', interpretation),
      lemma('G2064', 'ἔρχομαι', 631, 'vir, ir', 'Mc 1:9', 'ἦλθεν', active),
      lemma('G1096', 'γίνομαι', 667, 'acontecer, tornar-se', 'Mc 1:11', 'ἐγένετο', interpretation),
      lemma('G5259', 'ὑπό', 220, 'por, sob', 'Mc 1:9', 'ὑπὸ', interpretation),
      lemma('G2491', 'Ἰωάννης', 135, 'João', 'Mc 1:9', 'Ἰωάννου', interpretation),
      lemma('G3708', 'ὁράω', 476, 'ver', 'Mc 1:10', 'εἶδεν', active),
      lemma('G4151', 'πνεῦμα', 379, 'espírito, vento', 'Mc 1:10', 'πνεῦμα', interpretation),
      lemma('G3772', 'οὐρανός', 273, 'céu', 'Mc 1:10', 'οὐρανοὺς', interpretation),
      lemma('G5456', 'φωνή', 139, 'voz, som', 'Mc 1:11', 'φωνὴ', interpretation),
      lemma('G5207', 'υἱός', 375, 'filho', 'Mc 1:11', 'υἱός', interpretation),
      lemma('G5399', 'φοβέω', 95, 'temer; assustar', 'Mc 4:41', 'ἐφοβήθησαν', interpretation),
      lemma('G4336', 'προσεύχομαι', 85, 'orar', 'Mc 1:35', 'προσηύχετο', imperfect),
    ] },
    analise: { items: [
      form('p1', 'ἐλύθην', [['ἐ', 'aumento', 'Pista de passado no indicativo.'], ['λύ', 'tema', 'Tema de λύω.'], ['θη', 'elemento de aoristo passivo', 'Padrão -θη- neste paradigma.'], ['ν', 'final pessoal', '1.ª singular.']], 'Aoristo passivo: 1.ª singular', 'Presente ativo: 3.ª plural', 'Imperfeito médio: 2.ª singular', 0, passive),
      form('p2', 'ἐλύθης', [['ἐ', 'aumento', 'Pista de passado.'], ['λύ', 'tema', 'Tema de λύω.'], ['θη', 'elemento de aoristo passivo', 'Padrão em -θη-.'], ['ς', 'final pessoal', '2.ª singular.']], 'Aoristo passivo: 2.ª singular', 'Aoristo ativo: 1.ª plural', 'Presente médio: 3.ª plural', 1, passive),
      form('p3', 'ἐλύθη', [['ἐ', 'aumento', 'Pista de passado.'], ['λύ', 'tema', 'Tema de λύω.'], ['θη', 'elemento de aoristo passivo', 'Forma de 3.ª singular neste paradigma.']], 'Aoristo passivo: 3.ª singular', 'Imperfeito ativo: 1.ª plural', 'Presente ativo: 2.ª plural', 2, passive),
      form('p4', 'ἐλύθημεν', [['ἐ', 'aumento', 'Pista de passado.'], ['λύ', 'tema', 'Tema de λύω.'], ['θη', 'elemento de aoristo passivo', 'Padrão em -θη-.'], ['μεν', 'final pessoal', '1.ª plural.']], 'Aoristo passivo: 1.ª plural', 'Aoristo ativo: 3.ª singular', 'Presente médio: 2.ª singular', 0, passive),
      form('p5', 'ἐλύθητε', [['ἐ', 'aumento', 'Pista de passado.'], ['λύ', 'tema', 'Tema de λύω.'], ['θη', 'elemento de aoristo passivo', 'Padrão em -θη-.'], ['τε', 'final pessoal', '2.ª plural.']], 'Aoristo passivo: 2.ª plural', 'Presente ativo: 1.ª singular', 'Imperfeito médio: 3.ª plural', 1, passive),
      form('p6', 'ἐλύθησαν', [['ἐ', 'aumento', 'Pista de passado.'], ['λύ', 'tema', 'Tema de λύω.'], ['θη', 'elemento de aoristo passivo', 'Padrão em -θη-.'], ['σαν', 'final pessoal', '3.ª plural.']], 'Aoristo passivo: 3.ª plural', 'Presente médio: 2.ª singular', 'Aoristo ativo: 1.ª singular', 2, passive),
      form('p7', 'ἐβαπτίσθη', [['ἐβαπτίσθη', 'forma em contexto', 'Aoristo passivo de βαπτίζω, 3.ª singular.']], 'Aoristo passivo de βαπτίζω: 3.ª singular', 'Presente ativo: 2.ª plural', 'Imperfeito médio: 1.ª singular', 0, interpretation, { ref: 'Mc 1:9', strongs: 'G907', morphCode: 'V-API-3S' }),
      form('p8', 'ἐφοβήθησαν', [['ἐφοβήθησαν', 'forma em contexto', 'Aoristo de forma passiva, 3.ª plural; na frase, «temeram».']], 'Aoristo de forma passiva: 3.ª plural, «temeram»', 'Presente ativo: 2.ª singular', 'Aoristo de sentido obrigatório «foram temidos»', 1, interpretation, { ref: 'Mc 4:41', strongs: 'G5399', morphCode: 'V-API-3P' }),
      form('p9', 'ἦλθεν', [['ἦλθεν', 'forma em contexto', 'Aoristo ativo de ἔρχομαι, 3.ª singular.']], 'Aoristo ativo de ἔρχομαι: 3.ª singular', 'Imperfeito médio: 2.ª plural', 'Aoristo passivo: 1.ª plural', 2, active, { ref: 'Mc 1:9', strongs: 'G2064', morphCode: 'V-AAI-3S' }),
      form('p10', 'προσηύχετο', [['προσηύχετο', 'forma em contexto', 'Imperfeito médio de προσεύχομαι, 3.ª singular.']], 'Imperfeito médio de προσεύχομαι: 3.ª singular', 'Aoristo ativo: 1.ª plural', 'Aoristo passivo: 2.ª plural', 0, imperfect, { ref: 'Mc 1:35', strongs: 'G4336', morphCode: 'V-IMI-3S' }),
    ] },
    workbook: { grToPt: [
      { id: 'w1', verseId: 'MRK.1.9', ref: 'Mc 1:9', greek: 'ἐβαπτίσθη εἰς τὸν Ἰορδάνην ὑπὸ Ἰωάννου', taskPt: 'Traduza o segmento e identifique o agente e o sujeito no contexto.', competencyId: interpretation, hints: ['ἐβαπτίσθη: foi batizado.', 'ὑπὸ Ἰωάννου: por João; o sujeito é Jesus.'], rubric: [{ id: 'r1', labelPt: 'Traduz a ação como «foi batizado»', required: true }, { id: 'r2', labelPt: 'Inclui o Jordão', required: true }, { id: 'r3', labelPt: 'Identifica João como agente e Jesus como sujeito', required: true }], referencePt: 'Foi batizado no Jordão por João.', alternativesPt: [{ text: 'Foi batizado por João no rio Jordão.', whenValid: 'Se mantiver Jesus como sujeito recuperado da frase.' }], commentaryPt: 'Ἰησοῦς aparece antes no versículo. ὑπὸ Ἰωάννου identifica João como agente; εἰς indica direção/local no contexto.' },
      { id: 'w2', verseId: 'MRK.1.11', ref: 'Mc 1:11', greek: 'φωνὴ ἐγένετο ἐκ τῶν οὐρανῶν', taskPt: 'Traduza a oração e identifique o sujeito de ἐγένετο.', competencyId: interpretation, hints: ['φωνή: voz.', 'ἐκ τῶν οὐρανῶν: dos céus.'], rubric: [{ id: 'r1', labelPt: 'Identifica «uma voz» como sujeito', required: true }, { id: 'r2', labelPt: 'Traduz a vinda ou surgimento da voz', required: true }, { id: 'r3', labelPt: 'Inclui «dos céus»', required: true }], referencePt: 'Uma voz veio dos céus.', alternativesPt: [{ text: 'Surgiu uma voz dos céus.', whenValid: 'Se preservar a voz como sujeito e a origem expressa.' }], commentaryPt: 'ἐγένετο é aoristo médio de γίνομαι, não o paradigma passivo em -θη-.' },
    ], ptToGr: [
      { id: 'pg1', promptPt: 'Escreva «por João» como em Mc 1:9.', competencyId: interpretation, hints: ['Use ὑπό.', 'Escreva Ἰωάννου no genitivo.'], acceptedForms: ['ὑπὸ Ἰωάννου', 'ὑπὸ Ἰωάννου.'], referenceGreek: 'ὑπὸ Ἰωάννου', commentaryPt: 'A grafia ὑπὸ corresponde ao texto perante Ἰωάννου.' },
      { id: 'pg2', promptPt: 'Escreva a 3.ª plural do aoristo passivo de λύω.', competencyId: passive, hints: ['Comece por ἐλύθη-.', 'O final é -σαν.'], acceptedForms: ['ἐλύθησαν', 'ἐλύθησαν.'], referenceGreek: 'ἐλύθησαν', commentaryPt: 'Forma didática do paradigma; o sentido precisa de uma frase.' },
    ], explainForm: [{ id: 'ex1', promptPt: 'Explique por que ἐβαπτίσθη e ἐφοβήθησαν não exigem a mesma construção portuguesa.', competencyId: interpretation, trapId: 't2', hintPt: 'Distinga a etiqueta formal, o lema e os participantes em cada contexto.', requiredNotions: [{ id: 'n1', labelPt: 'Identifica Jesus como batizado e João como agente em Mc 1:9', required: true }, { id: 'n2', labelPt: 'Interpreta ἐφοβήθησαν como «temeram» em Mc 4:41', required: true }, { id: 'n3', labelPt: 'Distingue forma morfológica de sentido contextual', required: true }], modelAnswerPt: 'Em Mc 1:9, ἐβαπτίσθη é aoristo de forma e sentido passivos: Jesus foi batizado e ὑπὸ Ἰωάννου identifica João como agente. Em Mc 4:41, ἐφοβήθησαν também recebe a etiqueta de aoristo passivo no corpus, mas significa «temeram» na cena. A forma morfológica não obriga sempre à mesma construção portuguesa; é preciso considerar o lema, os participantes e a frase.' }] },
    leitura: { track: 'mark', title: 'Marcos 1:9–13 · batismo e participantes', verseIds: ['MRK.1.9', 'MRK.1.10', 'MRK.1.11', 'MRK.1.12', 'MRK.1.13'], rareWordThresholdFreq: 30, preStudyStrongs: ['G3478', 'G2446', 'G4977', 'G4058', 'G2106', 'G5062'],
      chunks: [{ id: 'c1', verseId: 'MRK.1.9', greek: 'ἦλθεν Ἰησοῦς', taskPt: 'Identifique verbo ativo e sujeito.', competencyId: active }, { id: 'c2', verseId: 'MRK.1.9', greek: 'ἐβαπτίσθη εἰς τὸν Ἰορδάνην ὑπὸ Ἰωάννου', taskPt: 'Identifique verbo passivo, lugar e agente.', competencyId: interpretation }, { id: 'c3', verseId: 'MRK.1.11', greek: 'φωνὴ ἐγένετο ἐκ τῶν οὐρανῶν', taskPt: 'Identifique o sujeito do aoristo médio.', competencyId: interpretation }],
      observations: [{ id: 'o1', verseId: 'MRK.1.9', promptPt: 'Selecione o verbo «foi batizado».', expectedTokens: ['ἐβαπτίσθη'], feedbackPt: 'ἐβαπτίσθη é aoristo passivo, 3.ª singular, de βαπτίζω.', competencyId: passive }, { id: 'o2', verseId: 'MRK.1.9', promptPt: 'Selecione as duas palavras «por João».', expectedTokens: ['ὑπὸ', 'Ἰωάννου'], feedbackPt: 'ὑπὸ Ἰωάννου identifica o agente do batismo.', competencyId: interpretation }, { id: 'o3', verseId: 'MRK.1.11', promptPt: 'Selecione o sujeito «voz» e o verbo «veio / surgiu».', expectedTokens: ['φωνὴ', 'ἐγένετο'], feedbackPt: 'φωνὴ é sujeito de ἐγένετο, aoristo médio.', competencyId: interpretation }] },
    avaliacao: { passPct: 80, competencyMasteryPct: 80, items: [
      question('a1', passive, 'ἐλύθη é:', 'Aoristo passivo, 3.ª singular', 'Presente ativo, 2.ª plural', 'Imperfeito médio, 1.ª singular', 0, 'É a 3.ª singular do paradigma.', 't1'),
      question('a2', interpretation, 'Em Mc 1:9, quem é batizado?', 'Jesus, sujeito da frase', 'João, agente expresso', 'O Jordão', 1, 'Acompanhe Ἰησοῦς na frase.'),
      question('a3', active, 'ἦλθεν em Mc 1:9 é:', 'Aoristo ativo de ἔρχομαι, 3.ª singular', 'Aoristo passivo, 1.ª plural', 'Imperfeito médio, 2.ª plural', 2, 'O aumento não basta para identificar a voz.', 't3'),
      question('a4', imperfect, 'προσηύχετο em Mc 1:35 é:', 'Imperfeito médio, 3.ª singular', 'Aoristo passivo, 2.ª plural', 'Presente ativo, 1.ª plural', 0, 'O lema é προσεύχομαι: «orava».', 't4'),
      question('a5', passive, 'ἐλύθην no paradigma é:', 'Aoristo passivo, 1.ª singular', 'Aoristo ativo, 3.ª plural', 'Presente ativo, 2.ª singular', 1, 'O final -ν corresponde à 1.ª singular.'),
      question('a6', interpretation, 'ὑπὸ Ἰωάννου em Mc 1:9 indica:', 'João como agente do batismo', 'O Jordão como sujeito', 'Jesus como agente gramatical expresso', 2, 'ὑπό com genitivo identifica aqui o agente.'),
      question('a7', active, 'εἶδεν em Mc 1:10 é:', 'Aoristo ativo de ὁράω, 3.ª singular', 'Presente médio de γίνομαι', 'Imperfeito passivo, 1.ª plural', 0, 'εἶδεν significa «viu» no relato.'),
      question('a8', imperfect, 'ἐλύοντο no paradigma anterior é:', 'Imperfeito médio-passivo, 3.ª plural', 'Aoristo passivo, 3.ª singular', 'Presente ativo, 1.ª singular', 1, 'Compare -οντο com -θησαν.'),
      question('a9', passive, 'ἐλύθητε no paradigma é:', 'Aoristo passivo, 2.ª plural', 'Presente ativo, 3.ª singular', 'Imperfeito ativo, 1.ª plural', 2, 'O final -τε indica 2.ª plural neste paradigma.'),
      question('a10', interpretation, 'ἐφοβήθησαν em Mc 4:41 traduz-se naturalmente:', 'Temeram / ficaram com medo', 'Foram necessariamente temidos', 'Batizaram João', 0, 'O sentido não é um passivo português obrigatório.', 't2'),
      question('a11', active, 'ἔλαβον em Jo 1:12 é, no contexto:', 'Aoristo ativo, 3.ª plural', 'Presente passivo, 2.ª singular', 'Imperfeito médio, 1.ª plural', 1, 'ὅσοι é o sujeito plural no contexto.'),
      question('a12', imperfect, 'ἐλύετο no paradigma é:', 'Imperfeito médio-passivo, 3.ª singular', 'Aoristo passivo, 1.ª plural', 'Presente ativo, 2.ª plural', 2, 'Compare com ἐλύθη.'),
      question('a13', passive, 'ἐλύθησαν é:', 'Aoristo passivo, 3.ª plural', 'Presente ativo, 1.ª singular', 'Imperfeito médio, 2.ª singular', 0, 'O final -σαν corresponde à 3.ª plural.', 't1'),
      question('a14', interpretation, 'ἠνοίγησαν em Mc 7:35 mostra que:', 'Há aoristos passivos sem θη', 'Todo aoristo passivo contém θη', 'Nenhum aoristo pode ser passivo', 1, 'ἠνοίγησαν é aoristo passivo sem θ; o paradigma em -θη- não é o único.'),
      question('a15', active, 'O aumento ἐ- por si só prova que uma forma é passiva?', 'Não; é necessário analisar a forma inteira', 'Sim, em todos os verbos', 'Sim, se houver sujeito', 2, 'O aumento ocorre em outros padrões do indicativo.'),
      question('a16', imperfect, 'ἐλυόμεθα é:', 'Imperfeito médio-passivo, 1.ª plural', 'Aoristo passivo, 3.ª singular', 'Presente ativo, 2.ª plural', 0, 'É o paradigma de imperfeito estudado em 1.7.'),
    ], remediationChecks: [
      question('rc1', passive, 'ἐλύθησαν no paradigma é:', 'Aoristo passivo, 3.ª plural', 'Presente ativo, 2.ª singular', 'Imperfeito médio, 1.ª plural', 0, 'Compare o final com ἐλύθην.', 't1'),
      question('rc2', interpretation, 'ἐφοβήθησαν em Mc 4:41 significa:', 'Temeram', 'Foram obrigatoriamente temidos', 'Batizaram', 1, 'Analise o significado no contexto.', 't2'),
      question('rc3', active, 'ἦλθεν em Mc 1:9 é:', 'Aoristo ativo de ἔρχομαι', 'Aoristo passivo de βαπτίζω', 'Imperfeito médio de προσεύχομαι', 2, 'O aumento isolado não determina a voz.', 't3'),
      question('rc4', imperfect, 'προσηύχετο em Mc 1:35 é:', 'Imperfeito médio de προσεύχομαι', 'Aoristo passivo de λύω', 'Presente ativo de ὁράω', 0, 'O sentido é «orava».', 't4'),
    ] },
  },
};
