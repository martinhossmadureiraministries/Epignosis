export interface GreekLetterInfo {
  upper: string;
  lower: string;
  finalForm?: string;
  name: string;
  erasmianSound: string;
  koineSound: string;
  translit: string;
  exampleGreek: string;
  exampleGloss: string;
}

export const GREEK_ALPHABET: GreekLetterInfo[] = [
  { upper: 'Α', lower: 'α', name: 'Alfa', erasmianSound: 'a (pai / casa)', koineSound: 'a aberto', translit: 'a', exampleGreek: 'ἀγάπη', exampleGloss: 'amor' },
  { upper: 'Β', lower: 'β', name: 'Beta', erasmianSound: 'b (bola)', koineSound: 'v / β bilabial', translit: 'b / v', exampleGreek: 'βιβλίον', exampleGloss: 'livro' },
  { upper: 'Γ', lower: 'γ', name: 'Gama', erasmianSound: 'g duro (gato); ng antes de γ,κ,ξ,χ', koineSound: 'ɣ fricativo antes de vogal clara', translit: 'g / n', exampleGreek: 'γῆ', exampleGloss: 'terra' },
  { upper: 'Δ', lower: 'δ', name: 'Delta', erasmianSound: 'd (dado)', koineSound: 'ð (th sonoro, "this")', translit: 'd', exampleGreek: 'δόξα', exampleGloss: 'glória' },
  { upper: 'Ε', lower: 'ε', name: 'Épsilon', erasmianSound: 'é curto (fé)', koineSound: 'é curto', translit: 'e', exampleGreek: 'ἔργον', exampleGloss: 'obra' },
  { upper: 'Ζ', lower: 'ζ', name: 'Zeta', erasmianSound: 'dz / zd', koineSound: 'z (zebra)', translit: 'z', exampleGreek: 'ζωή', exampleGloss: 'vida' },
  { upper: 'Η', lower: 'η', name: 'Eta', erasmianSound: 'ê longo (você)', koineSound: 'e fechado -> i longo', translit: 'ē', exampleGreek: 'ἡμέρα', exampleGloss: 'dia' },
  { upper: 'Θ', lower: 'θ', name: 'Teta', erasmianSound: 'th (thin) ou t aspirado', koineSound: 'θ fricativo (thin)', translit: 'th', exampleGreek: 'θεός', exampleGloss: 'Deus' },
  { upper: 'Ι', lower: 'ι', name: 'Iota', erasmianSound: 'i (vida)', koineSound: 'i (vida)', translit: 'i', exampleGreek: 'ἱερόν', exampleGloss: 'templo' },
  { upper: 'Κ', lower: 'κ', name: 'Capa', erasmianSound: 'k (casa)', koineSound: 'k (casa)', translit: 'k', exampleGreek: 'κύριος', exampleGloss: 'Senhor' },
  { upper: 'Λ', lower: 'λ', name: 'Lambda', erasmianSound: 'l (luz)', koineSound: 'l (luz)', translit: 'l', exampleGreek: 'λόγος', exampleGloss: 'palavra' },
  { upper: 'Μ', lower: 'μ', name: 'Mi', erasmianSound: 'm (mar)', koineSound: 'm (mar)', translit: 'm', exampleGreek: 'μαθητής', exampleGloss: 'discípulo' },
  { upper: 'Ν', lower: 'ν', name: 'Ni', erasmianSound: 'n (navio)', koineSound: 'n (navio)', translit: 'n', exampleGreek: 'νόμος', exampleGloss: 'lei' },
  { upper: 'Ξ', lower: 'ξ', name: 'Csi', erasmianSound: 'ks (táxi)', koineSound: 'ks (táxi)', translit: 'x', exampleGreek: 'ξύλον', exampleGloss: 'madeiro' },
  { upper: 'Ο', lower: 'ο', name: 'Ómicron', erasmianSound: 'ó curto (avó)', koineSound: 'ó curto', translit: 'o', exampleGreek: 'ὁδός', exampleGloss: 'caminho' },
  { upper: 'Π', lower: 'π', name: 'Pi', erasmianSound: 'p (pão)', koineSound: 'p (pão)', translit: 'p', exampleGreek: 'πίστις', exampleGloss: 'fé' },
  { upper: 'Ρ', lower: 'ρ', name: 'Rô', erasmianSound: 'r vibrante; rh com espírito áspero', koineSound: 'r vibrante alveolar', translit: 'r / rh', exampleGreek: 'ῥῆμα', exampleGloss: 'palavra dita' },
  { upper: 'Σ', lower: 'σ', finalForm: 'ς', name: 'Sigma', erasmianSound: 's (sol); ς apenas no fim da palavra', koineSound: 's (sol); z antes de β,γ,δ,μ', translit: 's', exampleGreek: 'σοφία', exampleGloss: 'sabedoria' },
  { upper: 'Τ', lower: 'τ', name: 'Tau', erasmianSound: 't (tarde)', koineSound: 't (tarde)', translit: 't', exampleGreek: 'τέκνον', exampleGloss: 'filho' },
  { upper: 'Υ', lower: 'υ', name: 'Ípsilon', erasmianSound: 'ü (alemão / francês u)', koineSound: 'ü -> i', translit: 'y / u', exampleGreek: 'ὕδωρ', exampleGloss: 'água' },
  { upper: 'Φ', lower: 'φ', name: 'Fi', erasmianSound: 'f (fogo) ou p aspirado', koineSound: 'f (fogo)', translit: 'ph', exampleGreek: 'φῶς', exampleGloss: 'luz' },
  { upper: 'Χ', lower: 'χ', name: 'Qui', erasmianSound: 'kh gutural (Bach)', koineSound: 'x fricativo velar', translit: 'ch / kh', exampleGreek: 'χάρις', exampleGloss: 'graça' },
  { upper: 'Ψ', lower: 'ψ', name: 'Psi', erasmianSound: 'ps (psicologia)', koineSound: 'ps (psicologia)', translit: 'ps', exampleGreek: 'ψυχή', exampleGloss: 'alma' },
  { upper: 'Ω', lower: 'ω', name: 'Ômega', erasmianSound: 'ô longo (avô)', koineSound: 'ô longo', translit: 'ō', exampleGreek: 'ὥρα', exampleGloss: 'hora' },
];

export interface DiphthongInfo {
  pair: string;
  erasmian: string;
  koine: string;
  example: string;
  gloss: string;
  note: string;
}

export const GREEK_DIPHTHONGS: DiphthongInfo[] = [
  { pair: 'αι', erasmian: 'ai (pai)', koine: 'é aberto', example: 'αἰών', gloss: 'era, século', note: 'Composto próprio: duas vogais em uma só sílaba.' },
  { pair: 'ει', erasmian: 'ei (lei)', koine: 'i longo', example: 'εἰρήνη', gloss: 'paz', note: 'Na Koiné do século I já se aproximava de /i/.' },
  { pair: 'οι', erasmian: 'oi (boi)', koine: 'ü / i', example: 'οἶκος', gloss: 'casa', note: 'Forma o plural nominativo da 2ª declinação (-οι).' },
  { pair: 'αυ', erasmian: 'au (auto)', koine: 'av / af', example: 'αὐτός', gloss: 'ele mesmo', note: 'Em Koiné: av antes de sonora, af antes de surda.' },
  { pair: 'ευ', erasmian: 'eu (euro)', koine: 'ev / ef', example: 'εὐαγγέλιον', gloss: 'evangelho', note: 'Origem da palavra portuguesa "evangelho".' },
  { pair: 'ου', erasmian: 'u longo (tu)', koine: 'u longo', example: 'οὐρανός', gloss: 'céu', note: 'Monotongou-se para /u/ muito cedo no grego.' },
  { pair: 'ᾳ / ῃ / ῳ', erasmian: 'a / ê / ô (iota subscrito)', koine: 'a / i / ô', example: 'ἀρχῇ', gloss: 'no princípio', note: 'Ditongo impróprio: o iota subscrito é mudo na pronúncia, mas vital no Dativo!' },
];

export interface ParadigmCell {
  id: string;
  caseName: string;
  number: 'Singular' | 'Plural';
  gender: 'Masculino' | 'Feminino' | 'Neutro';
  article: string;
  ending: string;
  exampleForm: string;
  ruleTitle: string;
  ruleExplanation: string;
  ntExample: string;
  ntRef: string;
}

