export interface DictationRound {
  id: string;
  ref: string;
  strongs: string;
  /** Texto falado pelo TTS: apenas a palavra-alvo (o ouvido não distingue η de ῃ!). */
  speechText: string;
  before: string;
  after: string;
  correct: string;
  distractors: string[];
  rule: string;
  explanation: string;
}

/** a2 — Ouvido do Escriba: homófonos/parónimos por itacismo resolvidos por sintaxe e contexto. */
export const DICTATION_ROUNDS: DictationRound[] = [
  {
    id: 'dict-graphe-2ti',
    ref: '2Tm 3:16',
    strongs: 'G1124',
    speechText: 'γραφή',
    before: 'πᾶσα ____',
    after: 'θεόπνευστος καὶ ὠφέλιμος',
    correct: 'γραφή',
    distractors: ['γραφῇ', 'γραφῆς', 'γραφαί'],
    rule: 'η = ῃ (iota subscrito mudo)',
    explanation:
      'πᾶσα é nominativo feminino singular e funciona como adjetivo do sujeito de θεόπνευστος: exige γραφή (nom.), não o dativo γραφῇ, embora soem iguais no itacismo.',
  },
  {
    id: 'dict-arche-jhn',
    ref: 'Jo 1:1',
    strongs: 'G746',
    speechText: 'ἀρχῇ',
    before: 'Ἐν ____',
    after: 'ἦν ὁ λόγος',
    correct: 'ἀρχῇ',
    distractors: ['ἀρχή', 'ἀρχῆς', 'ἀρχήν'],
    rule: 'η = ῃ',
    explanation:
      'A preposição ἐν rege exclusivamente o dativo: ἐν ἀρχῇ. O ouvido não distingue ἀρχῇ de ἀρχή — só a regência preposicional resolve.',
  },
  {
    id: 'dict-kardia-mat',
    ref: 'Mt 5:8',
    strongs: 'G2588',
    speechText: 'καρδίᾳ',
    before: 'μακάριοι οἱ καθαροὶ τῇ ____',
    after: ', ὅτι αὐτοὶ τὸν θεὸν ὄψονται',
    correct: 'καρδίᾳ',
    distractors: ['καρδία', 'καρδίας', 'καρδίαι'],
    rule: 'α = ᾳ',
    explanation:
      'O artigo τῇ marca dativo feminino singular (esfera: «puros no coração»); logo καρδίᾳ com iota subscrito, homófono de καρδία.',
  },
  {
    id: 'dict-agape-1jn',
    ref: '1Jo 4:8',
    strongs: 'G26',
    speechText: 'ἀγάπη',
    before: 'ὁ θεὸς ____',
    after: 'ἐστίν',
    correct: 'ἀγάπη',
    distractors: ['ἀγάπῃ', 'ἀγάπης', 'ἀγάπην'],
    rule: 'η = ῃ',
    explanation:
      'Predicado nominativo de ἐστίν: ἀγάπη descreve a essência de ὁ θεός (sujeito articular).',
  },
  {
    id: 'dict-cho-rm',
    ref: 'Rm 5:1',
    strongs: 'G2192',
    speechText: 'ἔχομεν',
    before: 'δικαιωθέντες οὖν ἐκ πίστεως εἰρήνην ____',
    after: 'πρὸς τὸν θεόν',
    correct: 'ἔχομεν',
    distractors: ['ἔχωμεν', 'ἔχομενν', 'ἔχουσιν'],
    rule: 'ο = ω',
    explanation:
      'A famosa variante de Rm 5:1: na argumentação indicativa de Paulo («temos paz»), o indicativo ἔχομεν é coerente com o contexto (cf. ἔχωμεν hortativo em muitos unciais).',
  },
  {
    id: 'dict-hemin-mat',
    ref: 'Mt 6:11',
    strongs: 'G1473',
    speechText: 'ἡμῖν',
    before: 'τὸν ἄρτον ἡμῶν τὸν ἐπιούσιον δὸς ____',
    after: 'σήμερον',
    correct: 'ἡμῖν',
    distractors: ['ὑμῖν', 'ἡμᾶς', 'ὑμᾶς'],
    rule: 'η = υ = ει (ημ- vs. ὑμ-)',
    explanation:
      'ἡμῶν («nosso») e a oração na 1ª pessoa exigem o dativo da 1ª pessoa ἡμῖν («dá-nos»), não ὑμῖν («a vós»). Em unciais, ΗΜΕΙΣ/ΥΜΕΙΣ confundiam-se ao ouvido.',
  },
  {
    id: 'dict-zoe-jhn',
    ref: 'Jo 1:4',
    strongs: 'G2222',
    speechText: 'ζωή',
    before: 'ἐν αὐτῷ ____',
    after: 'ἦν, καὶ ἡ ζωὴ ἦν τὸ φῶς τῶν ἀνθρώπων',
    correct: 'ζωή',
    distractors: ['ζωῇ', 'ζωῆς', 'ζωήν'],
    rule: 'η = ῃ',
    explanation:
      'Sujeito anartro pré-verbal de ἦν: ζωή (nominativo), retomado logo depois pelo articular ἡ ζωή.',
  },
  {
    id: 'dict-lyse-subj',
    ref: 'Mt 5:19 / Jo 2:19',
    strongs: 'G3089',
    speechText: 'λύσῃ',
    before: 'ὃς ἐὰν οὖν ____',
    after: 'μίαν τῶν ἐντολῶν τούτων τῶν ἐλαχίστων',
    correct: 'λύσῃ',
    distractors: ['λύσει', 'λῦσαι', 'ἔλυσε'],
    rule: 'ει = ῃ (iota subscrito = ditongo ει)',
    explanation:
      'ἐάν + subjuntivo (3ª classe condicional geral) exige λύσῃ (subj. aor. at. 3ª sg.), não o futuro indicativo λύσει — idênticos na pronúncia itacista.',
  },
  {
    id: 'dict-aletheia-jhn',
    ref: 'Jo 8:32',
    strongs: 'G225',
    speechText: 'ἀλήθειαν',
    before: 'καὶ γνώσεσθε τὴν ____',
    after: ', καὶ ἡ ἀλήθεια ἐλευθερώσει ὑμᾶς',
    correct: 'ἀλήθειαν',
    distractors: ['ἀλήθεια', 'ἀληθείᾳ', 'ἀληθείας'],
    rule: 'α = ᾳ',
    explanation:
      'Objeto direto de γνώσεσθε com artigo acusativo τήν: exige acusativo singular ἀλήθειαν (o -ν final distingue-a, mas o artigo confirma o caso).',
  },
  {
    id: 'dict-phone-rev',
    ref: 'Ap 14:7',
    strongs: 'G5456',
    speechText: 'φωνῇ',
    before: 'λέγων ἐν ____',
    after: 'μεγάλῃ· φοβήθητε τὸν θεόν',
    correct: 'φωνῇ',
    distractors: ['φωνή', 'φωνῆς', 'φωνήν'],
    rule: 'η = ῃ',
    explanation:
      'A preposição ἐν e o adjetivo dativo μεγάλῃ exigem dativo feminino singular: ἐν φωνῇ μεγάλῃ («em voz alta»).',
  },
  {
    id: 'dict-pistei-hab',
    ref: 'Rm 1:17 / Ef 2:8',
    strongs: 'G4102',
    speechText: 'πίστεως',
    before: 'τῇ γὰρ χάριτί ἐστε σεσῳσμένοι διὰ ____',
    after: '',
    correct: 'πίστεως',
    distractors: ['πίστεις', 'πίστει', 'πίστιν'],
    rule: 'regência de διά + genitivo vs. acusativo',
    explanation:
      'A preposição διά com sentido instrumental («por meio de») rege o genitivo: διὰ πίστεως, não o acusativo πίστιν (que com διά significaria «por causa de»).',
  },
  {
    id: 'dict-time-rev',
    ref: 'Ap 4:11 / Fp 1:11',
    strongs: 'G5092',
    speechText: 'τιμήν',
    before: 'λαβεῖν τὴν δόξαν καὶ τὴν ____',
    after: 'καὶ τὴν δύναμιν',
    correct: 'τιμήν',
    distractors: ['τιμή', 'τιμῇ', 'τιμῶν'],
    rule: 'η = ῃ; ν final móvel vs. caso',
    explanation:
      'Coordenada por καί com τὴν δόξαν e τὴν δύναμιν (acusativos regidos por λαβεῖν): exige acusativo τιμήν.',
  },
];

