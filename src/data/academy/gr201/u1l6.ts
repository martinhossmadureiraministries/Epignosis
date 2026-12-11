import type { AcademyAssessmentItem, AcademyLesson, AcademyParsingItem } from '../../../lib/academy/types';

const middle = 'gr201.verb.present_middle_passive';
const voice = 'gr201.verb.voice_context';
const aorist = 'gr201.verb.second_aorist';
const first = 'gr201.verb.aorist_active';

function question(id: string, competencyId: string, promptPt: string, correct: string, wrong1: string, wrong2: string, correctIndex: number, feedbackPt: string, trapId?: string): AcademyAssessmentItem {
  const options = [wrong1, wrong2];
  options.splice(correctIndex, 0, correct);
  return { id, competencyId, promptPt, options, correctIndex, feedbackPt, remediation: { block: 'exposicao', actionPt: 'Releia o paradigma e identifique o verbo e os participantes no contexto.', ...(trapId ? { trapId } : {}) } };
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

/** Em validação: introdução ao presente, não um tratamento completo das vozes gregas. */
export const GR201_U1_L6: AcademyLesson = {
  schema: 'academy.v1', id: 'gr201-u1-l6', code: 'GR201 · 1.6', courseId: 'GR201', semester: 2,
  unitId: 'gr201-u1', unitTitle: 'Unidade 1 · Fundamentos do Verbo', unitIndex: 1, lessonIndex: 6,
  title: 'Voz média e passiva no presente',
  subtitle: 'Formas partilhadas, participantes e leitura em Marcos 2:3–8.',
  status: 'model_for_review', anchorLabel: 'Mc 2:3–8 · Jo 1:38',
  summaryWatchPt: 'λύομαι, λύῃ, λύεται, λυόμεθα, λύεσθε e λύονται formam o presente médio-passivo de λύω. As mesmas formas podem ter interpretação média ou passiva: é preciso considerar o verbo e o contexto. Em Mc 2:3, ἔρχονται tem forma média e significa «vêm»; em 2:5, ἀφίενταί é passivo no contexto e tem como sujeito αἱ ἁμαρτίαι.',
  readingTrackHint: { bookOrder: 41, chapter: 2, label: 'Marcos 2 inteiro' },
  competencies: [middle, voice, aorist, first],
  blocks: {
    objetivos: { estimatedMin: 55,
      prerequisites: ['GR201 · 1.1: presente ativo, pessoa e número.', 'GR201 · 1.4–1.5: primeiro e segundo aoristo ativo.'],
      outcomes: ['Reconhecer as seis formas do presente médio-passivo temático de λύω.', 'Distinguir uma forma morfológica partilhada da interpretação de voz em contexto.', 'Identificar sujeito e participantes em formas médias e passivas de Marcos 2.', 'Rever aoristos ativos sem projetar automaticamente a voz de um tempo noutro.'],
      strands: ['input', 'form', 'output', 'fluency'],
      companionRefs: [{ work: 'Mounce, Básico do Grego Bíblico', locator: 'presente médio e passivo do indicativo' }, { work: 'Merkle & Plummer, Beginning with New Testament Greek', locator: 'voz média, passiva e verbos com forma média' }],
      diagnosticPrompt: 'Em ἔρχονται φέροντες, quem se desloca? A terminação de ἔρχονται obriga a uma tradução passiva?',
    },
    exposicao: {
      sections: [
        { id: 's1', title: '1 · O que a forma mostra — e o que não mostra', bodyPt: 'Em Mc 2:3, **ἔρχονται φέροντες** apresenta pessoas que «vêm trazendo» alguém; **ἔρχονται** é presente do indicativo de ἔρχομαι, 3.ª plural, com forma média segundo o corpus. O seu sentido nesta oração não é «são vindos» nem exige que a ação recaia sobre si próprios. Em Mc 2:8, **διαλογίζεσθε** tem forma média, 2.ª plural, e pode ser traduzido «pensais / raciocinais». O lema e a oração ajudam a interpretar a voz: a etiqueta morfológica é uma pista, não uma tradução automática.', examples: [{ greek: 'ἔρχονται φέροντες', sourceKind: 'nt', ref: 'Mc 2:3', verseId: 'MRK.2.3', focus: 'Forma média e sentido contextual', note: '«Vêm trazendo»; o particípio será aprofundado depois.' }, { greek: 'διαλογίζεσθε', sourceKind: 'nt', ref: 'Mc 2:8', strongs: 'G1260', morphCode: 'V-PMI-2P', focus: 'Forma média, 2.ª plural', note: '«Pensais / raciocinais» na pergunta.' }] },
        { id: 's2', title: '2 · Paradigma de λύω no presente', bodyPt: 'No presente do indicativo de λύω, o paradigma médio-passivo é **λύομαι, λύῃ (também λύει), λύεται, λυόμεθα, λύεσθε, λύονται**. As formas são comuns às interpretações médias e passivas neste tempo; por si só não especificam qual é apropriada. Compare λύομεν «soltamos» com λυόμεθα: ambas são 1.ª plural, mas a segunda tem forma médio-passiva. A variante λύει da 2.ª singular médio-passiva coincide graficamente com λύει ativo, 3.ª singular; o contexto é necessário. A tradução varia com a construção.', examples: [{ greek: 'λύεται', sourceKind: 'paradigm', focus: 'Forma didática, 3.ª singular', note: 'Pode ser interpretada conforme a frase, não automaticamente como passiva.' }], table: { title: 'λύω · presente médio-passivo do indicativo', columns: ['Pessoa', 'Singular', 'Plural'], rows: [['1.ª', 'λύομαι', 'λυόμεθα'], ['2.ª', 'λύῃ / λύει', 'λύεσθε'], ['3.ª', 'λύεται', 'λύονται']], note: 'Paradigma didático: as formas são partilhadas por médio e passivo no presente.' } },
        { id: 's3', title: '3 · Sujeito e voz passiva', bodyPt: 'Em Mc 2:5, **ἀφίενταί σου αἱ ἁμαρτίαι** pode ser traduzido «os teus pecados são perdoados». O sujeito plural é **αἱ ἁμαρτίαι**, não a pessoa designada por σου. O corpus analisa ἀφίενταί como presente passivo do indicativo, 3.ª plural, de ἀφίημι: verbo de formação própria, não um paradigma regular de λύω. O agente do perdão não está expresso nesta oração; não o acrescente como se fosse uma palavra do texto. A interpretação do relato completo exige atenção ao contexto mais amplo.', examples: [{ greek: 'ἀφίενταί σου αἱ ἁμαρτίαι', sourceKind: 'nt', ref: 'Mc 2:5', verseId: 'MRK.2.5', focus: 'Passivo e sujeito plural', note: '«Os teus pecados são perdoados»; o agente não é expresso nesta oração.' }] },
        { id: 's4', title: '4 · Participantes e revisão: não confundir tempos', bodyPt: 'A voz média envolve relações entre o sujeito e a situação de vários tipos, conforme o verbo e o contexto; não significa sempre «a si mesmo». No presente, médio e passivo partilham formas, mas a interpretação requer mais informação. Em Jo 1:38 **λέγεται** é analisado como presente passivo, «é dito», numa explicação que inclui «traduzido»; em Jo 1:11 **ἦλθεν** é aoristo ativo de ἔρχομαι, não presente médio. Não transfira automaticamente a etiqueta de voz entre tempos. Formas como o particípio αἰρόμενον em Mc 2:3 antecipam um estudo próprio de particípios.', examples: [{ greek: 'λέγεται', sourceKind: 'nt', ref: 'Jo 1:38', strongs: 'G3004', morphCode: 'V-PPI-3S', focus: 'Presente passivo, 3.ª singular', note: 'Na explicação entre parênteses, «é dito», com μεθερμηνευόμενον («traduzido»).' }, { greek: 'ἦλθεν', sourceKind: 'nt', ref: 'Jo 1:11', strongs: 'G2064', morphCode: 'V-AAI-3S', focus: 'Revisão do aoristo ativo', note: 'Compare com o presente médio ἔρχονται.' }] },
        { id: 's5', title: '5 · γίνομαι: acontecer em contexto', bodyPt: 'Em Mc 2:21, **καὶ χεῖρον σχίσμα γίνεται** descreve um rasgão pior que acontece ou surge. O corpus analisa **γίνεται** como presente médio do indicativo, 3.ª singular de γίνομαι. A forma média não impõe uma tradução passiva ou reflexiva mecânica. Compare com **ἐγένετο** em Jo 1:14: aoristo médio do mesmo lema, igualmente 3.ª singular. O significado exato depende de cada frase; o paradigma da oficina permanece em revisão.', examples: [{ greek: 'καὶ χεῖρον σχίσμα γίνεται', sourceKind: 'nt', ref: 'Mc 2:21', verseId: 'MRK.2.21', strongs: 'G1096', morphCode: 'V-PMI-3S', focus: 'Presente médio, 3.ª singular', note: '«E acontece / surge um rasgão pior».' }, { greek: 'ὁ λόγος σὰρξ ἐγένετο', sourceKind: 'nt', ref: 'Jo 1:14', verseId: 'JHN.1.14', strongs: 'G1096', morphCode: 'V-AMI-3S', focus: 'Comparação com aoristo médio', note: '«O Verbo se tornou carne».' }] },
      ],
      traps: [
        { id: 't1', competencyId: middle, wrong: 'Uma terminação do presente médio-passivo prova que a interpretação é passiva.', right: 'Médio e passivo partilham formas no presente; considere verbo e contexto.', why: 'Forma partilhada não decide por si só a interpretação.', coachScript: 'Compare ἔρχονται em Mc 2:3 com ἀφίενταί em 2:5; peça os sujeitos e explique por que as traduções diferem.' },
        { id: 't2', competencyId: voice, wrong: 'Voz média significa sempre que o sujeito faz algo a si mesmo.', right: 'A interpretação da média varia conforme o verbo e a construção.', why: 'Um reflexivo português não traduz automaticamente toda a voz média.', coachScript: 'Leia ἔρχονται φέροντες em Mc 2:3 e pergunte por que «vêm» é mais adequado do que uma tradução reflexiva mecânica.' },
        { id: 't3', competencyId: aorist, wrong: 'ἦλθεν é médio porque o presente ἔρχομαι tem forma média.', right: 'ἦλθεν é aoristo ativo do indicativo, 3.ª singular.', why: 'A voz deve ser identificada em cada forma e tempo.', coachScript: 'Peça ao aluno que confronte ἔρχονται em Mc 2:3 com ἦλθεν em Jo 1:11, indicando a análise de cada forma.' },
        { id: 't4', competencyId: first, wrong: 'ἠγάπησεν é presente passivo porque termina em -εν.', right: 'É aoristo ativo de ἀγαπάω, 3.ª singular.', why: 'Um final isolado não basta para classificar uma forma.', coachScript: 'Compare ἠγάπησεν em 1 Jo 4:10 com o paradigma do aoristo e peça sujeito, tempo, voz e pessoa na oração.' },
      ],
    },
    voz_alta: { instructionsPt: 'Leia o paradigma e depois procure os sujeitos nas frases.', items: [
      { id: 'v1', greek: 'λύομαι · λύῃ · λύεται · λυόμεθα · λύεσθε · λύονται', sourceKind: 'paradigm', focus: 'Presente médio-passivo de λύω', competencyId: middle, echoTip: 'Diga pessoa e número; deixe a escolha entre médio e passivo para o contexto.' },
      { id: 'v2', greek: 'λύομεν · λυόμεθα', sourceKind: 'paradigm', focus: 'Ativo e forma médio-passiva', competencyId: middle, echoTip: 'As duas formas são 1.ª plural, mas têm formas de voz diferentes.' },
      { id: 'v3', greek: 'ἔρχονται φέροντες', sourceKind: 'nt', ref: 'Mc 2:3', verseId: 'MRK.2.3', focus: 'Forma média em contexto', competencyId: voice, echoTip: '«Vêm trazendo»; reconheça o verbo antes de traduzir.' },
      { id: 'v4', greek: 'ἀφίενταί σου αἱ ἁμαρτίαι', sourceKind: 'nt', ref: 'Mc 2:5', verseId: 'MRK.2.5', focus: 'Passivo e sujeito', competencyId: voice, echoTip: 'ἀφίενταί σου | αἱ ἁμαρτίαι.' },
      { id: 'v5', greek: 'διαλογίζεσθε ἐν ταῖς καρδίαις ὑμῶν', sourceKind: 'nt', ref: 'Mc 2:8', verseId: 'MRK.2.8', focus: 'Médio, 2.ª plural', competencyId: middle, echoTip: 'διαλογίζεσθε | ἐν ταῖς καρδίαις ὑμῶν.' },
      { id: 'v6', greek: 'εἰς τὰ ἴδια ἦλθεν', sourceKind: 'nt', ref: 'Jo 1:11', verseId: 'JHN.1.11', focus: 'Revisão: aoristo ativo', competencyId: aorist, echoTip: 'ἦλθεν é ativo, embora o presente ἔρχομαι tenha forma média.' },
    ] },
    lexico: { band: 'Lemas frequentes no NT · ≥35 ocorrências', items: [
      lemma('G2064', 'ἔρχομαι', 631, 'vir, ir', 'Mc 2:3', 'ἔρχονται', middle),
      lemma('G863', 'ἀφίημι', 143, 'deixar, perdoar', 'Mc 2:5', 'ἀφίενταί', voice),
      lemma('G266', 'ἁμαρτία', 172, 'pecado', 'Mc 2:5', 'ἁμαρτίαι', voice),
      lemma('G4102', 'πίστις', 242, 'fé, confiança', 'Mc 2:5', 'πίστιν', voice),
      lemma('G2588', 'καρδία', 156, 'coração', 'Mc 2:8', 'καρδίαις', voice),
      lemma('G1410', 'δύναμαι', 209, 'poder, ser capaz', 'Mc 2:7', 'δύναται', middle),
      lemma('G3004', 'λέγω', 2345, 'dizer', 'Mc 2:5', 'λέγει', voice),
      lemma('G444', 'ἄνθρωπος', 550, 'pessoa, ser humano', 'Mc 2:10', 'ἀνθρώπου', voice),
      lemma('G2316', 'θεός', 1307, 'Deus', 'Mc 2:7', 'θεός', voice),
      lemma('G2983', 'λαμβάνω', 258, 'receber, tomar', 'Jo 1:12', 'ἔλαβον', aorist),
      lemma('G3708', 'ὁράω', 476, 'ver', 'Mc 1:16', 'εἶδεν', aorist),
      lemma('G25', 'ἀγαπάω', 143, 'amar', '1 Jo 4:10', 'ἠγάπησεν', first),
    ] },
    analise: { items: [
      form('p1', 'λύομαι', [['λύ', 'tema', 'Tema de λύω.'], ['ομαι', 'final médio-passivo', '1.ª singular do presente.']], 'Presente médio-passivo: 1.ª singular', 'Aoristo ativo: 3.ª plural', 'Imperfeito ativo: 2.ª singular', 0, middle),
      form('p2', 'λύῃ', [['λύῃ', 'forma completa', 'No paradigma indicado, presente médio-passivo, 2.ª singular; outras análises podem depender do contexto.']], 'No paradigma: presente médio-passivo, 2.ª singular', 'Imperfeito ativo: 3.ª plural', 'Aoristo ativo: 1.ª singular', 1, middle),
      form('p3', 'λύεται', [['λύ', 'tema', 'Tema de λύω.'], ['εται', 'final médio-passivo', '3.ª singular do presente.']], 'Presente médio-passivo: 3.ª singular', 'Futuro ativo: 2.ª plural', 'Aoristo ativo: 1.ª plural', 2, middle),
      form('p4', 'λυόμεθα', [['λυ', 'tema', 'Tema de λύω.'], ['όμεθα', 'final médio-passivo', '1.ª plural do presente.']], 'Presente médio-passivo: 1.ª plural', 'Aoristo ativo: 3.ª singular', 'Imperfeito ativo: 2.ª singular', 0, middle),
      form('p5', 'λύεσθε', [['λύ', 'tema', 'Tema de λύω.'], ['εσθε', 'final médio-passivo', '2.ª plural do presente.']], 'Presente médio-passivo: 2.ª plural', 'Presente ativo: 3.ª singular', 'Aoristo ativo: 1.ª plural', 1, middle),
      form('p6', 'λύονται', [['λύ', 'tema', 'Tema de λύω.'], ['ονται', 'final médio-passivo', '3.ª plural do presente.']], 'Presente médio-passivo: 3.ª plural', 'Imperfeito ativo: 1.ª singular', 'Aoristo ativo: 2.ª plural', 2, middle),
      form('p7', 'ἔρχονται', [['ἔρχονται', 'forma em contexto', 'Presente com forma média de ἔρχομαι; em Mc 2:3 significa «vêm».']], 'Presente médio de ἔρχομαι: 3.ª plural', 'Presente passivo obrigatório: «são vindos»', 'Aoristo ativo: 1.ª singular', 0, voice, { ref: 'Mc 2:3', strongs: 'G2064', morphCode: 'V-PMI-3P' }),
      form('p8', 'ἀφίενταί', [['ἀφίενταί', 'forma em contexto', 'Presente passivo de ἀφίημι; verbo de formação própria, com acento no texto perante σου.']], 'Presente passivo de ἀφίημι: 3.ª plural', 'Aoristo ativo: 1.ª singular', 'Futuro médio: 2.ª singular', 1, voice, { ref: 'Mc 2:5', strongs: 'G863', morphCode: 'V-PPI-3P' }),
      form('p9', 'ἦλθεν', [['ἦλθεν', 'forma em contexto', 'Aoristo ativo de ἔρχομαι, 3.ª singular.']], 'Aoristo ativo de ἔρχομαι: 3.ª singular', 'Presente médio: 3.ª plural', 'Imperfeito passivo: 2.ª singular', 2, aorist, { ref: 'Jo 1:11', strongs: 'G2064', morphCode: 'V-AAI-3S' }),
      form('p10', 'ἠγάπησεν', [['ἠ', 'início aumentado', 'Aumento temporal.'], ['γάπη', 'tema', 'Tema de ἀγαπάω.'], ['σεν', 'final aorista', '3.ª singular com ν móvel.']], 'Aoristo ativo de ἀγαπάω: 3.ª singular', 'Presente médio: 2.ª singular', 'Futuro passivo: 3.ª plural', 0, first, { ref: '1 Jo 4:10', strongs: 'G25', morphCode: 'V-AAI-3S' }),
    ] },
    workbook: {
      grToPt: [
        { id: 'w1', verseId: 'MRK.2.3', ref: 'Mc 2:3', greek: 'ἔρχονται φέροντες πρὸς αὐτὸν παραλυτικὸν', taskPt: 'Traduza a frase e identifique quem é trazido.', competencyId: voice, hints: ['ἔρχονται: vêm; φέροντες: trazendo.', 'παραλυτικόν refere-se ao paralítico trazido.'], rubric: [{ id: 'r1', labelPt: 'Traduz «vêm» sem passivo artificial', required: true }, { id: 'r2', labelPt: 'Inclui a ação de trazer', required: true }, { id: 'r3', labelPt: 'Identifica o paralítico e «a ele»', required: true }], referencePt: 'Vêm trazendo-lhe um paralítico.', alternativesPt: [{ text: 'Vêm trazendo um paralítico a ele.', whenValid: 'Se o referente de αὐτόν se mantiver no contexto.' }], commentaryPt: 'ἔρχονται é forma média, mas o português natural neste contexto é «vêm». O particípio será estudado em profundidade depois.' },
        { id: 'w2', verseId: 'MRK.2.5', ref: 'Mc 2:5', greek: 'ἀφίενταί σου αἱ ἁμαρτίαι', taskPt: 'Traduza e identifique o sujeito do verbo passivo.', competencyId: voice, hints: ['αἱ ἁμαρτίαι é plural: «os pecados».', 'σου indica «teus» no contexto.'], rubric: [{ id: 'r1', labelPt: 'Traduz a ideia de perdão', required: true }, { id: 'r2', labelPt: 'Identifica «os pecados» como sujeito', required: true }, { id: 'r3', labelPt: 'Inclui «teus» e a construção passiva', required: true }], referencePt: 'Os teus pecados são perdoados.', alternativesPt: [{ text: 'Os teus pecados estão perdoados.', whenValid: 'Como formulação contextual; não implica que o texto expresse o agente.' }], commentaryPt: 'O sujeito é αἱ ἁμαρτίαι. A oração não nomeia o agente do perdão.' },
      ],
      ptToGr: [
        { id: 'pg1', promptPt: 'Escreva «vêm trazendo» como em Mc 2:3.', competencyId: middle, hints: ['Use ἔρχονται.', 'Depois escreva φέροντες.'], acceptedForms: ['ἔρχονται φέροντες', 'ἔρχονται φέροντες.'], referenceGreek: 'ἔρχονται φέροντες', commentaryPt: 'O particípio φέροντες não é o verbo finito ἔρχονται.' },
        { id: 'pg2', promptPt: 'Escreva «os teus pecados são perdoados» na ordem de Mc 2:5.', competencyId: voice, hints: ['Comece por ἀφίενταί σου.', 'Termine com αἱ ἁμαρτίαι.'], acceptedForms: ['ἀφίενταί σου αἱ ἁμαρτίαι', 'ἀφίενταί σου αἱ ἁμαρτίαι.'], referenceGreek: 'ἀφίενταί σου αἱ ἁμαρτίαι', commentaryPt: 'A forma reproduz o acento do texto diante do enclítico σου.' },
      ],
      explainForm: [{ id: 'ex1', promptPt: 'Explique por que ἔρχονται e ἀφίενταί não devem receber a mesma tradução automática.', competencyId: voice, trapId: 't1', hintPt: 'Diferencie forma, lema, participantes e interpretação na oração.', requiredNotions: [{ id: 'n1', labelPt: 'Identifica ἔρχονται como forma média com sentido «vêm»', required: true }, { id: 'n2', labelPt: 'Identifica a leitura passiva e o sujeito de ἀφίενταί', required: true }, { id: 'n3', labelPt: 'Explica que o contexto e o verbo ajudam a decidir', required: true }], modelAnswerPt: 'Em Mc 2:3, ἔρχονται é presente de ἔρχομαι, 3.ª plural, com forma média e sentido «vêm». Em Mc 2:5, ἀφίενταί é presente passivo de ἀφίημι, 3.ª plural, e o sujeito é αἱ ἁμαρτίαι: «os teus pecados são perdoados». As formas médias e passivas do presente podem coincidir, mas cada verbo e a construção precisam de ser observados. A terminação não justifica uma tradução passiva ou reflexiva automática.' }],
    },
    leitura: { track: 'mark', title: 'Marcos 2:3–8 · quem vem, quem é perdoado?', verseIds: ['MRK.2.3', 'MRK.2.4', 'MRK.2.5', 'MRK.2.6', 'MRK.2.7', 'MRK.2.8'], rareWordThresholdFreq: 30, preStudyStrongs: ['G2064', 'G863', 'G266', 'G4102', 'G2588'],
      chunks: [{ id: 'c1', verseId: 'MRK.2.3', greek: 'ἔρχονται φέροντες', taskPt: 'Identifique o verbo finito e interprete a forma média.', competencyId: voice }, { id: 'c2', verseId: 'MRK.2.5', greek: 'ἀφίενταί σου αἱ ἁμαρτίαι', taskPt: 'Identifique o verbo passivo e o sujeito plural.', competencyId: voice }, { id: 'c3', verseId: 'MRK.2.8', greek: 'διαλογίζεσθε ἐν ταῖς καρδίαις ὑμῶν', taskPt: 'Identifique pessoa e número da forma média.', competencyId: middle }],
      observations: [{ id: 'o1', verseId: 'MRK.2.3', promptPt: 'Selecione o verbo finito «vêm».', expectedTokens: ['ἔρχονται'], feedbackPt: 'ἔρχονται tem forma média, 3.ª plural, e significa «vêm» no contexto.', competencyId: voice }, { id: 'o2', verseId: 'MRK.2.5', promptPt: 'Selecione o verbo passivo e o sujeito «os pecados».', expectedTokens: ['ἀφίενταί', 'αἱ', 'ἁμαρτίαι'], feedbackPt: 'ἀφίενταί é passivo; αἱ ἁμαρτίαι é o sujeito plural.', competencyId: voice }, { id: 'o3', verseId: 'MRK.2.8', promptPt: 'Selecione a forma média de 2.ª plural «pensais».', expectedTokens: ['διαλογίζεσθε'], feedbackPt: 'διαλογίζεσθε é presente médio do indicativo, 2.ª plural.', competencyId: middle }],
    },
    avaliacao: { passPct: 80, competencyMasteryPct: 80, items: [
      question('a1', middle, 'No paradigma de λύω, λυόμεθα é:', 'Presente médio-passivo, 1.ª plural', 'Presente ativo, 2.ª singular', 'Aoristo ativo, 3.ª plural', 0, 'λυόμεθα é a forma de 1.ª plural do paradigma.', 't1'),
      question('a2', voice, 'Em Mc 2:3, ἔρχονται significa:', 'Vêm', 'São vindos', 'Foram perdoados', 1, 'A forma média não obriga a uma tradução passiva.', 't2'),
      question('a3', aorist, 'ἦλθεν em Jo 1:11 é:', 'Aoristo ativo de ἔρχομαι, 3.ª singular', 'Presente médio, 3.ª plural', 'Imperfeito passivo, 1.ª singular', 2, 'A forma de presente não determina a voz do aoristo.', 't3'),
      question('a4', first, 'ἠγάπησεν em 1 Jo 4:10 é:', 'Aoristo ativo, 3.ª singular', 'Presente médio, 2.ª singular', 'Futuro passivo, 1.ª plural', 0, 'O corpus regista V-AAI-3S.', 't4'),
      question('a5', middle, 'λύονται no paradigma é:', 'Presente médio-passivo, 3.ª plural', 'Presente ativo, 1.ª singular', 'Aoristo ativo, 2.ª plural', 1, 'O final -ονται é 3.ª plural neste paradigma.'),
      question('a6', voice, 'Em Mc 2:5, qual é o sujeito de ἀφίενταί?', 'αἱ ἁμαρτίαι, «os pecados»', 'σου, «teus»', 'τῷ παραλυτικῷ, «ao paralítico»', 2, 'αἱ ἁμαρτίαι concorda com o verbo no plural.'),
      question('a7', aorist, 'ἔλαβον em Jo 1:12 é:', 'Aoristo ativo, 3.ª plural no contexto', 'Presente médio, 2.ª singular', 'Imperfeito passivo, 1.ª plural', 0, 'ὅσοι é sujeito plural.'),
      question('a8', first, 'ἔλυσα no paradigma é:', 'Aoristo ativo, 1.ª singular', 'Presente passivo, 3.ª plural', 'Futuro médio, 2.ª singular', 1, 'ἔλυσα é primeiro aoristo ativo de λύω.'),
      question('a9', middle, 'A forma λύει pode ser:', 'Presente ativo 3.ª singular ou variante médio-passiva 2.ª singular', 'Só aoristo passivo, 1.ª plural', 'Sempre um substantivo', 2, 'O contexto distingue as análises indicadas.'),
      question('a10', voice, 'O agente de ἀφίενταί está expresso na oração de Mc 2:5?', 'Não; a oração não o nomeia', 'Sim, é a palavra σου', 'Sim, é αἱ ἁμαρτίαι', 0, 'σου indica «teus»; αἱ ἁμαρτίαι é sujeito.'),
      question('a11', aorist, 'εἶδεν em Mc 1:16 é:', 'Aoristo ativo de ὁράω, 3.ª singular', 'Presente médio de ἔρχομαι', 'Imperfeito de εἰμί', 1, 'εἶδεν significa «viu» na narrativa.'),
      question('a12', first, 'Primeiro e segundo aoristo são:', 'Padrões de formação, não duração obrigatória', 'Duas ações necessariamente sucessivas', 'Sempre voz passiva', 2, 'A nomenclatura não define duração nem ordem dos eventos.'),
      question('a13', middle, 'λύεσθε no paradigma é:', 'Presente médio-passivo, 2.ª plural', 'Aoristo ativo, 3.ª singular', 'Presente ativo, 1.ª plural', 0, 'O final -εσθε identifica 2.ª plural neste paradigma.'),
      question('a14', voice, 'A voz média significa sempre «a si mesmo»?', 'Não; depende do verbo e do contexto', 'Sim, em qualquer verbo', 'Sim, se for plural', 1, 'As relações expressas pela voz média são variadas.', 't2'),
      question('a15', aorist, 'ἔλαβον isolado pode ser:', '1.ª singular ou 3.ª plural do aoristo ativo', 'Só 2.ª singular do presente', 'Sempre passivo', 2, 'A oração identifica a pessoa possível.'),
      question('a16', first, 'Em 1 Jo 4:10, quem é objeto de ἠγάπησεν?', 'ἡμᾶς, «nos»', 'αὐτός, sujeito', 'ἠγάπησεν, verbo', 0, 'αὐτός é sujeito; ἡμᾶς é objeto.'),
    ], remediationChecks: [
      question('rc1', middle, 'λύομαι no paradigma é:', 'Presente médio-passivo, 1.ª singular', 'Aoristo ativo, 3.ª plural', 'Imperfeito ativo, 2.ª singular', 0, 'Reconheça pessoa e número antes de interpretar a voz.', 't1'),
      question('rc2', voice, 'ἔρχονται em Mc 2:3 traduz-se:', 'Vêm', 'São vindos', 'Foram perdoados', 1, 'A forma média não exige passivo.', 't2'),
      question('rc3', aorist, 'ἦλθεν em Jo 1:11 é:', 'Aoristo ativo de ἔρχομαι', 'Presente médio de γίνομαι', 'Imperfeito passivo de εἰμί', 2, 'Cada forma tem a sua própria análise de voz.', 't3'),
      question('rc4', first, 'ἠγάπησεν em 1 Jo 4:10 é:', 'Aoristo ativo, 3.ª singular', 'Presente passivo, 3.ª plural', 'Futuro médio, 1.ª singular', 0, 'É aoristo ativo de ἀγαπάω.', 't4'),
    ] },
  },
};