export const NOMINAL_PARADIGM_CELLS: ParadigmCell[] = [
  // Masculino 2ª Declinação (λόγος)
  {
    id: 'm-nom-s',
    caseName: 'Nominativo',
    number: 'Singular',
    gender: 'Masculino',
    article: 'ὁ',
    ending: '-ος',
    exampleForm: 'λόγος',
    ruleTitle: 'Nominativo Singular Masculino (2ª Decl.)',
    ruleExplanation: 'Identifica o sujeito da oração ou o predicativo do sujeito (com verbos de ligação como εἰμί). Tema em -ο + desinência -ς.',
    ntExample: 'ἐν ἀρχῇ ἦν ὁ λόγος',
    ntRef: 'Jo 1:1',
  },
  {
    id: 'm-gen-s',
    caseName: 'Genitivo',
    number: 'Singular',
    gender: 'Masculino',
    article: 'τοῦ',
    ending: '-ου',
    exampleForm: 'λόγου',
    ruleTitle: 'Genitivo Singular Masculino (2ª Decl.)',
    ruleExplanation: 'Contração de *-ο-ο > -ου. Expressa posse, origem, separação ou qualificação ("da palavra"). Preposições como ἐκ e ἀπό exigem genitivo.',
    ntExample: 'κατὰ τὸν λόγον τοῦ θεοῦ',
    ntRef: 'Lc 3:2',
  },
  {
    id: 'm-dat-s',
    caseName: 'Dativo',
    number: 'Singular',
    gender: 'Masculino',
    article: 'τῷ',
    ending: '-ῳ',
    exampleForm: 'λόγῳ',
    ruleTitle: 'Dativo Singular Masculino (Iota Subscrito)',
    ruleExplanation: 'O -ι final da desinência funde-se à vogal temática longa ω, tornando-se iota subscrito (-ῳ). Indica objeto indireto ("para/à palavra") ou instrumento ("por meio da palavra").',
    ntExample: 'ἐξέβαλεν τὰ πνεύματα λόγῳ',
    ntRef: 'Mt 8:16',
  },
  {
    id: 'm-acc-s',
    caseName: 'Acusativo',
    number: 'Singular',
    gender: 'Masculino',
    article: 'τόν',
    ending: '-ον',
    exampleForm: 'λόγον',
    ruleTitle: 'Acusativo Singular Masculino (2ª Decl.)',
    ruleExplanation: 'Marca o objeto direto do verbo transitivo ou movimento em direção a algo (com εἰς / πρός). Vogal temática ο + nasal ν.',
    ntExample: 'εἴ τις τὸν ἐμὸν λόγον τηρήσῃ',
    ntRef: 'Jo 8:51',
  },
  {
    id: 'm-voc-s',
    caseName: 'Vocativo',
    number: 'Singular',
    gender: 'Masculino',
    article: '—',
    ending: '-ε',
    exampleForm: 'λόγε',
    ruleTitle: 'Vocativo Singular Masculino (Alternância ε)',
    ruleExplanation: 'Caso de interpelação direta ("Ó Senhor!", κύριε). A vogal temática alterna de ο para ε sem desinência. Nunca leva artigo.',
    ntExample: 'Κύριε, πρὸς τίνα ἀπελευσόμεθα;',
    ntRef: 'Jo 6:68',
  },
  {
    id: 'm-nom-p',
    caseName: 'Nominativo',
    number: 'Plural',
    gender: 'Masculino',
    article: 'οἱ',
    ending: '-οι',
    exampleForm: 'λόγοι',
    ruleTitle: 'Nominativo Plural Masculino',
    ruleExplanation: 'Desinência -οι substituindo a antiga -ος no plural. Atenção: no acento, -οι final conta como breve para fins de acentuação (ἄνθρωποι)!',
    ntExample: 'οἱ λόγοι οὗτοι πιστοὶ καὶ ἀληθινοί',
    ntRef: 'Ap 21:5',
  },
  {
    id: 'm-gen-p',
    caseName: 'Genitivo',
    number: 'Plural',
    gender: 'Masculino',
    article: 'τῶν',
    ending: '-ων',
    exampleForm: 'λόγων',
    ruleTitle: 'Genitivo Plural (Universal: -ων)',
    ruleExplanation: 'Em TODAS as três declinações e nos três gêneros, o Genitivo Plural termina em -ων (e o artigo é sempre τῶν).',
    ntExample: 'μεμνημένος τῶν λόγων',
    ntRef: 'At 20:35',
  },
  {
    id: 'm-dat-p',
    caseName: 'Dativo',
    number: 'Plural',
    gender: 'Masculino',
    article: 'τοῖς',
    ending: '-οις',
    exampleForm: 'λόγοις',
    ruleTitle: 'Dativo Plural Masculino',
    ruleExplanation: 'Terminação -οις acompanha o artigo τοῖς. Muito frequente com a preposição ἐν ("entre/nos").',
    ntExample: 'ἐν τοῖς λόγοις τῆς πίστεως',
    ntRef: '1Tm 4:6',
  },
  {
    id: 'm-acc-p',
    caseName: 'Acusativo',
    number: 'Plural',
    gender: 'Masculino',
    article: 'τούς',
    ending: '-ους',
    exampleForm: 'λόγους',
    ruleTitle: 'Acusativo Plural Masculino',
    ruleExplanation: 'Derivado de *-ονς com alongamento compensatório para -ους. Marca objetos diretos no plural.',
    ntExample: 'ἀκούσας τοὺς λόγους τούτους',
    ntRef: 'Jo 7:40',
  },
  // Feminino 1ª Declinação (ἀγάπη / γραφή)
  {
    id: 'f-nom-s',
    caseName: 'Nominativo',
    number: 'Singular',
    gender: 'Feminino',
    article: 'ἡ',
    ending: '-η / -α',
    exampleForm: 'γραφή',
    ruleTitle: 'Nominativo Singular Feminino (1ª Decl.)',
    ruleExplanation: 'Substantivos femininos em -η (ou -α após ε, ι, ρ: βασιλεία, ἡμέρα). Funcionam como sujeito.',
    ntExample: 'πᾶσα γραφὴ θεόπνευστος',
    ntRef: '2Tm 3:16',
  },
  {
    id: 'f-gen-s',
    caseName: 'Genitivo',
    number: 'Singular',
    gender: 'Feminino',
    article: 'τῆς',
    ending: '-ης / -ας',
    exampleForm: 'γραφῆς',
    ruleTitle: 'Genitivo Singular Feminino (1ª Decl.)',
    ruleExplanation: 'Sempre termina em -ης (ou -ας se precedido de ε, ι, ρ). Indica posse, autoria ou origem.',
    ntExample: 'κατὰ τὰς γραφάς / ἐκ τῆς γραφῆς',
    ntRef: 'Jo 7:38',
  },
  {
    id: 'f-dat-s',
    caseName: 'Dativo',
    number: 'Singular',
    gender: 'Feminino',
    article: 'τῇ',
    ending: '-ῃ / -ᾳ',
    exampleForm: 'γραφῇ',
    ruleTitle: 'Dativo Singular Feminino (Iota Subscrito)',
    ruleExplanation: 'Vogal longa com iota subscrito (-ῃ ou -ᾳ). Essencial para distinguir Nominativo (ἡ ἀρχή) de Dativo (τῇ ἀρχῇ).',
    ntExample: 'ἐν ἀρχῇ ἦν ὁ λόγος',
    ntRef: 'Jo 1:1',
  },
  {
    id: 'f-acc-s',
    caseName: 'Acusativo',
    number: 'Singular',
    gender: 'Feminino',
    article: 'τήν',
    ending: '-ην / -αν',
    exampleForm: 'γραφήν',
    ruleTitle: 'Acusativo Singular Feminino',
    ruleExplanation: 'Conserva a vogal do tema + ν final. Indica objeto direto feminino.',
    ntExample: 'ἐρευνᾶτε τὰς γραφάς / γράφω τὴν γραφήν',
    ntRef: 'Lc 4:21',
  },
  {
    id: 'f-nom-p',
    caseName: 'Nominativo',
    number: 'Plural',
    gender: 'Feminino',
    article: 'αἱ',
    ending: '-αι',
    exampleForm: 'γραφαί',
    ruleTitle: 'Nominativo Plural Feminino',
    ruleExplanation: 'Terminação -αι (paralela a -οι no masculino). Assim como -οι, -αι final conta como breve para acentuação.',
    ntExample: 'αἱ γραφαὶ μαρτυροῦσιν',
    ntRef: 'Jo 5:39',
  },
  {
    id: 'f-dat-p',
    caseName: 'Dativo',
    number: 'Plural',
    gender: 'Feminino',
    article: 'ταῖς',
    ending: '-αις',
    exampleForm: 'γραφαῖς',
    ruleTitle: 'Dativo Plural Feminino',
    ruleExplanation: 'Terminação -αις acompanha o artigo ταῖς.',
    ntExample: 'ἐν ταῖς γραφαῖς',
    ntRef: 'Mt 21:42',
  },
  {
    id: 'f-acc-p',
    caseName: 'Acusativo',
    number: 'Plural',
    gender: 'Feminino',
    article: 'τάς',
    ending: '-ας',
    exampleForm: 'γραφάς',
    ruleTitle: 'Acusativo Plural Feminino',
    ruleExplanation: 'Terminação -ας longa. Muito comum com substantivos abstratos e termos teológicos.',
    ntExample: 'κατὰ τὰς γραφάς',
    ntRef: '1Co 15:3',
  },
  // Neutro 2ª Declinação (ἔργον)
  {
    id: 'n-nom-s',
    caseName: 'Nominativo',
    number: 'Singular',
    gender: 'Neutro',
    article: 'τό',
    ending: '-ον',
    exampleForm: 'ἔργον',
    ruleTitle: 'Regra de Ouro do Neutro (Nom. = Acus.)',
    ruleExplanation: 'Em TODO o grego, o Nominativo e o Acusativo do gênero Neutro são idênticos! No singular terminam em -ον (2ª decl.). O contexto e o verbo definem se é sujeito ou objeto.',
    ntExample: 'καλὸν ἔργον ἠργάσατο',
    ntRef: 'Mt 26:10',
  },
  {
    id: 'n-nom-p',
    caseName: 'Nominativo',
    number: 'Plural',
    gender: 'Neutro',
    article: 'τά',
    ending: '-α',
    exampleForm: 'ἔργα',
    ruleTitle: 'Neutro Plural + Verbo no Singular (Regra Ática)',
    ruleExplanation: 'No plural, tanto o Nominativo quanto o Acusativo Neutro terminam em -α (τά ἔργα). Atenção sintática: um sujeito neutro plural frequentemente usa verbo no singular!',
    ntExample: 'τὰ ἔργα μου μαρτυρεῖ περὶ ἐμοῦ',
    ntRef: 'Jo 10:25',
  },
];