export interface VerbalSurgeryRound {
  id: string;
  lemma: string;
  strongs: string;
  baseForm: string;
  baseLabel: string;
  operation: string;
  targetLabel: string;
  correct: string;
  distractors: string[];
  scalpelNote: string;
}

/** b1 — Cirurgia Verbal: aumento, reduplicação, mudança de haste e desinências secundárias. */
export const VERBAL_SURGERY_ROUNDS: VerbalSurgeryRound[] = [
  {
    id: 'vs-lyo-aor1s',
    lemma: 'λύω',
    strongs: 'G3089',
    baseForm: 'λύω',
    baseLabel: 'Presente At. Ind. 1ª sg.',
    operation: 'Operar → Aoristo Ativo Indicativo 1ª sg.',
    targetLabel: 'Aor. At. Ind. 1ª sg.',
    correct: 'ἔλυσα',
    distractors: ['ἔλυον', 'λέλυκα', 'λύσω'],
    scalpelNote: 'Aumento silábico ἐ- (passado no indicativo) + haste de aoristo sigmático λυσ- + desinência primária α transferida à 1ª sg. (-α, não -ον).',
  },
  {
    id: 'vs-lyo-imperf',
    lemma: 'λύω',
    strongs: 'G3089',
    baseForm: 'λύω',
    baseLabel: 'Presente At. Ind. 1ª sg.',
    operation: 'Operar → Imperfeito Ativo Indicativo 3ª pl.',
    targetLabel: 'Imperf. At. Ind. 3ª pl.',
    correct: 'ἔλυον',
    distractors: ['ἔλυσαν', 'λύουσιν', 'ἐλύθησαν'],
    scalpelNote: 'Aumento ἐ- + haste de presente λυ- + vogal temática ο + desinência secundária -ν. Na 3ª pl. e 1ª sg. do imperfeito ativo de λύω há homografia: ἔλυον!',
  },
  {
    id: 'vs-lyo-perf-pass',
    lemma: 'λύω',
    strongs: 'G3089',
    baseForm: 'λέλυκα',
    baseLabel: 'Perfeito At. Ind. 1ª sg.',
    operation: 'Operar → Perfeito Passivo Indicativo 3ª sg.',
    targetLabel: 'Perf. Pass. Ind. 3ª sg.',
    correct: 'λέλυται',
    distractors: ['λέλυκε', 'ἐλύθη', 'ἐλέλυτο'],
    scalpelNote: 'Mantém a reduplicação λε-, mas troca o -κα ativo pelas desinências médio-passivas primárias sem vogal temática: λέλυ-μαι, -σαι, -ται.',
  },
  {
    id: 'vs-lyo-aor-pass',
    lemma: 'λύω',
    strongs: 'G3089',
    baseForm: 'λύομαι',
    baseLabel: 'Presente Pass. Ind. 1ª sg.',
    operation: 'Operar → Aoristo Passivo Indicativo 1ª sg.',
    targetLabel: 'Aor. Pass. Ind. 1ª sg.',
    correct: 'ἐλύθην',
    distractors: ['ἐλυσάμην', 'ἐλύσθην', 'λέλυμαι'],
    scalpelNote: 'Armadilha clássica: o aoristo passivo usa o marcador -θη-, mas recebe desinências secundárias ATIVAS (-ν, -ς, —, -μεν, -τε, -σαν), nunca -μην!',
  },
  {
    id: 'vs-lyo-impv-aor',
    lemma: 'λύω',
    strongs: 'G3089',
    baseForm: 'λῦε',
    baseLabel: 'Presente At. Imperativo 2ª sg.',
    operation: 'Operar → Aoristo Ativo Imperativo 2ª sg.',
    targetLabel: 'Aor. At. Impv. 2ª sg.',
    correct: 'λῦσον',
    distractors: ['ἔλυσον', 'λῦσαι', 'λυθήτω'],
    scalpelNote: 'Fora do indicativo não há aumento temporal/silábico! O imperativo de aoristo marca aspeto (ação pontual), não passado: λῦσον (e nunca *ἔλυσον).',
  },
  {
    id: 'vs-akouo-aor',
    lemma: 'ἀκούω',
    strongs: 'G191',
    baseForm: 'ἀκούω',
    baseLabel: 'Presente At. Ind. 1ª sg.',
    operation: 'Operar → Aoristo Ativo Indicativo 1ª pl.',
    targetLabel: 'Aor. At. Ind. 1ª pl.',
    correct: 'ἠκούσαμεν',
    distractors: ['ἀκούσαμεν', 'ἠκούομεν', 'ἀκούσομεν'],
    scalpelNote: 'Início vocálico: α alonga-se para η (aumento temporal): ἀ- → ἠ-. Sem aumento (*ἀκούσαμεν) seria subjuntivo/futuro malformado, não indicativo de passado.',
  },
  {
    id: 'vs-pisteuo-aor',
    lemma: 'πιστεύω',
    strongs: 'G4100',
    baseForm: 'πιστεύω',
    baseLabel: 'Presente At. Ind. 1ª sg.',
    operation: 'Operar → Aoristo Ativo Indicativo 3ª sg.',
    targetLabel: 'Aor. At. Ind. 3ª sg.',
    correct: 'ἐπίστευσεν',
    distractors: ['ἐπίστευεν', 'πεπίστευκεν', 'ἐπιστεύθη'],
    scalpelNote: 'Aumento ἐ- + haste πιστευσ- + α + ν móvel antes de pausa/vogal: ἐπίστευσε(ν) («creu», Jo 2:23 etc.).',
  },
  {
    id: 'vs-blepo-fut',
    lemma: 'βλέπω',
    strongs: 'G991',
    baseForm: 'βλέπω',
    baseLabel: 'Presente At. Ind. 1ª sg. (labial π)',
    operation: 'Operar → Futuro Indicativo 1ª sg.',
    targetLabel: 'Fut. Ind. 1ª sg.',
    correct: 'βλέψομαι',
    distractors: ['βλέψω', 'ἔβλεψα', 'βέβλεπα'],
    scalpelNote: 'Labial π + σ → ψ. Mas atenção: no futuro do NT, βλέπω é frequentemente deponente (forma média, sentido ativo): βλέψομαι («verei», 1Co 13:12).',
  },
  {
    id: 'vs-lambano-2aor',
    lemma: 'λαμβάνω',
    strongs: 'G2983',
    baseForm: 'λαμβάνω',
    baseLabel: 'Presente At. Ind. 1ª sg.',
    operation: 'Operar → 2º Aoristo Ativo Indicativo 3ª sg.',
    targetLabel: '2º Aor. At. Ind. 3ª sg.',
    correct: 'ἔλαβεν',
    distractors: ['ἐλάμβανεν', 'ἔλαβσεν', 'λήμψεται'],
    scalpelNote: '2º aoristo = mudança interna de haste (λαμβαν- → λαβ-) + aumento ἐ- + desinências temáticas secundárias do imperfeito (-ον, -ες, -ε).',
  },
  {
    id: 'vs-ginosko-2aor',
    lemma: 'γινώσκω',
    strongs: 'G1097',
    baseForm: 'γινώσκω',
    baseLabel: 'Presente At. Ind. 1ª sg. (haste γνω-)',
    operation: 'Operar → 2º Aoristo Ativo Indicativo 1ª sg.',
    targetLabel: '2º Aor. At. Ind. 1ª sg.',
    correct: 'ἔγνων',
    distractors: ['ἐγίνωσκον', 'ἔγνωκα', 'ἔγνωσα'],
    scalpelNote: 'Aoristo radicular (átematico) com vogal longa ω: ἔγνω-ν, -ς, —, -μεν, -τε, -σαν (sem -σα!).',
  },
  {
    id: 'vs-grapho-perfpass',
    lemma: 'γράφω',
    strongs: 'G1125',
    baseForm: 'ἔγραψα',
    baseLabel: 'Aoristo At. Ind. 1ª sg.',
    operation: 'Operar → Perfeito Passivo Indicativo 3ª sg. («está escrito»)',
    targetLabel: 'Perf. Pass. Ind. 3ª sg.',
    correct: 'γέγραπται',
    distractors: ['ἐγράφη', 'γέγραφεν', 'γραψεται'],
    scalpelNote: 'Reduplicação γε- + haste γραφ- + desinência -ται (assimilação labial φ + τ → πτ): γέγραπται nas citações da Escritura.',
  },
  {
    id: 'vs-apostello-perf',
    lemma: 'ἀποστέλλω',
    strongs: 'G649',
    baseForm: 'ἀποστέλλω',
    baseLabel: 'Presente At. Ind. 1ª sg.',
    operation: 'Operar → Perfeito Ativo Indicativo 1ª sg.',
    targetLabel: 'Perf. At. Ind. 1ª sg.',
    correct: 'ἀπέσταλκα',
    distractors: ['ἀπέστειλα', 'ἀποστελῶ', 'ἀπεστάλην'],
    scalpelNote: 'Reduplicação temporal em vez de silábica após pré-fixo: ἐ- → ε- duplicada no radical (στέλλω → ἀπ-έ-σταλ-κα) + mudança de haste ελλ → αλ.',
  },
];

