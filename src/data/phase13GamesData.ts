export interface SemanticItem {
  lemma: string;
  strongs: string;
  gloss: string;
}

export interface SemanticField {
  id: string;
  title: string;
  greekHint: string;
  difficulty: 1 | 2 | 3;
  nuance: string;
  /** Campos com lemas partilhados ou raízes sobrepostas que nunca entram no mesmo tabuleiro. */
  conflictsWith: string[];
  items: [SemanticItem, SemanticItem, SemanticItem, SemanticItem];
}

/**
 * c2 — Campos Semânticos 4×4 (Synápsis).
 * Todos os Strong verificados contra o corpus SQLite SBLGNT/MorphGNT (5.332 lemas).
 */
export const SEMANTIC_FIELDS: SemanticField[] = [
  {
    id: 'poder',
    title: 'Poder, Força & Autoridade',
    greekHint: 'δύναμις ≠ ἐξουσία',
    difficulty: 2,
    nuance:
      '**δύναμις** é capacidade intrínseca (de onde vem «dinamite»); **ἐξουσία** é autoridade/direito delegado; **ἰσχύς** realça o vigor físico ou ativo; **κράτος** é o domínio triunfante que subjuga (Ef 1:19 reúne três deles!).',
    conflictsWith: ['reino'],
    items: [
      { lemma: 'δύναμις', strongs: 'G1411', gloss: 'capacidade, poder' },
      { lemma: 'ἐξουσία', strongs: 'G1849', gloss: 'autoridade, direito' },
      { lemma: 'ἰσχύς', strongs: 'G2479', gloss: 'vigor, força ativa' },
      { lemma: 'κράτος', strongs: 'G2904', gloss: 'domínio, poderio' },
    ],
  },
  {
    id: 'tempo',
    title: 'Tempo, Estação & Eternidade',
    greekHint: 'χρόνος vs καιρός',
    difficulty: 1,
    nuance:
      '**χρόνος** mede duração sequencial; **καιρός** é o momento oportuno/decisivo na história da salvação; **αἰών** designa uma era ou a eternidade; **ἡμέρα** marca o dia (literal ou escatológico, «o Dia do Senhor»).',
    conflictsWith: [],
    items: [
      { lemma: 'χρόνος', strongs: 'G5550', gloss: 'duração, tempo' },
      { lemma: 'καιρός', strongs: 'G2540', gloss: 'momento oportuno' },
      { lemma: 'αἰών', strongs: 'G165', gloss: 'era, eternidade' },
      { lemma: 'ἡμέρα', strongs: 'G2250', gloss: 'dia, época' },
    ],
  },
  {
    id: 'misericordia',
    title: 'Amor, Graça & Compaixão',
    greekHint: 'o caráter misericordioso',
    difficulty: 1,
    nuance:
      '**ἀγάπη** busca o bem do outro; **χάρις** é favor imerecido; **ἔλεος** é misericórdia perante a miséria/culpa; **μακροθυμία** é paciência longânime que retém a ira («longo de ânimo»).',
    conflictsWith: ['reino'],
    items: [
      { lemma: 'ἀγάπη', strongs: 'G26', gloss: 'amor abnegado' },
      { lemma: 'χάρις', strongs: 'G5485', gloss: 'graça, favor' },
      { lemma: 'ἔλεος', strongs: 'G1656', gloss: 'misericórdia' },
      { lemma: 'μακροθυμία', strongs: 'G3115', gloss: 'longanimidade' },
    ],
  },
  {
    id: 'pecado',
    title: 'Pecado & Transgressão',
    greekHint: 'falta, queda e iniquidade',
    difficulty: 2,
    nuance:
      '**ἁμαρτία** = errar o alvo; **παράπτωμα** = deslize/queda ao lado do caminho; **ἀνομία** = iniquidade, vida sem lei (1Jo 3:4); **ἀδικία** = injustiça/iniquidade moral em sentido lato (1Jo 5:17).',
    conflictsWith: ['salvacao'],
    items: [
      { lemma: 'ἁμαρτία', strongs: 'G266', gloss: 'pecado, errar o alvo' },
      { lemma: 'παράπτωμα', strongs: 'G3900', gloss: 'transgressão, queda' },
      { lemma: 'ἀνομία', strongs: 'G458', gloss: 'iniquidade, sem-lei' },
      { lemma: 'ἀδικία', strongs: 'G93', gloss: 'injustiça, iniquidade' },
    ],
  },
  {
    id: 'palavra',
    title: 'Palavra & Revelação',
    greekHint: 'como Deus se comunica',
    difficulty: 1,
    nuance:
      '**λόγος** = palavra/mensagem (e o Logos pessoal); **ῥῆμα** = declaração proferida ou assunto concreto; **γραφή** = a Escritura escrita; **ἀποκάλυψις** = desvendar do que estava oculto.',
    conflictsWith: [],
    items: [
      { lemma: 'λόγος', strongs: 'G3056', gloss: 'palavra, mensagem' },
      { lemma: 'ῥῆμα', strongs: 'G4487', gloss: 'palavra proferida' },
      { lemma: 'γραφή', strongs: 'G1124', gloss: 'Escritura' },
      { lemma: 'ἀποκάλυψις', strongs: 'G602', gloss: 'revelação' },
    ],
  },
  {
    id: 'verdade',
    title: 'Verdade & Testemunho',
    greekHint: 'ἀλήθεια · μαρτυρ-',
    difficulty: 1,
    nuance:
      '**ἀλήθεια** = verdade/realidade não oculta; **μαρτυρία** = o depoimento (substantivo); **μαρτυρέω** = dar testemunho (verbo); **πιστός** = fiel, digno de crédito (adjetivo).',
    conflictsWith: ['fe-vida'],
    items: [
      { lemma: 'ἀλήθεια', strongs: 'G225', gloss: 'verdade' },
      { lemma: 'μαρτυρία', strongs: 'G3141', gloss: 'testemunho' },
      { lemma: 'μαρτυρέω', strongs: 'G3140', gloss: 'testificar' },
      { lemma: 'πιστός', strongs: 'G4103', gloss: 'fiel, digno de fé' },
    ],
  },
  {
    id: 'salvacao',
    title: 'Salvação & Reconciliação',
    greekHint: 'a obra conquistada',
    difficulty: 2,
    nuance:
      '**σωτηρία** = livramento/salvação; **ἀπολύτρωσις** = resgate mediante preço (λύτρον); **δικαιοσύνη** = justiça/justificação; **καταλλαγή** = reconciliação de inimigos (Rm 5:10–11).',
    conflictsWith: ['pecado'],
    items: [
      { lemma: 'σωτηρία', strongs: 'G4991', gloss: 'salvação' },
      { lemma: 'ἀπολύτρωσις', strongs: 'G629', gloss: 'redenção, resgate' },
      { lemma: 'δικαιοσύνη', strongs: 'G1343', gloss: 'justiça, retidão' },
      { lemma: 'καταλλαγή', strongs: 'G2643', gloss: 'reconciliação' },
    ],
  },
  {
    id: 'corporal',
    title: 'Corpo, Sangue & Mortalidade',
    greekHint: 'existência terrena',
    difficulty: 2,
    nuance:
      '**σῶμα** = corpo como organismo inteiro; **σάρξ** = carne (matéria corporal ou natureza caída, conforme o contexto); **αἷμα** = sangue/vida derramada; **θάνατος** = morte física ou espiritual.',
    conflictsWith: ['interior', 'comunhao'],
    items: [
      { lemma: 'σῶμα', strongs: 'G4983', gloss: 'corpo' },
      { lemma: 'σάρξ', strongs: 'G4561', gloss: 'carne' },
      { lemma: 'αἷμα', strongs: 'G129', gloss: 'sangue' },
      { lemma: 'θάνατος', strongs: 'G2288', gloss: 'morte' },
    ],
  },
  {
    id: 'comunhao',
    title: 'Igreja & Comunhão',
    greekHint: 'o povo convocado',
    difficulty: 1,
    nuance:
      '**ἐκκλησία** = assembleia dos chamados para fora (ἐκ + καλέω); **κοινωνία** = participação/partilha comum; **ἅγιος** = santo, separado para Deus; **διάκονος** = servo/ministro que serve à mesa.',
    conflictsWith: ['corporal', 'fe-vida'],
    items: [
      { lemma: 'ἐκκλησία', strongs: 'G1577', gloss: 'igreja, assembleia' },
      { lemma: 'κοινωνία', strongs: 'G2842', gloss: 'comunhão, partilha' },
      { lemma: 'ἅγιος', strongs: 'G40', gloss: 'santo, separado' },
      { lemma: 'διάκονος', strongs: 'G1249', gloss: 'servo, ministro' },
    ],
  },
  {
    id: 'fe-vida',
    title: 'Fé, Esperança & Firmeza',
    greekHint: 'virtudes da caminhada',
    difficulty: 1,
    nuance:
      '**πίστις** = fé/confiança; **ἐλπίς** = esperança expectante (não mero desejo); **ὑπομονή** = perseverança que permanece (ὑπό + μένω) sob provação; **ἁγιασμός** = processo de santificação.',
    conflictsWith: ['verdade', 'comunhao'],
    items: [
      { lemma: 'πίστις', strongs: 'G4102', gloss: 'fé, confiança' },
      { lemma: 'ἐλπίς', strongs: 'G1680', gloss: 'esperança' },
      { lemma: 'ὑπομονή', strongs: 'G5281', gloss: 'perseverança' },
      { lemma: 'ἁγιασμός', strongs: 'G38', gloss: 'santificação' },
    ],
  },
  {
    id: 'reino',
    title: 'Reino, Glória & Cosmos',
    greekHint: 'escala cósmica',
    difficulty: 2,
    nuance:
      '**βασιλεία** = reinado/realeza mais do que território; **δόξα** = peso de honra/esplendor (kābôd); **κόσμος** = ordem/universo ou humanidade; **οὐρανός** = céu, esfera do domínio de Deus.',
    conflictsWith: ['poder', 'misericordia'],
    items: [
      { lemma: 'βασιλεία', strongs: 'G932', gloss: 'reino, reinado' },
      { lemma: 'δόξα', strongs: 'G1391', gloss: 'glória, honra' },
      { lemma: 'κόσμος', strongs: 'G2889', gloss: 'mundo, universo' },
      { lemma: 'οὐρανός', strongs: 'G3772', gloss: 'céu' },
    ],
  },
  {
    id: 'interior',
    title: 'Mente, Alma & Consciência',
    greekHint: 'o homem interior',
    difficulty: 3,
    nuance:
      '**ψυχή** = vida/alma como eu pessoal; **νοῦς** = mente/faculdade de compreender; **καρδία** = centro da vontade, afeto e pensamento; **συνείδησις** = consciência moral (σύν + οἶδα, «saber consigo»).',
    conflictsWith: ['corporal'],
    items: [
      { lemma: 'ψυχή', strongs: 'G5590', gloss: 'alma, vida' },
      { lemma: 'νοῦς', strongs: 'G3563', gloss: 'mente, entendimento' },
      { lemma: 'καρδία', strongs: 'G2588', gloss: 'coração, interior' },
      { lemma: 'συνείδησις', strongs: 'G4893', gloss: 'consciência' },
    ],
  },
];