export interface VerbalParadigmCell {
  id: string;
  tense: 'Presente' | 'Imperfeito' | 'Futuro' | 'Aoristo 1º' | 'Perfeito';
  voice: 'Ativa' | 'Média/Passiva';
  person: '1ª Sg' | '2ª Sg' | '3ª Sg' | '1ª Pl' | '2ª Pl' | '3ª Pl';
  form: string;
  morphemeBreakdown: string;
  rule: string;
  translation: string;
}

export const VERBAL_PARADIGM_CELLS: VerbalParadigmCell[] = [
  // Presente Ativo Indicativo
  { id: 'pai-1s', tense: 'Presente', voice: 'Ativa', person: '1ª Sg', form: 'λύω', morphemeBreakdown: 'λυ + ω', rule: 'Desinência primária ativa alongada sem tema explícito visível.', translation: 'eu desato / estou desatando' },
  { id: 'pai-2s', tense: 'Presente', voice: 'Ativa', person: '2ª Sg', form: 'λύεις', morphemeBreakdown: 'λυ + εις', rule: 'Vogal temática ε + -ις.', translation: 'tu desatas' },
  { id: 'pai-3s', tense: 'Presente', voice: 'Ativa', person: '3ª Sg', form: 'λύει', morphemeBreakdown: 'λυ + ει', rule: 'Vogal temática ε + -ι.', translation: 'ele/ela desata' },
  { id: 'pai-1p', tense: 'Presente', voice: 'Ativa', person: '1ª Pl', form: 'λύομεν', morphemeBreakdown: 'λυ + ο + μεν', rule: 'Vogal temática ο (antes de μ/ν) + desinência -μεν.', translation: 'nós desatamos' },
  { id: 'pai-2p', tense: 'Presente', voice: 'Ativa', person: '2ª Pl', form: 'λύετε', morphemeBreakdown: 'λυ + ε + τε', rule: 'Vogal temática ε + desinência -τε.', translation: 'vós desatais' },
  { id: 'pai-3p', tense: 'Presente', voice: 'Ativa', person: '3ª Pl', form: 'λύουσι(ν)', morphemeBreakdown: 'λυ + ουσι(ν)', rule: 'De *λυ-ο-ντι > λύουσι(ν). O ν móvel aparece antes de vogal ou fim de frase.', translation: 'eles/elas desatam' },

  // Imperfeito Ativo Indicativo (Aumento + Aspecto Contínuo no Passado)
  { id: 'iai-1s', tense: 'Imperfeito', voice: 'Ativa', person: '1ª Sg', form: 'ἔλυον', morphemeBreakdown: 'ἐ (aumento) + λυ + ο + ν', rule: 'Aumento silábico ἐ- marca tempo passado no Indicativo; desinência secundária -ν.', translation: 'eu desatava / estava desatando' },
  { id: 'iai-2s', tense: 'Imperfeito', voice: 'Ativa', person: '2ª Sg', form: 'ἔλυες', morphemeBreakdown: 'ἐ + λυ + ε + ς', rule: 'Aumento ἐ- + tema λυ + ε + -ς.', translation: 'tu desatavas' },
  { id: 'iai-3s', tense: 'Imperfeito', voice: 'Ativa', person: '3ª Sg', form: 'ἔλυε(ν)', morphemeBreakdown: 'ἐ + λυ + ε(ν)', rule: 'Igual à 1ª Sg se perde o -ν, exceto pela vogal temática ε! (1ª Sg = ον, 3ª Sg = ε).', translation: 'ele/ela desatava' },
  { id: 'iai-1p', tense: 'Imperfeito', voice: 'Ativa', person: '1ª Pl', form: 'ἐλύομεν', morphemeBreakdown: 'ἐ + λυ + ο + μεν', rule: 'O acento recua até a antepenúltima sílaba possível.', translation: 'nós desatávamos' },
  { id: 'iai-2p', tense: 'Imperfeito', voice: 'Ativa', person: '2ª Pl', form: 'ἐλύετε', morphemeBreakdown: 'ἐ + λυ + ε + τε', rule: 'Aumento + tema presente + desinência secundária -τε.', translation: 'vós desatáveis' },
  { id: 'iai-3p', tense: 'Imperfeito', voice: 'Ativa', person: '3ª Pl', form: 'ἔλυον', morphemeBreakdown: 'ἐ + λυ + ο + ν', rule: 'Atenção: 1ª Sg e 3ª Pl do Imperfeito Ativo são idênticas (ἔλυον); o sujeito e o contexto distinguem!', translation: 'eles/elas desatavam' },

  // Aoristo 1º Ativo Indicativo (Aumento + Formativo -σα-)
  { id: 'aai-1s', tense: 'Aoristo 1º', voice: 'Ativa', person: '1ª Sg', form: 'ἔλυσα', morphemeBreakdown: 'ἐ + λυ + σα', rule: 'Aumento ἐ- (passado) + sufixo σ + vogal característica α. Expressa ação vista em sua totalidade (aspecto pontual/perfectivo).', translation: 'eu desatei' },
  { id: 'aai-2s', tense: 'Aoristo 1º', voice: 'Ativa', person: '2ª Sg', form: 'ἔλυσας', morphemeBreakdown: 'ἐ + λυ + σα + ς', rule: 'Formativo -σα- + desinência -ς.', translation: 'tu desataste' },
  { id: 'aai-3s', tense: 'Aoristo 1º', voice: 'Ativa', person: '3ª Sg', form: 'ἔλυσε(ν)', morphemeBreakdown: 'ἐ + λυ + σε(ν)', rule: 'Na 3ª Sg do Aoristo 1º, o α muda para ε (+ ν móvel opcional).', translation: 'ele/ela desatou' },
  { id: 'aai-1p', tense: 'Aoristo 1º', voice: 'Ativa', person: '1ª Pl', form: 'ἐλύσαμεν', morphemeBreakdown: 'ἐ + λυ + σα + μεν', rule: 'Formativo -σα- + desinência -μεν.', translation: 'nós desatamos (passado)' },
  { id: 'aai-2p', tense: 'Aoristo 1º', voice: 'Ativa', person: '2ª Pl', form: 'ἐλύσατε', morphemeBreakdown: 'ἐ + λυ + σα + τε', rule: 'Formativo -σα- + desinência -τε.', translation: 'vós desatastes' },
  { id: 'aai-3p', tense: 'Aoristo 1º', voice: 'Ativa', person: '3ª Pl', form: 'ἔλυσαν', morphemeBreakdown: 'ἐ + λυ + σα + ν', rule: 'Formativo -σα- + desinência -ν.', translation: 'eles/elas desataram' },

  // Perfeito Ativo Indicativo (Reduplicação + -κα-)
  { id: 'xai-1s', tense: 'Perfeito', voice: 'Ativa', person: '1ª Sg', form: 'λέλυκα', morphemeBreakdown: 'λε (reduplicação) + λυ + κα', rule: 'Consoante inicial repetida com ε (λε-) + sufixo -κα-. Indica ação concluída com efeito permanente no presente.', translation: 'eu tenho desatado (e permanece desatado)' },
  { id: 'xai-2s', tense: 'Perfeito', voice: 'Ativa', person: '2ª Sg', form: 'λέλυκας', morphemeBreakdown: 'λε + λυ + κα + ς', rule: 'Reduplicação + tema + -κα- + -ς.', translation: 'tu tens desatado' },
  { id: 'xai-3s', tense: 'Perfeito', voice: 'Ativa', person: '3ª Sg', form: 'λέλυκε(ν)', morphemeBreakdown: 'λε + λυ + κε(ν)', rule: 'Na 3ª Sg, -κα muda para -κε(ν) — compare com γέγονεν em Jo 1:3 e τετέλεσται (Passivo) em Jo 19:30.', translation: 'ele/ela tem desatado' },
  { id: 'xai-1p', tense: 'Perfeito', voice: 'Ativa', person: '1ª Pl', form: 'λελύκαμεν', morphemeBreakdown: 'λε + λυ + κα + μεν', rule: 'Reduplicação + -κα- + -μεν.', translation: 'nós temos desatado' },
  { id: 'xai-2p', tense: 'Perfeito', voice: 'Ativa', person: '2ª Pl', form: 'λελύκατε', morphemeBreakdown: 'λε + λυ + κα + τε', rule: 'Reduplicação + -κα- + -τε.', translation: 'vós tendes desatado' },
  { id: 'xai-3p', tense: 'Perfeito', voice: 'Ativa', person: '3ª Pl', form: 'λελύκασι(ν)', morphemeBreakdown: 'λε + λυ + κασι(ν)', rule: 'Desinência -ασι(ν) no Perfeito 3ª Pl (ou -αν na Koiné tardia).', translation: 'eles/elas têm desatado' },
];