export interface ParadigmCell {
  caseLabel: string;
  caseCode: 'N' | 'G' | 'D' | 'A' | 'V';
  singular: string;
  plural: string;
}

export interface ParadigmRound {
  id: string;
  noun: string;
  strongs: string;
  declension: '1ª Declinação' | '2ª Declinação' | '3ª Declinação';
  gender: string;
  gloss: string;
  table: ParadigmCell[];
  targetCase: ParadigmCell['caseCode'];
  targetNumber: 'singular' | 'plural';
  distractors: string[];
  rule: string;
}

/** b3 — Arquiteto de Paradigmas: células reais das 3 declinações. */
export const PARADIGM_ROUNDS: ParadigmRound[] = [
  {
    id: 'par-logos-gp',
    noun: 'ὁ λόγος',
    strongs: 'G3056',
    declension: '2ª Declinação',
    gender: 'Masculino (-ος)',
    gloss: 'palavra',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'λόγος', plural: 'λόγοι' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'λόγου', plural: 'λόγων' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'λόγῳ', plural: 'λόγοις' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'λόγον', plural: 'λόγους' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'λόγε', plural: 'λόγοι' },
    ],
    targetCase: 'G',
    targetNumber: 'plural',
    distractors: ['λόγοις', 'λόγους', 'λόγου'],
    rule: 'Genitivo plural da 2ª declinação tem circunflexo regular -ῶν (contração de -όων): λόγων.',
  },
  {
    id: 'par-logos-ap',
    noun: 'ὁ λόγος',
    strongs: 'G3056',
    declension: '2ª Declinação',
    gender: 'Masculino (-ος)',
    gloss: 'palavra',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'λόγος', plural: 'λόγοι' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'λόγου', plural: 'λόγων' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'λόγῳ', plural: 'λόγοις' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'λόγον', plural: 'λόγους' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'λόγε', plural: 'λόγοι' },
    ],
    targetCase: 'A',
    targetNumber: 'plural',
    distractors: ['λόγοις', 'λόγοι', 'λόγων'],
    rule: 'Acusativo plural masculino: -ους (com υ, não iota!). Dativo plural é -οις: λόγοις vs. λόγους.',
  },
  {
    id: 'par-ergon-np',
    noun: 'τὸ ἔργον',
    strongs: 'G2041',
    declension: '2ª Declinação',
    gender: 'Neutro (-ον)',
    gloss: 'obra',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'ἔργον', plural: 'ἔργα' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'ἔργου', plural: 'ἔργων' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'ἔργῳ', plural: 'ἔργοις' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'ἔργον', plural: 'ἔργα' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'ἔργον', plural: 'ἔργα' },
    ],
    targetCase: 'N',
    targetNumber: 'plural',
    distractors: ['ἔργοι', 'ἔργους', 'ἔργων'],
    rule: 'Lei do neutro: Nominativo = Acusativo = Vocativo, e no plural terminam sempre em curto -α: ἔργα.',
  },
  {
    id: 'par-time-ds',
    noun: 'ἡ τιμή',
    strongs: 'G5092',
    declension: '1ª Declinação',
    gender: 'Feminino (-η após consoante)',
    gloss: 'honra, preço',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'τιμή', plural: 'τιμαί' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'τιμῆς', plural: 'τιμῶν' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'τιμῇ', plural: 'τιμαῖς' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'τιμήν', plural: 'τιμάς' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'τιμή', plural: 'τιμαί' },
    ],
    targetCase: 'D',
    targetNumber: 'singular',
    distractors: ['τιμή', 'τιμαῖς', 'τιμῆς'],
    rule: 'Dativo singular da 1ª declinação exige iota subscrito sob η: τιμῇ (plural dativo: τιμαῖς).',
  },
  {
    id: 'par-graphe-ap',
    noun: 'ἡ γραφή',
    strongs: 'G1124',
    declension: '1ª Declinação',
    gender: 'Feminino (-η)',
    gloss: 'escritura',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'γραφή', plural: 'γραφαί' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'γραφῆς', plural: 'γραφῶν' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'γραφῇ', plural: 'γραφαῖς' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'γραφήν', plural: 'γραφάς' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'γραφή', plural: 'γραφαί' },
    ],
    targetCase: 'A',
    targetNumber: 'plural',
    distractors: ['γραφαί', 'γραφαῖς', 'γραφῶν'],
    rule: 'Nominativo plural -αι (γραφαί, «as Escrituras» como sujeito) vs. Acusativo plural -άς (γραφάς, objeto direto).',
  },
  {
    id: 'par-aletheia-ds',
    noun: 'ἡ ἀλήθεια',
    strongs: 'G225',
    declension: '1ª Declinação',
    gender: 'Feminino (-α pura após ε, ι, ρ)',
    gloss: 'verdade',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'ἀλήθεια', plural: 'ἀλήθειαι' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'ἀληθείας', plural: 'ἀληθειῶν' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'ἀληθείᾳ', plural: 'ἀληθείαις' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'ἀλήθειαν', plural: 'ἀληθείας' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'ἀλήθεια', plural: 'ἀλήθειαι' },
    ],
    targetCase: 'D',
    targetNumber: 'singular',
    distractors: ['ἀληθείῃ', 'ἀλήθεια', 'ἀληθείαις'],
    rule: 'Regra ε-ι-ρ: após ε, ι ou ρ, a 1ª declinação mantém α puro em TODO o singular (nunca η!). Dativo: ἀληθείᾳ.',
  },
  {
    id: 'par-neanias-gs',
    noun: 'ὁ νεανίας',
    strongs: 'G3495',
    declension: '1ª Declinação',
    gender: 'Masculino (-ας / -ης)',
    gloss: 'jovem',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'νεανίας', plural: 'νεανίαι' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'νεανίου', plural: 'νεανιῶν' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'νεανίᾳ', plural: 'νεανίαις' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'νεανίαν', plural: 'νεανίας' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'νεανία', plural: 'νεανίαι' },
    ],
    targetCase: 'G',
    targetNumber: 'singular',
    distractors: ['νεανίου', 'νεανίᾳ', 'νεανίων'],
    rule: 'Substantivos masculinos da 1ª declinação pedem emprestado o genitivo singular da 2ª (-ου): τοῦ νεανίου (Lc 7:14).',
  },
  {
    id: 'par-soma-gs',
    noun: 'τὸ σῶμα',
    strongs: 'G4983',
    declension: '3ª Declinação',
    gender: 'Neutro em -μα (haste -ματ-)',
    gloss: 'corpo',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'σῶμα', plural: 'σώματα' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'σώματος', plural: 'σωμάτων' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'σώματι', plural: 'σώμασι(ν)' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'σῶμα', plural: 'σώματα' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'σῶμα', plural: 'σώματα' },
    ],
    targetCase: 'G',
    targetNumber: 'singular',
    distractors: ['σώματος', 'σώματι', 'σώματα'],
    rule: 'O nominativo esconde o τ! A haste real é σωματ-: gen. σώματος, dat. σώματι, pl. σώματα.',
  },
  {
    id: 'par-soma-dp',
    noun: 'τὸ σῶμα',
    strongs: 'G4983',
    declension: '3ª Declinação',
    gender: 'Neutro em -μα (haste -ματ-)',
    gloss: 'corpo',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'σῶμα', plural: 'σώματα' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'σώματος', plural: 'σωμάτων' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'σώματι', plural: 'σώμασι(ν)' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'σῶμα', plural: 'σώματα' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'σῶμα', plural: 'σώματα' },
    ],
    targetCase: 'D',
    targetNumber: 'plural',
    distractors: ['σώμασιν', 'σώματοις', 'σωμάτων'],
    rule: 'Haste dental -ματ- perde o τ antes de -σι(ν) no dativo plural: σώμασι(ν) (1Co 6:15 etc.).',
  },
  {
    id: 'par-sarx-as',
    noun: 'ἡ σάρξ',
    strongs: 'G4561',
    declension: '3ª Declinação',
    gender: 'Feminino (haste σαρκ-)',
    gloss: 'carne',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'σάρξ', plural: 'σάρκες' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'σαρκός', plural: 'σαρκῶν' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'σαρκί', plural: 'σαρξί(ν)' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'σάρκα', plural: 'σάρκας' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'σάρξ', plural: 'σάρκες' },
    ],
    targetCase: 'A',
    targetNumber: 'singular',
    distractors: ['σάρκα', 'σάρξ', 'σαρκί'],
    rule: 'κ + ς = ξ apenas no nom./voc. sg. e dat. pl. No acusativo singular a haste reaparece nua: σάρκ-α (Jo 1:14: σὰρξ ἐγένετο; 6:51: τὴν σάρκα).',
  },
  {
    id: 'par-polis-ap',
    noun: 'ἡ πόλις',
    strongs: 'G4172',
    declension: '3ª Declinação',
    gender: 'Feminino (haste em -ι)',
    gloss: 'cidade',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'πόλις', plural: 'πόλεις' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'πόλεως', plural: 'πόλεων' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'πόλει', plural: 'πόλεσι(ν)' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'πόλιν', plural: 'πόλεις' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'πόλι', plural: 'πόλεις' },
    ],
    targetCase: 'A',
    targetNumber: 'plural',
    distractors: ['πόλεις', 'πόλεσιν', 'πόλεων'],
    rule: 'Em hastes em -ι (tipo πόλις), Nominativo e Acusativo plural convergem em -εις: αἱ πόλεις / τὰς πόλεις (Mt 11:20).',
  },
  {
    id: 'par-basileus-gs',
    noun: 'ὁ βασιλεύς',
    strongs: 'G935',
    declension: '3ª Declinação',
    gender: 'Masculino (haste em -ευ)',
    gloss: 'rei',
    table: [
      { caseLabel: 'Nominativo', caseCode: 'N', singular: 'βασιλεύς', plural: 'βασιλεῖς' },
      { caseLabel: 'Genitivo', caseCode: 'G', singular: 'βασιλέως', plural: 'βασιλέων' },
      { caseLabel: 'Dativo', caseCode: 'D', singular: 'βασιλεῖ', plural: 'βασιλεῦσι(ν)' },
      { caseLabel: 'Acusativo', caseCode: 'A', singular: 'βασιλέα', plural: 'βασιλεῖς' },
      { caseLabel: 'Vocativo', caseCode: 'V', singular: 'βασιλεῦ', plural: 'βασιλεῖς' },
    ],
    targetCase: 'G',
    targetNumber: 'singular',
    distractors: ['βασιλέως', 'βασιλεῖ', 'βασιλέων'],
    rule: 'Digama (Ϝ) perdido entre vogais: βασιλῆϝος → βασιλέως (gen. sg., ex.: «do rei» em Mt 2:1).',
  },
];

// Remove quaisquer duplicados entre correta e distratores em tempo de import (garantia adicional para testes)
for (const r of PARADIGM_ROUNDS) {
  r.distractors = r.distractors.filter((d) => d !== r.table.find((c) => c.caseCode === r.targetCase)?.[r.targetNumber]);
}