export interface RadarSenseOption {
  id: string;
  label: string;
  nuance: string;
}

export interface SemanticRadarRound {
  id: string;
  ref: string;
  lemma: string;
  strongs: string;
  /** Forma exata como ocorre no SBLGNT neste versículo. */
  targetForm: string;
  /** Morfologia curta da forma-alvo (ex.: «Acus. Sg. Fem.»). */
  parsing: string;
  /** Qual ocorrência exata de targetForm destacar (por defeito 1). */
  occurrence?: 1 | 2;
  greekText: string;
  options: [RadarSenseOption, RadarSenseOption, RadarSenseOption];
  correctId: string;
  /** Pista contextual opcional (custa 10 pts quando usada). */
  clue: string;
  explanation: string;
}

/**
 * c4 — Radar Semântico: polissemia resolvida pelo contexto real do SBLGNT.
 * Todas as citações conferidas palavra a palavra em dist-corpus/epignosis_corpus.db.
 */
export const SEMANTIC_RADAR_ROUNDS: SemanticRadarRound[] = [
  // ── σάρξ (G4561) ──
  {
    id: 'rad-sarx-jhn1',
    ref: 'João 1:14',
    lemma: 'σάρξ',
    strongs: 'G4561',
    targetForm: 'σὰρξ',
    parsing: 'Nom. Sg. Fem.',
    greekText: 'Καὶ ὁ λόγος σὰρξ ἐγένετο καὶ ἐσκήνωσεν ἐν ἡμῖν, καὶ ἐθεασάμεθα τὴν δόξαν αὐτοῦ, δόξαν ὡς μονογενοῦς παρὰ πατρός, πλήρης χάριτος καὶ ἀληθείας·',
    options: [
      { id: 'humana', label: 'Natureza humana real', nuance: 'humanidade assumida na encarnação' },
      { id: 'rebelde', label: 'Disposição rebelde a Deus', nuance: 'modo de vida dominado pelo pecado' },
      { id: 'lidiança', label: 'Parentesco étnico', nuance: 'linhagem sanguínea judaica' },
    ],
    correctId: 'humana',
    clue: 'O sujeito é «ὁ λόγος» preexistente (v. 1) que se fez tenda (ἐσκήνωσεν) entre nós — não há qualquer avaliação moral negativa.',
    explanation:
      'Na encarnação, **σάρξ** (predicado anartro de ἐγένετο) afirma que o Logos assumiu humanidade verdadeira e concreta contra protodocetismo — sem conotação de pecado.',
  },
  {
    id: 'rad-sarx-rom8',
    ref: 'Romanos 8:5',
    lemma: 'σάρξ',
    strongs: 'G4561',
    targetForm: 'σάρκα',
    parsing: 'Acus. Sg. Fem. (κατά)',
    greekText: 'οἱ γὰρ κατὰ σάρκα ὄντες τὰ τῆς σαρκὸς φρονοῦσιν, οἱ δὲ κατὰ πνεῦμα τὰ τοῦ πνεύματος.',
    options: [
      { id: 'rebelde', label: 'Disposição humana autônoma', nuance: 'existência em rebeldia contra Deus' },
      { id: 'humana', label: 'Simples posse de corpo', nuance: 'ter um corpo físico, em si mau' },
      { id: 'mortal', label: 'Ferida corporal', nuance: 'fragilidade clínica dos apóstolos' },
    ],
    correctId: 'rebelde',
    clue: 'Observe a antítese ética «κατὰ σάρκα» vs «κατὰ πνεῦμα» e o verbo φρονοῦσιν (orientação da mente/vontade).',
    explanation:
      'Paulo não condena o corpo físico (senão os cristãos não poderiam viver nele, Rm 8:9): **σάρξ** ética é a ordem de vida autônoma e hostil a Deus, oposta ao governo do Espírito.',
  },
  {
    id: 'rad-sarx-2co4',
    ref: '2 Coríntios 4:11',
    lemma: 'σάρξ',
    strongs: 'G4561',
    targetForm: 'σαρκὶ',
    parsing: 'Dat. Sg. Fem.',
    greekText: 'ἀεὶ γὰρ ἡμεῖς οἱ ζῶντες εἰς θάνατον παραδιδόμεθα διὰ Ἰησοῦν, ἵνα καὶ ἡ ζωὴ τοῦ Ἰησοῦ φανερωθῇ ἐν τῇ θνητῇ σαρκὶ ἡμῶν.',
    options: [
      { id: 'mortal', label: 'Corpo físico sujeito à morte', nuance: 'fragilidade corporal do apóstolo' },
      { id: 'rebelde', label: 'Natureza pecaminosa', nuance: 'impulso carnal que deve morrer' },
      { id: 'culto', label: 'Sacrifício de animais', nuance: 'culto veterotestamentário' },
    ],
    correctId: 'mortal',
    clue: 'O adjetivo que modifica σαρκί é θνητῇ («mortal») e o objetivo é manifestar a ζωή de Jesus.',
    explanation:
      'Qualificada por **θνητῇ** («mortal»), **σάρξ** designa aqui o corpo físico frágil do missionário, no qual a vida ressurreta de Jesus se torna visível em meio à perseguição.',
  },
  // ── κόσμος (G2889) ──
  {
    id: 'rad-kosmos-jhn3',
    ref: 'João 3:16',
    lemma: 'κόσμος',
    strongs: 'G2889',
    targetForm: 'κόσμον',
    parsing: 'Acus. Sg. Masc.',
    greekText: 'Οὕτως γὰρ ἠγάπησεν ὁ θεὸς τὸν κόσμον ὥστε τὸν υἱὸν τὸν μονογενῆ ἔδωκεν, ἵνα πᾶς ὁ πιστεύων εἰς αὐτὸν μὴ ἀπόληται ἀλλὰ ἔχῃ ζωὴν αἰώνιον.',
    options: [
      { id: 'humanidade', label: 'Humanidade perdida', nuance: 'pessoas objeto do amor redentor' },
      { id: 'universo', label: 'Planetas e estrelas', nuance: 'o cosmos físico sem foco moral' },
      { id: 'sistema', label: 'Sistema idólatra proibido', nuance: 'ordem hostil que não se deve amar' },
    ],
    correctId: 'humanidade',
    clue: 'Deus amou com dádiva do Filho para que «πᾶς ὁ πιστεύων» não pereça — refere-se a quem crê.',
    explanation:
      'Aqui **κόσμος** é a humanidade caída em si mesma hostil, mas amada por Deus; o mesmo João proíbe amar o κόσμος em 1Jo 2:15 noutro sentido — a polissemia exige contexto!',
  },
  {
    id: 'rad-kosmos-1jn2',
    ref: '1 João 2:15',
    lemma: 'κόσμος',
    strongs: 'G2889',
    targetForm: 'κόσμον',
    parsing: 'Acus. Sg. Masc.',
    greekText: 'Μὴ ἀγαπᾶτε τὸν κόσμον μηδὲ τὰ ἐν τῷ κόσμῳ. ἐάν τις ἀγαπᾷ τὸν κόσμον, οὐκ ἔστιν ἡ ἀγάπη τοῦ πατρὸς ἐν αὐτῷ·',
    options: [
      { id: 'sistema', label: 'Sistema de valores hostil', nuance: 'ordem mundana em oposição ao Pai' },
      { id: 'humanidade', label: 'Pessoas por quem Cristo morreu', nuance: 'próximo necessitado' },
      { id: 'natureza', label: 'Beleza da criação', nuance: 'florestas, mares e montanhas' },
    ],
    correctId: 'sistema',
    clue: 'Amar este κόσμος exclui «ἡ ἀγάπη τοῦ πατρός» (v. 16: desejo da carne, dos olhos e soberba da vida).',
    explanation:
      'Não é proibição de amar pessoas nem a criação: **κόσμος** é a esfera ética organizada em autonomia contra o Pai, resumida no v. 16 em concupiscência e arrogância.',
  },
  {
    id: 'rad-kosmos-jhn1',
    ref: 'João 1:10',
    lemma: 'κόσμος',
    strongs: 'G2889',
    targetForm: 'κόσμος',
    parsing: 'Nom. Sg. Masc. (2.ª ocorrência: «ὁ κόσμος δι’ αὐτοῦ ἐγένετο»)',
    occurrence: 2,
    greekText: 'Ἐν τῷ κόσμῳ ἦν, καὶ ὁ κόσμος δι’ αὐτοῦ ἐγένετο, καὶ ὁ κόσμος αὐτὸν οὐκ ἔγνω.',
    options: [
      { id: 'universo', label: 'Universo criado', nuance: 'tudo o que veio à existência pelo Logos' },
      { id: 'imperio', label: 'Império Romano', nuance: 'estrutura política do século I' },
      { id: 'templo', label: 'Templo de Jerusalém', nuance: 'recinto sagrado judaico' },
    ],
    correctId: 'universo',
    clue: 'A oração alvo diz «δι’ αὐτοῦ ἐγένετο» («veio a existir por meio dele»), retomando Jo 1:3 (πάντα δι’ αὐτοῦ ἐγένετο).',
    explanation:
      'Na 2.ª ocorrência («ὁ κόσμος δι’ αὐτοῦ ἐγένετο»), **κόσμος** é a totalidade criada que deve a existência ao Logos; na 3.ª («οὐκ ἔγνω») desliza para a humanidade que o rejeita.',
  },
  // ── πνεῦμα (G4151) ──
  {
    id: 'rad-pneuma-jhn3',
    ref: 'João 3:8',
    lemma: 'πνεῦμα',
    strongs: 'G4151',
    targetForm: 'πνεῦμα',
    parsing: 'Nom. Sg. Neut. (1.ª ocorrência: sujeito de πνεῖ)',
    greekText: 'τὸ πνεῦμα ὅπου θέλει πνεῖ, καὶ τὴν φωνὴν αὐτοῦ ἀκούεις, ἀλλ’ οὐκ οἶδας πόθεν ἔρχεται καὶ ποῦ ὑπάγει· οὕτως ἐστὶν πᾶς ὁ γεγεννημένος ἐκ τοῦ πνεύματος.',
    options: [
      { id: 'vento', label: 'Vento (fenómeno natural)', nuance: 'sopro audível de origem invisível' },
      { id: 'anjo', label: 'Anjo mensageiro', nuance: 'ser celeste enviado' },
      { id: 'mente', label: 'Raciocínio humano', nuance: 'capacidade intelectual' },
    ],
    correctId: 'vento',
    clue: 'O verbo é πνεῖ («sopra») e fala-se em ouvir a φωνή («som/voz») sem saber de onde vem nem para onde vai.',
    explanation:
      'Jogo de palavras deliberado: na 1.ª ocorrência **πνεῦμα** é o **vento** (com πνεῖ, «sopra»), analogia sensível para a ação soberana e invisível do Espírito na nova geração.',
  },
  {
    id: 'rad-pneuma-jhn4',
    ref: 'João 4:24',
    lemma: 'πνεῦμα',
    strongs: 'G4151',
    targetForm: 'πνεῦμα',
    parsing: 'Nom. Sg. Neut. anartro (predicado)',
    greekText: 'πνεῦμα ὁ θεός, καὶ τοὺς προσκυνοῦντας αὐτὸν ἐν πνεύματι καὶ ἀληθείᾳ δεῖ προσκυνεῖν.',
    options: [
      { id: 'essencia', label: 'Natureza espiritual de Deus', nuance: 'o que Deus é na sua essência' },
      { id: 'vento', label: 'Vento do deserto', nuance: 'fenómeno meteorológico' },
      { id: 'humano', label: 'Alma da mulher samaritana', nuance: 'interioridade humana apenas' },
    ],
    correctId: 'essencia',
    clue: 'Predicado anartro antes do verbo («πνεῦμα ὁ θεός», sem ἐστίν): descreve a qualidade/essência do sujeito ὁ θεός.',
    explanation:
      'Pela posição enfática anartro-preverbal (cf. 1Jo 1:5 «ὁ θεὸς φῶς ἐστιν»), **πνεῦμα** descreve a essência invisível e não localizada de Deus — contra limitar o culto a Garizim ou Jerusalém.',
  },
  {
    id: 'rad-pneuma-rom8',
    ref: 'Romanos 8:16',
    lemma: 'πνεῦμα',
    strongs: 'G4151',
    targetForm: 'πνεύματι',
    parsing: 'Dat. Sg. Neut. (em «τῷ πνεύματι ἡμῶν»)',
    greekText: 'αὐτὸ τὸ πνεῦμα συμμαρτυρεῖ τῷ πνεύματι ἡμῶν ὅτι ἐσμὲν τέκνα θεοῦ.',
    options: [
      { id: 'humano', label: 'Espírito humano interior', nuance: 'o nosso próprio espírito' },
      { id: 'santo', label: 'Espírito Santo', nuance: 'terceira pessoa da Trindade' },
      { id: 'vento', label: 'Sopro de vida animal', nuance: 'respiração biológica' },
    ],
    correctId: 'humano',
    clue: 'O pronome possessivo «ἡμῶν» («nosso») e o prefixo συμ- («testificar juntamente com») distinguem duas testemunhas.',
    explanation:
      '«αὐτὸ τὸ πνεῦμα» é o Espírito Santo; «τῷ **πνεύματι ἡμῶν**» é o espírito humano do crente, com quem (συμμαρτυρεῖ + dativo) o Espírito atesta a filiação.',
  },
  // ── ψυχή (G5590) ──
  {
    id: 'rad-psyche-mat10',
    ref: 'Mateus 10:28',
    lemma: 'ψυχή',
    strongs: 'G5590',
    targetForm: 'ψυχὴν',
    parsing: 'Acus. Sg. Fem.',
    greekText: 'καὶ μὴ φοβεῖσθε ἀπὸ τῶν ἀποκτεννόντων τὸ σῶμα τὴν δὲ ψυχὴν μὴ δυναμένων ἀποκτεῖναι· φοβεῖσθε δὲ μᾶλλον τὸν δυνάμενον καὶ ψυχὴν καὶ σῶμα ἀπολέσαι ἐν γεέννῃ.',
    options: [
      { id: 'interior', label: 'O eu pessoal imortal', nuance: 'dimensão que transcende a morte do corpo' },
      { id: 'fisica', label: 'Apenas a vida biológica', nuance: 'fôlego que cessa ao matar o corpo' },
      { id: 'emocao', label: 'Emoção passageira', nuance: 'estado de humor temporário' },
    ],
    correctId: 'interior',
    clue: 'Perseguidores humanos podem matar o σῶμα, mas NÃO podem matar a ψυχή; só Deus pode destruir ambas no juízo final.',
    explanation:
      'Aqui **ψυχή** não se esgota na vida biológica: distingue-se do σῶμα mortal e presta contas a Deus no juízo (γεέννῃ).',
  },
  {
    id: 'rad-psyche-jhn10',
    ref: 'João 10:11',
    lemma: 'ψυχή',
    strongs: 'G5590',
    targetForm: 'ψυχὴν',
    parsing: 'Acus. Sg. Fem. (em «τὴν ψυχὴν αὐτοῦ τίθησιν»)',
    greekText: 'Ἐγώ εἰμι ὁ ποιμὴν ὁ καλός· ὁ ποιμὴν ὁ καλὸς τὴν ψυχὴν αὐτοῦ τίθησιν ὑπὲρ τῶν προβάτων·',
    options: [
      { id: 'fisica', label: 'A própria vida terrena', nuance: 'entregar-se à morte («dar a vida»)' },
      { id: 'eterna', label: 'Uma alma desencarnada', nuance: 'separar a alma do eu na cruz' },
      { id: 'ensino', label: 'Doutrina pastoral', nuance: 'conjunto de ensinamentos' },
    ],
    correctId: 'fisica',
    clue: 'Expressão idiomática «τίθημι τὴν ψυχήν» aplicada ao pastor que morre pelas ovelhas (cf. v. 15, 17–18: entregar e retomar).',
    explanation:
      'Na locução «τίθημι / δίδωμι τὴν ψυχήν» (Mc 10:45), **ψυχή** significa a vida pessoal entregue na morte sacrificial — o Bom Pastor dá a sua vida.',
  },
  // ── πίστις (G4102) ──
  {
    id: 'rad-pistis-rom3',
    ref: 'Romanos 3:3',
    lemma: 'πίστις',
    strongs: 'G4102',
    targetForm: 'πίστιν',
    parsing: 'Acus. Sg. Fem. (em «τὴν πίστιν τοῦ θεοῦ»)',
    greekText: 'τί γάρ; εἰ ἠπίστησάν τινες, μὴ ἡ ἀπιστία αὐτῶν τὴν πίστιν τοῦ θεοῦ καταργήσει;',
    options: [
      { id: 'fidelidade', label: 'Fidelidade/veracidade de Deus', nuance: 'Deus permanece fiel às promessas' },
      { id: 'crer', label: 'Fé humana em Deus', nuance: 'ato psicológico de confiar' },
      { id: 'doutrina', label: 'Credo cristão', nuance: 'símbolo de fé dos apóstolos' },
    ],
    correctId: 'fidelidade',
    clue: 'O contraste é «ἀπιστία αὐτῶν» (infidelidade deles) vs «πίστιν τοῦ θεοῦ» (genitivo subjetivo), confirmado em 3:4 («todo homem mentiroso, Deus verdadeiro»).',
    explanation:
      'Com genitivo subjetivo «τοῦ θεοῦ», **πίστις** denota aqui a **fidelidade** de Deus ao pacto, que a infidelidade (ἀπιστία) humana jamais anula.',
  },
  {
    id: 'rad-pistis-jud1',
    ref: 'Judas 1:3',
    lemma: 'πίστις',
    strongs: 'G4102',
    targetForm: 'πίστει',
    parsing: 'Dat. Sg. Fem. (com artigo)',
    greekText: 'Ἀγαπητοί, πᾶσαν σπουδὴν ποιούμενος γράφειν ὑμῖν περὶ τῆς κοινῆς ἡμῶν σωτηρίας ἀνάγκην ἔσχον γράψαι ὑμῖν παρακαλῶν ἐπαγωνίζεσθαι τῇ ἅπαξ παραδοθείσῃ τοῖς ἁγίοις πίστει.',
    options: [
      { id: 'doutrina', label: 'O corpo da verdade cristã', nuance: '«a fé» depositada nos apóstolos' },
      { id: 'emocao', label: 'Sentimento de otimismo', nuance: 'confiança subjetiva passageira' },
      { id: 'milagre', label: 'Dom de curar', nuance: 'carisma de sinais' },
    ],
    correctId: 'doutrina',
    clue: 'Participio aoristo passivo «ἅπαξ παραδοθείσῃ» («uma vez por todas entregue») com artigo e verbo ἐπαγωνίζεσθαι («batalhar por»).',
    explanation:
      'Uso objetivo/doutrinal: «a **fé**» é o depósito do evangelho entregue de uma vez por todas aos santos, pelo qual se luta contra falsos mestres.',
  },
  {
    id: 'rad-pistis-heb11',
    ref: 'Hebreus 11:1',
    lemma: 'πίστις',
    strongs: 'G4102',
    targetForm: 'πίστις',
    parsing: 'Nom. Sg. Fem. anartro',
    greekText: 'Ἔστιν δὲ πίστις ἐλπιζομένων ὑπόστασις, πραγμάτων ἔλεγχος οὐ βλεπομένων·',
    options: [
      { id: 'confianca', label: 'Confiança pessoal nas promessas', nuance: 'certeza presente do que se espera' },
      { id: 'catecismo', label: 'Lista de dogmas', nuance: 'formulário doutrinal escrito' },
      { id: 'obras', label: 'Mérito por obras', nuance: 'pagamento que obriga Deus' },
    ],
    correctId: 'confianca',
    clue: 'Definida pelos genitivos «ἐλπιζομένων ὑπόστασις» (substância das coisas esperadas) e «οὐ βλεπομένων ἔλεγχος».',
    explanation:
      'Sentido pessoal e escatológico clássico: **πίστις** é a confiança que já saboreia a realidade (ὑπόστασις) das promessas futuras e invisíveis.',
  },
  // ── λόγος (G3056) ──
  {
    id: 'rad-logos-jhn1',
    ref: 'João 1:1',
    lemma: 'λόγος',
    strongs: 'G3056',
    targetForm: 'λόγος',
    parsing: 'Nom. Sg. Masc. (1.ª ocorrência)',
    greekText: 'Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος.',
    options: [
      { id: 'pessoa', label: 'O Filho divino preexistente', nuance: 'pessoa distinta em comunhão com o Pai' },
      { id: 'discurso', label: 'Um sermão proferido', nuance: 'alocução oral de João Batista' },
      { id: 'conta', label: 'Prestação de contas', nuance: 'acerto jurídico no juízo' },
    ],
    correctId: 'pessoa',
    clue: 'Existe «ἐν ἀρχῇ» antes da criação e mantém relação interpessoal «πρὸς τὸν θεόν» («face a face com Deus»).',
    explanation:
      'Uso cristológico absoluto: **ὁ λόγος** não é mera palavra impessoal, mas o Filho eterno, distinto de «ὁ θεός» (com artigo) e plenamente divino (θεὸς ἦν ὁ λόγος).',
  },
  {
    id: 'rad-logos-mat12',
    ref: 'Mateus 12:36',
    lemma: 'λόγος',
    strongs: 'G3056',
    targetForm: 'λόγον',
    parsing: 'Acus. Sg. Masc. (em «ἀποδώσουσιν … λόγον»)',
    greekText: 'λέγω δὲ ὑμῖν ὅτι πᾶν ῥῆμα ἀργὸν ὃ λαλήσουσιν οἱ ἄνθρωποι, ἀποδώσουσιν περὶ αὐτοῦ λόγον ἐν ἡμέρᾳ κρίσεως·',
    options: [
      { id: 'conta', label: 'Prestação de contas', nuance: 'justificação jurídica perante o juiz' },
      { id: 'palavra', label: 'Uma palavra vã', nuance: 'a fala vazia em si mesma' },
      { id: 'cristo', label: 'O Logos encarnado', nuance: 'pessoa de Cristo' },
    ],
    correctId: 'conta',
    clue: 'A palavra falada já foi designada por «ῥῆμα ἀργόν»; o que se «dá» (ἀποδίδωμι + λόγον) no dia do juízo é outra coisa.',
    explanation:
      'Armadilha clássica! No mesmo versículo, **ῥῆμα** é a palavra ociosa proferida, enquanto «ἀποδίδωμι **λόγον**» é expressão contabilística/jurídica: **prestar contas** (cf. Hb 4:13; 13:17).',
  },
  {
    id: 'rad-logos-mrk4',
    ref: 'Marcos 4:14',
    lemma: 'λόγος',
    strongs: 'G3056',
    targetForm: 'λόγον',
    parsing: 'Acus. Sg. Masc. (com artigo)',
    greekText: 'ὁ σπείρων τὸν λόγον σπείρει.',
    options: [
      { id: 'mensagem', label: 'A mensagem do evangelho', nuance: 'proclamação da palavra de Deus' },
      { id: 'letra', label: 'Uma letra do alfabeto', nuance: 'grafema isolado' },
      { id: 'divida', label: 'Dívida financeira', nuance: 'saldo devedor' },
    ],
    correctId: 'mensagem',
    clue: 'Na parábola do semeador, «τὸν λόγον» com artigo é a semente semeada nos corações (Mt 13:19 explicita «τὸν λόγον τῆς βασιλείας»).',
    explanation:
      'Sentido ministerial frequente nos Sinóticos e Atos: «ὁ **λόγος**» (τῆς βασιλείας / τοῦ θεοῦ / τοῦ κυρίου) = a mensagem apostólica do evangelho.',
  },
  // ── παράκλητος (G3875) ──
  {
    id: 'rad-parakletos-jhn16',
    ref: 'João 16:7',
    lemma: 'παράκλητος',
    strongs: 'G3875',
    targetForm: 'παράκλητος',
    parsing: 'Nom. Sg. Masc.',
    greekText: 'ἀλλ’ ἐγὼ τὴν ἀλήθειαν λέγω ὑμῖν, συμφέρει ὑμῖν ἵνα ἐγὼ ἀπέλθω. ἐὰν γὰρ μὴ ἀπέλθω, ὁ παράκλητος οὐ μὴ ἔλθῃ πρὸς ὑμᾶς· ἐὰν δὲ πορευθῶ, πέμψω αὐτὸν πρὸς ὑμᾶς.',
    options: [
      { id: 'auxiliador', label: 'Auxiliador / Consolador', nuance: 'o Espírito enviado junto aos discípulos' },
      { id: 'advogado', label: 'Advogado no tribunal do Pai', nuance: 'defensor celestial perante Deus' },
      { id: 'profeta', label: 'Profeta do Antigo Testamento', nuance: 'vidente de Israel' },
    ],
    correctId: 'auxiliador',
    clue: 'Jesus vai para o Pai e envia outro Paráclito «πρὸς ὑμᾶς» (para junto dos discípulos), o Espírito da verdade (Jo 14:16–17, 26).',
    explanation:
      'Nos Discursos de Despedida, **παράκλητος** atua **a favor dos discípulos no mundo** como Auxiliador, Mestre e Consolador (literalmente «chamado para junto de»).',
  },
  {
    id: 'rad-parakletos-1jn2',
    ref: '1 João 2:1',
    lemma: 'παράκλητος',
    strongs: 'G3875',
    targetForm: 'παράκλητον',
    parsing: 'Acus. Sg. Masc.',
    greekText: 'Τεκνία μου, ταῦτα γράφω ὑμῖν ἵνα μὴ ἁμάρτητε. καὶ ἐάν τις ἁμάρτῃ, παράκλητον ἔχομεν πρὸς τὸν πατέρα Ἰησοῦν Χριστὸν δίκαιον,',
    options: [
      { id: 'advogado', label: 'Advogado defensor', nuance: 'intercessor forense junto ao Pai' },
      { id: 'consolador', label: 'Consolador terreno', nuance: 'amigo que enxuga lágrimas' },
      { id: 'juiz', label: 'Acusador público', nuance: 'promotor da condenação' },
    ],
    correctId: 'advogado',
    clue: 'O cenário é o pecado (ἁμάρτῃ) e a posição é «πρὸς τὸν πατέρα», seguido de ἱλασμός (propiciação, v. 2).',
    explanation:
      'Único uso fora de João 14–16: em contexto forense de pecado e propiciação, **παράκλητος** tem matiz de **Advogado** que intercede junto ao Pai com base no sacrifício.',
  },
  // ── σῴζω (G4982) & κρίνω (G2919) ──
  {
    id: 'rad-sozo-mat1',
    ref: 'Mateus 1:21',
    lemma: 'σῴζω',
    strongs: 'G4982',
    targetForm: 'σώσει',
    parsing: 'Fut. At. Ind. 3ª Sg.',
    greekText: 'τέξεται δὲ υἱὸν καὶ καλέσεις τὸ ὄνομα αὐτοῦ Ἰησοῦν, αὐτὸς γὰρ σώσει τὸν λαὸν αὐτοῦ ἀπὸ τῶν ἁμαρτιῶν αὐτῶν.',
    options: [
      { id: 'espiritual', label: 'Salvação do pecado', nuance: 'resgate espiritual e escatológico' },
      { id: 'cura', label: 'Cura de doença física', nuance: 'restauro imediato de saúde' },
      { id: 'militar', label: 'Libertação de Roma', nuance: 'vitória política nacional' },
    ],
    correctId: 'espiritual',
    clue: 'O complemento de separação é explícito: «ἀπὸ τῶν ἁμαρτιῶν αὐτῶν», explicando o nome Ἰησοῦς (Yeshua, «YHWH salva»).',
    explanation:
      'Contra expectativas políticas, o próprio anjo define o «salvar» messiânico: **σῴζω** aqui é libertação **do pecado**, não de enfermidade nem de ocupação militar.',
  },
  {
    id: 'rad-sozo-mat9',
    ref: 'Mateus 9:22',
    lemma: 'σῴζω',
    strongs: 'G4982',
    targetForm: 'σέσωκέν',
    parsing: 'Perf. At. Ind. 3ª Sg. (em «σέσωκέν σε»)',
    greekText: 'ὁ δὲ Ἰησοῦς στραφεὶς καὶ ἰδὼν αὐτὴν εἶπεν· Θάρσει, θύγατερ· ἡ πίστις σου σέσωκέν σε. καὶ ἐσώθη ἡ γυνὴ ἀπὸ τῆς ὥρας ἐκείνης.',
    options: [
      { id: 'cura', label: 'Cura física imediata', nuance: 'restauro do fluxo hemorrágico' },
      { id: 'eleicao', label: 'Eleição eterna', nuance: 'decreto pretérito antes da criação' },
      { id: 'batismo', label: 'Perdão sacramental', nuance: 'rito de purificação no templo' },
    ],
    correctId: 'cura',
    clue: 'Contexto narrativo: mulher com hemorragia há 12 anos; «ἐσώθη ἡ γυνὴ ἀπὸ τῆς ὥρας ἐκείνης» («ficou sã desde aquela hora»).',
    explanation:
      'Nos relatos de milagre, **σῴζω** / σέσωκα adquire sentido médico de **curar/restaurar à saúde** (cf. Mc 5:23, 34), antecipando fisicamente a salvação integral.',
  },
  {
    id: 'rad-krino-jhn7',
    ref: 'João 7:24',
    lemma: 'κρίνω',
    strongs: 'G2919',
    targetForm: 'κρίνετε',
    parsing: 'Pres. At. Imp. 2ª Pl. (2.ª ocorrência: «τὴν δικαίαν κρίσιν κρίνετε»)',
    occurrence: 2,
    greekText: 'μὴ κρίνετε κατ’ ὄψιν, ἀλλὰ τὴν δικαίαν κρίσιν κρίνετε.',
    options: [
      { id: 'discernir', label: 'Discernir com juízo justo', nuance: 'avaliar pela retidão, não pela aparência' },
      { id: 'condenar', label: 'Condenar ao inferno', nuance: 'sentença final sem misericórdia' },
      { id: 'ignorar', label: 'Abster-se de toda avaliação', nuance: 'nunca formar juízo moral' },
    ],
    correctId: 'discernir',
    clue: 'É um imperativo AFIRMATIVO na 2.ª parte («ἀλλὰ τὴν δικαίαν κρίσιν κρίνετε»), opondo-se a «κατ’ ὄψιν» (pela aparência).',
    explanation:
      'Jesus não proíbe todo juízo moral: exige **discernimento justo** (τὴν δικαίαν κρίσιν κρίνετε). A proibição de Mt 7:1 visa a condenação hipócrita, não a avaliação justa.',
  },
];