export interface LessonQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type CurriculumLevelId = 'n1' | 'n2' | 'n3' | 'n4' | 'n5';

export interface CourseLesson {
  id: string;
  moduleId: string;
  code: string;
  title: string;
  durationMin: number;
  summary: string;
  keyPoints: Array<{ title: string; greekExample: string; detail: string }>;
  interactiveType: 'alphabet' | 'diphthongs' | 'nominal_table' | 'verbal_table' | 'syntax_lab';
  syntaxCases?: Array<{
    category: string;
    greek: string;
    ref: string;
    translation: string;
    exegeticalNote: string;
  }>;
  quiz: LessonQuizQuestion[];
  levelId?: CurriculumLevelId;
  /** IDs de versículos do corpus (ex.: ['JHN.1.1']) exibidos no passo Leitura Interlinear. */
  readingVerseIds?: string[];
  /** Códigos Strong sugeridos para revisão SM-2 nesta lição. */
  vocabStrongs?: string[];
  /** IDs antigos de versões anteriores que apontam para esta mesma lição. */
  legacyIds?: string[];
  /** Versão em que a lição foi/será liberada. */
  release?: '1.0.0' | '1.1' | '1.2' | '1.3' | '1.4' | '1.5';
}

export interface CourseModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  lessons: CourseLesson[];
  levelId?: CurriculumLevelId;
  release?: '1.0.0' | '1.1' | '1.2' | '1.3' | '1.4' | '1.5';
}

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 'mod1',
    number: 1,
    title: 'Alfabeto e Fonética',
    subtitle: 'Módulo 1 · Fundamentos de Leitura e Pronúncia',
    description: 'Domine as 24 letras, ditongos, espíritos áspero/brando, acentos politônicos e os sistemas de pronúncia Erasmiana e Koiné Reconstruída.',
    lessons: [
      {
        id: 'm1-l1',
        moduleId: 'mod1',
        code: '1.1',
        title: 'As 24 Letras, Sigma Final e Gama Nasal',
        durationMin: 12,
        summary: 'Reconheça instantaneamente maiúsculas (unciais) e minúsculas dos manuscritos, além das duas formas de sigma (σ medial, ς final) e o gama nasal (γγ, γκ, γξ, γχ).',
        keyPoints: [
          { title: 'Sigma Duplo (σ / ς)', greekExample: 'σοφός · κόσμος', detail: 'Usa-se σ no início e meio da palavra, e ς obrigatoriamente na última letra.' },
          { title: 'Gama Nasal (γ + velar)', greekExample: 'ἄγγελος (angelos)', detail: 'Antes de γ, κ, ξ ou χ, o primeiro γ soa como "n" nasal (ex.: εὐαγγέλιον = evangelion).' },
          { title: 'Letras Duplas (ζ, ξ, ψ)', greekExample: 'ζωή · δόξα · ψυχή', detail: 'Representam encontros consonantais em um único grafema (dz, ks, ps).' },
        ],
        interactiveType: 'alphabet',
        quiz: [
          {
            id: 'q-m1-1',
            question: 'Qual é a grafia correta de "kosmos" usando a regra do sigma final?',
            options: ['κόσμοσ', 'κόσμος', 'κόςμος', 'κόζμος'],
            correctIndex: 1,
            explanation: 'O sigma medial é σ, enquanto o sigma no fim da palavra assume obrigatoriamente a forma ς (κόσμος).',
          },
          {
            id: 'q-m1-2',
            question: 'Como se translitera o encontro γγ em ἄγγελος?',
            options: ['gg (aggelos)', 'ng (angelos)', 'gh (aghelos)', 'nk (ankelos)'],
            correctIndex: 1,
            explanation: 'O primeiro γ diante de outro γ torna-se gama nasal ("n"): ἄγγελος → angelos.',
          },
          {
            id: 'q-m1-3',
            question: 'Qual par representa corretamente o mesmo grafema em maiúscula e minúscula?',
            options: ['Η / ν', 'Ρ / ρ', 'Σ / ξ', 'Χ / ψ'],
            correctIndex: 1,
            explanation: 'Ρ (Rô maiúsculo) corresponde a ρ (rô minúsculo), pronunciado como "r", nunca como "p" (que é Π/π).',
          },
        ],
      },
      {
        id: 'm1-l2',
        moduleId: 'mod1',
        code: '1.2',
        title: 'Ditongos, Iota Subscrito e Sílabas',
        durationMin: 10,
        summary: 'Aprenda a distinguir ditongos próprios (αι, ει, οι, αυ, ευ, ου, υι) de ditongos impróprios com iota subscrito (ᾳ, ῃ, ῳ), cruciais para identificar o caso Dativo.',
        keyPoints: [
          { title: '7 Ditongos Próprios', greekExample: 'αὐτός · εὐαγγέλιον · οὐρανός', detail: 'Duas vogais pronunciadas em uma única emissão silábica.' },
          { title: 'Iota Subscrito (ᾳ, ῃ, ῳ)', greekExample: 'ἐν ἀρχῇ · τῷ λόγῳ', detail: 'Não altera o som na leitura erasmiana, mas assinala quase sempre o caso Dativo ou o Subjuntivo.' },
          { title: 'Trema (Diérese ¨)', greekExample: 'Μωϋσῆς · Ἠσαΐας', detail: 'Dois pontos sobre ι ou υ indicam que as vogais pertencem a sílabas separadas (não formam ditongo).' },
        ],
        interactiveType: 'diphthongs',
        quiz: [
          {
            id: 'q-m1-4',
            question: 'Qual é o valor fonético do ditongo ου tanto na pronúncia Erasmiana quanto na Koiné?',
            options: ['ou aberto', 'u longo (como em "tu")', 'oi fechado', 'ô longo'],
            correctIndex: 1,
            explanation: 'O dígrafo ου soa como "u" longo em ambos os sistemas (ex.: οὐρανός = uranós).',
          },
          {
            id: 'q-m1-5',
            question: 'O que o iota subscrito em τῇ γραφῇ indica morfologicamente?',
            options: ['Que a palavra é plural', 'Marca típica do caso Dativo Singular', 'Pronúncia nasal', 'Aumento temporal'],
            correctIndex: 1,
            explanation: 'O iota subscrito preserva um antigo iota do Dativo Singular na 1ª (-ῃ, -ᾳ) e 2ª (-ῳ) declinações.',
          },
        ],
      },
      {
        id: 'm1-l3',
        moduleId: 'mod1',
        code: '1.3',
        title: 'Espíritos (Áspero/Brando) e Acentuação Politônica',
        durationMin: 12,
        summary: 'Diferencie palavras idênticas à primeira vista por meio dos espíritos (ἐν vs. ἕν) e dos três acentos gregos: agudo (´), grave (`) e circunflexo (῀).',
        keyPoints: [
          { title: 'Espírito Brando ( ’ ) vs. Áspero ( ‘ )', greekExample: 'ἀρχή (sem h) vs. ἁμαρτία (hamartia)', detail: 'Toda palavra iniciada por vogal, ditongo ou ρ recebe espírito. O áspero adiciona som de "h" aspirado (erasmiano) e origina palavras com "h" em português (ὕδωρ → hidro).' },
          { title: 'Pares Mínimos pelo Espírito', greekExample: 'εἰς ("para") vs. εἷς ("um")', detail: 'Um simples espírito ou acento muda radicalmente o sentido: ἦν ("era") vs. ἥν ("a qual").' },
          { title: 'Três Acentos', greekExample: 'λόγος · καὶ · πνεῦμα', detail: 'Agudo (pode ir nas 3 últimas sílabas), Grave (substitui o agudo na última sílaba antes de outra palavra) e Circunflexo (apenas em vogal longa/ditongo nas 2 últimas sílabas).' },
        ],
        interactiveType: 'alphabet',
        quiz: [
          {
            id: 'q-m1-6',
            question: 'Qual palavra grega possui espírito áspero e originou o prefixo "hidro-"?',
            options: ['ἀνήρ', 'ὕδωρ', 'ἐλπίς', 'ὄνομα'],
            correctIndex: 1,
            explanation: 'Todo υ inicial em grego recebe obrigatoriamente espírito áspero (ὕδωρ = hydōr, água).',
          },
          {
            id: 'q-m1-7',
            question: 'Por que a conjunção καί aparece escrita como καὶ no meio de uma frase?',
            options: ['Porque mudou de significado', 'O acento agudo na última sílaba vira grave antes de outra palavra', 'Por causa do caso dativo', 'É um erro de cópia'],
            correctIndex: 1,
            explanation: 'Regra de acentuação grega: um acento agudo na sílaba final (oxítona) torna-se grave quando seguido por outra palavra sem pontuação intermediária.',
          },
        ],
      },
      {
        id: 'm1-l4',
        moduleId: 'mod1',
        code: '1.4',
        title: 'Pronúncia Erasmiana vs. Koiné Reconstruída',
        durationMin: 10,
        summary: 'Compare os dois grandes sistemas usados em seminários teológicos e universidades: a convenção pedagógica Erasmiana e a fonologia histórica do século I (Koiné Reconstruída).',
        keyPoints: [
          { title: 'Por que aprender Erasmiana?', greekExample: 'η ≠ ι ≠ ει', detail: 'Distingue claramente vogais que na Koiné tardia convergiram para /i/ (iotacismo), facilitando a memorização ortográfica de terminações verbais e nominais.' },
          { title: 'Como soava no século I (Koiné)?', greekExample: 'β→/β/, φ→/f/, αι→/ε/, αυ→/av/', detail: 'Paulo e os apóstolos falavam uma transição entre o ático clássico e o grego moderno, onde oclusivas aspiradas tornaram-se fricativas e ditongos monotongaram-se.' },
        ],
        interactiveType: 'diphthongs',
        quiz: [
          {
            id: 'q-m1-8',
            question: 'Qual característica marca a pronúncia Koiné Reconstruída do século I?',
            options: ['O ditongo αι soa como "ai"', 'O ditongo αι monotonga-se para "é" aberto e β/φ tornam-se fricativos', 'Todas as vogais são mudas', 'O espírito áspero é pronunciado fortemente como "kh"'],
            correctIndex: 1,
            explanation: 'Na Koiné do período apostólico, αι já havia se tornado /ɛ/, e β, φ, θ, χ evoluíram para fricativas.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod2',
    number: 2,
    title: 'Morfologia Nominal',
    subtitle: 'Módulo 2 · Declinações, Casos, Artigos e Pronomes',
    description: 'Explore tabelas interativas das 3 declinações, o papel sintático dos 5 casos gregos, adjetivos atributivos/predicativos e pronomes.',
    lessons: [
      {
        id: 'm2-l1',
        moduleId: 'mod2',
        code: '2.1',
        title: 'O Artigo Definido e a Lógica dos 5 Casos',
        durationMin: 15,
        summary: 'Em grego, a função sintática não depende da posição na frase, mas das terminações de caso. O artigo (ὁ, ἡ, τό) é a chave mestra que acompanha o substantivo em gênero, número e caso.',
        keyPoints: [
          { title: 'Nominativo vs. Acusativo', greekExample: 'ὁ θεὸς (Sujeito) vs. τὸν θεόν (Objeto)', detail: 'Mesmo se τὸν θεόν vier no início da frase por ênfase, o caso Acusativo garante que ele é o objeto, nunca o sujeito.' },
          { title: 'Genitivo e Dativo', greekExample: 'τοῦ θεοῦ ("de Deus") · τῷ θεῷ ("a/para/em Deus")', detail: 'O Genitivo restringe e especifica ("de"); o Dativo expressa relação indireta, localização ("em") ou instrumento ("com/por").' },
          { title: 'Vocativo', greekExample: 'Κύριε ("Ó Senhor")', detail: 'Usado exclusivamente para invocação ou discurso direto.' },
        ],
        interactiveType: 'nominal_table',
        quiz: [
          {
            id: 'q-m2-1',
            question: 'Na frase "τὸν λόγον ἀγαπᾷ ὁ μαθητής", quem pratica a ação de amar?',
            options: ['τὸν λόγον (a palavra)', 'ὁ μαθητής (o discípulo)', 'Ambos', 'Não é possível saber'],
            correctIndex: 1,
            explanation: 'ὁ μαθητής está no Nominativo (sujeito), mesmo estando no fim da frase; τὸν λόγον está no Acusativo (objeto direto).',
          },
        ],
      },
      {
        id: 'm2-l2',
        moduleId: 'mod2',
        code: '2.2',
        title: '1ª e 2ª Declinações: Tabela Interativa Completa',
        durationMin: 18,
        summary: 'Clique em qualquer terminação na tabela abaixo para inspecionar sua regra fonética, artigo correspondente e ocorrência real no Novo Testamento.',
        keyPoints: [
          { title: '2ª Declinação (Temas em -ο)', greekExample: 'λόγος (Masc.) · ἔργον (Neutro)', detail: 'Maioria masculina (-ος) e todos os neutros (-ον no singular, -α no plural).' },
          { title: '1ª Declinação (Temas em -α / -η)', greekExample: 'γραφή · βασιλεία · δόξα', detail: 'Majoritariamente feminina. Após ε, ι ou ρ mantém α puro (ἡμέρα, ἡμέρας); após sibilantes alterna α/ης (δόξα, δόξης).' },
          { title: 'Regra Universal do Neutro', greekExample: 'τὸ ἔργον · τὰ ἔργα', detail: 'Nominativo e Acusativo Neutro são sempre idênticos, e um sujeito neutro plural frequentemente rege verbo no singular.' },
        ],
        interactiveType: 'nominal_table',
        quiz: [
          {
            id: 'q-m2-2',
            question: 'Qual terminação é universal para o Genitivo Plural em TODAS as declinações e gêneros?',
            options: ['-ους', '-οις', '-ων', '-ας'],
            correctIndex: 2,
            explanation: 'Todo Genitivo Plural em grego termina em -ων (τῶν λόγων, τῶν γραφῶν, τῶν ἐθνῶν).',
          },
          {
            id: 'q-m2-3',
            question: 'Na 2ª declinação neutra, quais casos são obrigatoriamente idênticos no plural?',
            options: ['Genitivo e Dativo', 'Nominativo e Acusativo (-α)', 'Dativo e Acusativo', 'Vocativo e Genitivo'],
            correctIndex: 1,
            explanation: 'Em todo gênero neutro grego, Nominativo, Vocativo e Acusativo são idênticos (-ον no sg., -α no pl.).',
          },
        ],
      },
      {
        id: 'm2-l3',
        moduleId: 'mod2',
        code: '2.3',
        title: '3ª Declinação e Temas Consonantais',
        durationMin: 16,
        summary: 'Entenda por que σάρξ muda para σαρκός e πνεῦμα muda para πνεύματος: tudo se resolve encontrando o tema real no Genitivo Singular (-ος)!',
        keyPoints: [
          { title: 'O Segredo do Genitivo (-ος)', greekExample: 'πνεῦμα, πνεύματος (tema πνευματ-)', detail: 'Remova -ος do Genitivo Singular para descobrir o tema consonantal verdadeiro.' },
          { title: 'Quadrado das Oclusivas com -ς', greekExample: 'σαρκ + ς = σάρξ · ἐλπιδ + ς = ἐλπίς', detail: 'Labiais (π,β,φ)+ς → ψ; Velares (κ,γ,χ)+ς → ξ; Dentais (τ,δ,θ) desaparecem antes de ς.' },
          { title: 'Temas em -ι (πίστις, χάρις)', greekExample: 'πίστις, πίστεως · χάρις, χάριτος', detail: 'Palavras vitais como πίστις e δύναμις alternam ι/ε (πίστεως) no Genitivo Singular.' },
        ],
        interactiveType: 'nominal_table',
        quiz: [
          {
            id: 'q-m2-4',
            question: 'Qual é o tema real do substantivo σάρξ (Genitivo σαρκός)?',
            options: ['σαρ-', 'σαρκ-', 'σαρξ-', 'σαρκο-'],
            correctIndex: 1,
            explanation: 'Retirando -ος de σαρκός resta o tema σαρκ-. No Nominativo Singular, κ + ς funde-se em ξ (σάρξ).',
          },
        ],
      },
      {
        id: 'm2-l4',
        moduleId: 'mod2',
        code: '2.4',
        title: 'Adjetivos (Atributivo vs. Predicativo) e Pronomes',
        durationMin: 14,
        summary: 'Aprenda como a posição do artigo muda completamente a tradução teológica entre "o bom Deus" (atributivo) e "Deus é bom" (predicativo).',
        keyPoints: [
          { title: 'Posição Atributiva (com artigo)', greekExample: 'ὁ ἀγαθὸς θεός ou ὁ θεὸς ὁ ἀγαθός', detail: 'O adjetivo vem imediatamente após o artigo: traduz-se "o Deus bom / o bom Deus".' },
          { title: 'Posição Predicativa (fora do artigo)', greekExample: 'ἀγαθὸς ὁ θεός ou ὁ θεὸς ἀγαθός', detail: 'O adjetivo não é precedido diretamente pelo artigo: gera uma asserção ("Deus é bom!").' },
          { title: 'Três Usos de αὐτός', greekExample: 'αὐτὸς ὁ κύριος ("o próprio Senhor") · ὁ αὐτὸς κύριος ("o mesmo Senhor")', detail: 'Sem artigo em posição predicativa significa "ele mesmo"; após o artigo significa "o mesmo"; nos casos oblíquos significa "ele/ela".' },
        ],
        interactiveType: 'syntax_lab',
        syntaxCases: [
          {
            category: 'Posição Atributiva',
            greek: 'τὸν υἱὸν τὸν μονογενῆ',
            ref: 'Jo 3:16',
            translation: 'o Filho unigênito',
            exegeticalNote: 'Segunda posição atributiva (substantivo articulado + artigo + adjetivo) enfatiza ambos os termos igualmente.',
          },
          {
            category: 'Posição Predicativa',
            greek: 'πιστὸς ὁ θεός',
            ref: '1Co 1:9',
            translation: 'Fiel é Deus',
            exegeticalNote: 'πιστὸς está fora do artigo ὁ, formando uma declaração predicativa enfática sem precisar do verbo ἐστίν.',
          },
        ],
        quiz: [
          {
            id: 'q-m2-5',
            question: 'Como se traduz "ὁ αὐτὸς λόγος" (com αὐτός em posição atributiva)?',
            options: ['ele mesmo falou', 'a mesma palavra', 'a palavra dele', 'esta palavra'],
            correctIndex: 1,
            explanation: 'Quando αὐτός aparece imediatamente após o artigo (posição atributiva), significa "o mesmo".',
          },
        ],
      },
    ],
  },
  {
    id: 'mod3',
    number: 3,
    title: 'O Sistema Verbal Grego',
    subtitle: 'Módulo 3 · Aspecto, Tempos, Vozes e Modos',
    description: 'Domine a lógica aspectual do verbo grego: Presente, Imperfeito, Futuro, Aoristo, Perfeito e Mais-que-perfeito nas vozes Ativa, Média e Passiva.',
    lessons: [
      {
        id: 'm3-l1',
        moduleId: 'mod3',
        code: '3.1',
        title: 'Aspecto Verbal, Presente e Imperfeito',
        durationMin: 16,
        summary: 'No grego Koiné, o mais importante no verbo não é apenas "quando" a ação ocorre, mas o ASPECTO (como o autor retrata a ação: contínua, pontual ou estado resultante).',
        keyPoints: [
          { title: 'Aspecto Imperfectivo (Presente e Imperfeito)', greekExample: 'πιστεύω ("creio continuamente") · ἔλυον ("desatava")', detail: 'Retrata a ação por dentro, em andamento ou repetição habitual.' },
          { title: 'O Aumento (ἐ-)', greekExample: 'λύω → ἔλυον · ἀκούω → ἤκουον', detail: 'Aparece apenas no modo Indicativo para marcar tempo passado (Imperfeito, Aoristo e Mais-que-perfeito). Vogais iniciais alongam-se (α→η, ε→η, ο→ω).' },
        ],
        interactiveType: 'verbal_table',
        quiz: [
          {
            id: 'q-m3-1',
            question: 'Qual é a marca morfológica exclusiva do modo Indicativo para tempos passados?',
            options: ['Reduplicação', 'Aumento silábico (ἐ-) ou temporal', 'Iota subscrito', 'Sufixo -σω'],
            correctIndex: 1,
            explanation: 'O aumento (ἐ- ou alongamento vocálico inicial) só existe no modo Indicativo (Imperfeito, Aoristo e Mais-que-perfeito).',
          },
        ],
      },
      {
        id: 'm3-l2',
        moduleId: 'mod3',
        code: '3.2',
        title: 'Futuro e Aoristo (1º Sigmatico e 2º Radical)',
        durationMin: 18,
        summary: 'Compare o Futuro (-σω) com o Aoristo (ἔλυσα / ἔλαβον), o tempo narrativo mais comum do Novo Testamento.',
        keyPoints: [
          { title: 'Aoristo não significa "instantâneo"', greekExample: 'ἐβασίλευσεν ("reinou por 40 anos")', detail: 'O Aoristo possui aspecto perfectivo/global: apresenta a ação inteira como um evento completo, sem focar em sua duração interna.' },
          { title: 'Aoristo 1º vs. Aoristo 2º', greekExample: 'ἔλυσα (-σα-) vs. ἔλαβον (de λαμβάνω)', detail: 'Ambos têm o mesmo valor gramatical! O Aoristo 2º altera a raiz verbal e usa as desinências secundárias do Imperfeito (sem o tema presente).' },
          { title: 'Futuro Sigmatico', greekExample: 'λύσω · σώσω · κηρύξω (κ+σ=ξ)', detail: 'Adiciona o formativo -σ- antes da vogal temática; oclusivas combinam-se com σ formando ψ, ξ ou σ.' },
        ],
        interactiveType: 'verbal_table',
        quiz: [
          {
            id: 'q-m3-2',
            question: 'Analise a forma ἔλυσα (de λύω): qual é a análise morfológica exata?',
            options: [
              'Imperfeito Ativo Indicativo, 1ª Sg',
              'Aoristo Ativo Indicativo, 1ª Sg',
              'Perfeito Ativo Indicativo, 1ª Sg',
              'Futuro Médio Indicativo, 3ª Sg',
            ],
            correctIndex: 1,
            explanation: 'Aumento ἐ- + raiz λυ + formativo sigmático -σα = Aoristo 1º Ativo Indicativo, 1ª Pessoa Singular.',
          },
        ],
      },
      {
        id: 'm3-l3',
        moduleId: 'mod3',
        code: '3.3',
        title: 'Perfeito e Mais-que-perfeito: Resultado Permanente',
        durationMin: 15,
        summary: 'Descubra o poder teológico do Perfeito grego em textos como "Está consumado" (τετέλεσται) e "Está escrito" (γέγραπται).',
        keyPoints: [
          { title: 'Reduplicação + -κα-', greekExample: 'λύω → λέλυκα · γράφω → γέγραφα', detail: 'Repete a consoante inicial com ε (λε-, γε-, πε-). Em oclusivas aspiradas (φ, θ, χ), a reduplicação usa a surda correspondente: φιλέω → πεφίληκα.' },
          { title: 'Valor Exegético do Perfeito', greekExample: 'τετέλεσται (Jo 19:30) · σεσῳσμένοι ἐστέ (Ef 2:8)', detail: 'Indica uma ação concluída no passado cujo estado resultante permanece válido e ativo no presente.' },
          { title: 'Mais-que-perfeito', greekExample: 'ἐλελύκειν / πεποιήκει', detail: 'Indica estado resultante no passado ("já havia sido feito e permanecia assim").' },
        ],
        interactiveType: 'verbal_table',
        quiz: [
          {
            id: 'q-m3-3',
            question: 'Por que Efésios 2:8 usa o Perfeito (ἐστε σεσῳσμένοι) em vez do Aoristo simples?',
            options: [
              'Para indicar uma ação ainda não iniciada',
              'Para enfatizar que a salvação concedida no passado produz um estado presente contínuo',
              'Porque é uma ordem no imperativo',
              'Para expressar dúvida hipotética',
            ],
            correctIndex: 1,
            explanation: 'O Perfeito Passivo destaca o estado permanente ("estais salvos como resultado contínuo da obra de Cristo").',
          },
        ],
      },
      {
        id: 'm3-l4',
        moduleId: 'mod3',
        code: '3.4',
        title: 'Vozes (Ativa, Média, Passiva) e os 6 Modos',
        durationMin: 17,
        summary: 'Vá além do Indicativo: compreenda a Voz Média (sujeito envolvido no resultado da ação) e os modos Subjuntivo, Optativo, Imperativo, Infinitivo e Particípio.',
        keyPoints: [
          { title: 'Voz Média vs. Passiva', greekExample: 'ἐλούσατο ("lavou-se") vs. ἐλούσθη ("foi lavado")', detail: 'No Presente e Imperfeito compartilham formas (-ομαι / -όμην), mas no Aoristo e Futuro distinguem-se (-σάμην Média vs. -θην Passiva).' },
          { title: 'Subjuntivo e Optativo', greekExample: 'ἵνα πιστεύσητε (Subj. -ω/-η) · μὴ γένοιτο (Opt. "De modo nenhum!")', detail: 'O Subjuntivo alonga a vogal temática (ω/η) para expressar propósito, exortação ou eventualidade; o Optativo (-οι-) expressa desejo veemente.' },
          { title: 'Imperativo Presente vs. Aoristo', greekExample: 'αἰτεῖτε ("pedi continuamente") vs. δός ("dá")', detail: 'No Imperativo, o aspecto é tudo: Presente ordena hábito contínuo; Aoristo ordena ação como um todo ou ponto de decisão.' },
        ],
        interactiveType: 'verbal_table',
        quiz: [
          {
            id: 'q-m3-4',
            question: 'Qual é o sinal visual mais rápido para reconhecer o modo Subjuntivo?',
            options: ['Aumento ἐ-', 'Vogais temáticas alongadas (ω e η)', 'Sufixo -θην', 'Partícula ἄν obrigatória'],
            correctIndex: 1,
            explanation: 'O Subjuntivo alonga a vogal temática de ο/ε para ω/η (ex.: λύωμεν, λύητε, πιστεύσητε).',
          },
        ],
      },
    ],
  },
  {
    id: 'mod4',
    number: 4,
    title: 'Sintaxe Avançada e Exegese',
    subtitle: 'Módulo 4 · Casos, Particípios, Condicionais e Discurso',
    description: 'Aplique a gramática grega diretamente à exegese do Novo Testamento: genitivos teológicos, funções do particípio, orações condicionais e análise discursiva.',
    lessons: [
      {
        id: 'm4-l1',
        moduleId: 'mod4',
        code: '4.1',
        title: 'Usos Exegéticos dos Casos e Regra de Granville Sharp',
        durationMin: 18,
        summary: 'Analise distinções teológicas clássicas: Genitivo Subjetivo vs. Objetivo (πίστις Χριστοῦ), Genitivo Epexegético e a construção Artigo-Substantivo-καί-Substantivo.',
        keyPoints: [
          { title: 'Genitivo Subjetivo vs. Objetivo', greekExample: 'ἡ ἀγάπη τοῦ θεοῦ (Rm 5:5 vs. 1Jo 2:5)', detail: 'Subjetivo: "o amor que Deus sente por nós" (Deus é o sujeito do verbo implícito). Objetivo: "o nosso amor por Deus" (Deus é o objeto).' },
          { title: 'Regra de Granville Sharp', greekExample: 'τοῦ μεγάλου θεοῦ καὶ σωτῆρος ἡμῶν Ἰησοῦ Χριστοῦ (Tt 2:13)', detail: 'Quando um único artigo precede dois substantivos singulares, não-próprios e pessoais ligados por καί, ambos referem-se à mesma Pessoa ("nosso grande Deus e Salvador Jesus Cristo").' },
        ],
        interactiveType: 'syntax_lab',
        syntaxCases: [
          {
            category: 'Genitivo Subjetivo / Objetivo',
            greek: 'διὰ πίστεως Ἰησοῦ Χριστοῦ',
            ref: 'Gl 2:16 / Rm 3:22',
            translation: 'pela fé em Jesus Cristo / fidelidade de Jesus Cristo',
            exegeticalNote: 'Um dos debates exegéticos centrais de Paulo: Genitivo Objetivo ("fé em Cristo") vs. Genitivo Subjetivo ("fidelidade do próprio Cristo").',
          },
          {
            category: 'Regra de Granville Sharp',
            greek: 'τοῦ θεοῦ ἡμῶν καὶ σωτῆρος Ἰησοῦ Χριστοῦ',
            ref: '2Pe 1:1',
            translation: 'de nosso Deus e Salvador Jesus Cristo',
            exegeticalNote: 'O artigo único τοῦ governa ambos os títulos singulares pessoais (θεοῦ e σωτῆρος), identificando Jesus explicitamente como Deus e Salvador.',
          },
          {
            category: 'Dativo Instrumental vs. Locativo',
            greek: 'τῇ γὰρ χάριτί ἐστε σεσῳσμένοι',
            ref: 'Ef 2:8',
            translation: 'pois pela graça tendes sido salvos',
            exegeticalNote: 'τῇ χάριτι funciona como Dativo Instrumental/Causal sem preposição.',
          },
        ],
        quiz: [
          {
            id: 'q-m4-1',
            question: 'Na expressão "ὁ φόβος τοῦ κυρίου" (o temor do Senhor), que tipo de Genitivo está presente?',
            options: ['Genitivo Subjetivo (o Senhor teme)', 'Genitivo Objetivo (temor dirigido ao Senhor)', 'Genitivo de Separação', 'Genitivo Partitivo'],
            correctIndex: 1,
            explanation: 'O Senhor é o objeto do temor reverente dos fiéis, configurando um Genitivo Objetivo.',
          },
        ],
      },
      {
        id: 'm4-l2',
        moduleId: 'mod4',
        code: '4.2',
        title: 'Sintaxe do Particípio e Genitivo Absoluto',
        durationMin: 18,
        summary: 'Classifique os particípios em Adjetival (com artigo), Adverbial (circunstancial) e Perifrástico, além do famoso Genitivo Absoluto.',
        keyPoints: [
          { title: 'Particípio Adjetival (Substantivado)', greekExample: 'ὁ πιστεύων ("aquele que crê")', detail: 'Sempre articulado; atua como substantivo ou modificador direto.' },
          { title: 'Particípio Adverbial (Anartro)', greekExample: 'πορευθέντες οὖν μαθητεύσατε (Mt 28:19)', detail: 'Sem artigo; modifica o verbo principal expressando tempo, causa, meio, condição ou concessão (ex.: "tendo ido / enquanto ides, fazei discípulos").' },
          { title: 'Genitivo Absoluto', greekExample: 'ταῦτα αὐτοῦ λαλοῦντος (Mt 9:18)', detail: 'Substantivo/pronome no Genitivo + Particípio no Genitivo sem ligação sintática direta com o restante da oração — equivale a uma oração subordinada temporal ("enquanto ele falava estas coisas").' },
        ],
        interactiveType: 'syntax_lab',
        syntaxCases: [
          {
            category: 'Particípio Concessivo',
            greek: 'ὃς ἐν μορφῇ θεοῦ ὑπάρχων',
            ref: 'Fp 2:6',
            translation: 'o qual, embora subsistindo em forma de Deus...',
            exegeticalNote: 'Em contraste com οὐχ ἁρπαγμὸν ἡγήσατο, o particípio presente ὑπάρχων assume sentido concessivo ("embora fosse") ou causal ("por ser").',
          },
          {
            category: 'Particípio Temporal / Instrumental',
            greek: 'πορευθέντες οὖν μαθητεύσατε',
            ref: 'Mt 28:19',
            translation: 'Indo, portanto, fazei discípulos',
            exegeticalNote: 'O verbo principal no Imperativo é μαθητεύσατε ("fazei discípulos"); πορευθέντες é particípio aoristo de circunstância atendente.',
          },
        ],
        quiz: [
          {
            id: 'q-m4-2',
            question: 'Em Mateus 28:19 ("πορευθέντες οὖν μαθητεύσατε"), qual é o único verbo no modo Imperativo principal?',
            options: ['πορευθέντες (indo)', 'μαθητεύσατε (fazei discípulos)', 'βαπτίζοντες (batizando)', 'διδάσκοντες (ensinando)'],
            correctIndex: 1,
            explanation: 'μαθητεύσατε é o Imperativo principal; os outros três são particípios que descrevem o meio e as circunstâncias da grande comissão.',
          },
        ],
      },
      {
        id: 'm4-l3',
        moduleId: 'mod4',
        code: '4.3',
        title: 'Orações Condicionais (1ª, 2ª, 3ª e 4ª Classes)',
        durationMin: 16,
        summary: 'Aprenda a ler a "temperatura" retórica de uma condição em grego: o autor a assume como verdadeira (1ª classe), contrária aos fatos (2ª), provável/hipotética (3ª) ou remota (4ª)?',
        keyPoints: [
          { title: '1ª Classe (εἰ + Indicativo)', greekExample: 'εἰ υἱὸς εἶ τοῦ θεοῦ (Mt 4:3)', detail: 'Suposta como verdadeira para efeito de argumento ("Se — como de fato é o caso — és Filho de Deus").' },
          { title: '2ª Classe (εἰ + Ind. Passado ... ἄν)', greekExample: 'εἰ ἦς ὧδε, οὐκ ἂν ἀπέθανεν (Jo 11:21)', detail: 'Contrária aos fatos ("Se estivesses aqui — mas não estavas — meu irmão não teria morrido").' },
          { title: '3ª Classe (ἐάν + Subjuntivo)', greekExample: 'ἐὰν ἀγαπᾶτέ με (Jo 14:15)', detail: 'Condição eventual/provável no futuro ou verdade geral ("Se me amardes...").' },
          { title: '4ª Classe (εἰ + Optativo)', greekExample: 'εἰ καὶ πάσχοιτε (1Pe 3:14)', detail: 'Possibilidade remota ou desejo cortês ("Mesmo que viésseis a sofrer...").' },
        ],
        interactiveType: 'syntax_lab',
        syntaxCases: [
          {
            category: 'Condicional de 1ª Classe',
            greek: 'εἰ δὲ Χριστὸς οὐκ ἐγήγερται, κενὸν ἄρα τὸ κήρυγμα ἡμῶν',
            ref: '1Co 15:14',
            translation: 'E, se Cristo não ressuscitou, é vã a nossa pregação',
            exegeticalNote: 'Paulo assume momentaneamente a premissa adversária como verdadeira (εἰ + Perfeito Indicativo) para provar seu absurdo lógico.',
          },
          {
            category: 'Condicional de 2ª Classe',
            greek: 'εἰ ἐγίνωσκες τὴν δωρεὰν τοῦ θεοῦ',
            ref: 'Jo 4:10',
            translation: 'Se conhecesses o dom de Deus...',
            exegeticalNote: 'εἰ + Imperfeito Indicativo mostra que a mulher samaritana de fato ainda não conhecia o dom.',
          },
        ],
        quiz: [
          {
            id: 'q-m4-3',
            question: 'Qual combinação identifica uma oração condicional de 3ª Classe (eventual/hipotética)?',
            options: ['εἰ + Imperfeito Indicativo + ἄν', 'ἐάν + Subjuntivo', 'εἰ + Optativo', 'ὅτι + Presente Indicativo'],
            correctIndex: 1,
            explanation: 'A conjunção ἐάν (= εἰ + ἄν) combinada com o modo Subjuntivo forma a condicional de 3ª classe.',
          },
        ],
      },
      {
        id: 'm4-l4',
        moduleId: 'mod4',
        code: '4.4',
        title: 'Análise de Discurso, Pós-positivas e Quiasmos',
        durationMin: 16,
        summary: 'Enxergue a arquitetura macroestrutural dos textos bíblicos através de conectores lógicos (γάρ, οὖν, δέ, ἀλλά) e paralelismos quiásticos.',
        keyPoints: [
          { title: 'Mapa dos Conectores', greekExample: 'γάρ (fundamento) · οὖν (conclusão) · δέ (transição) · ἀλλά (contraste forte)', detail: 'Antes de interpretar um versículo isolado, trace os conectores pós-positivos (sempre na 2ª posição da cláusula).' },
          { title: 'Estrutura Quiástica (A-B-B’-A’)', greekExample: 'Jo 1:1–18 · 1Co 13:4 · Fp 2:6–11', detail: 'O centro do quiasmo costuma carregar a ênfase teológica principal do parágrafo.' },
        ],
        interactiveType: 'syntax_lab',
        syntaxCases: [
          {
            category: 'Inferência de Discurso (ἄρα νῦν)',
            greek: 'Οὐδὲν ἄρα νῦν κατάκριμα τοῖς ἐν Χριστῷ Ἰησοῦ',
            ref: 'Rm 8:1',
            translation: 'Nenhuma, portanto, agora condenação há para os que estão em Cristo Jesus',
            exegeticalNote: 'ἄρα retoma todo o arco argumentativo de Romanos 5–7, abrindo a seção triunfal do capítulo 8.',
          },
          {
            category: 'Inclusio e Quiasmo',
            greek: 'Ἐν ἀρχῇ ἦν ὁ λόγος ... καὶ θεὸς ἦν ὁ λόγος',
            ref: 'Jo 1:1',
            translation: 'Prólogo em escada (concatenatio)',
            exegeticalNote: 'Cada cláusula retoma a última palavra da cláusula anterior: λόγος → λόγος / θεόν → θεὸς / λόγος.',
          },
        ],
        quiz: [
          {
            id: 'q-m4-4',
            question: 'Por que γάρ e δέ não aparecem como a primeira palavra de uma oração grega?',
            options: [
              'São conjunções pós-positivas',
              'São verbos no infinitivo',
              'Só existem no plural',
              'São exclusivas do Apocalipse',
            ],
            correctIndex: 0,
            explanation: 'Conjunções pós-positivas (γάρ, δέ, οὖν, μέν, ἄρα) ocupam obrigatoriamente a 2ª posição da oração, mesmo que na tradução portuguesa venham no início ("Pois...", "Portanto...").',
          },
        ],
      },
    ],
  },
];
