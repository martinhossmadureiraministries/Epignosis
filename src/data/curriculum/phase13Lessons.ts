import type { CourseLesson, CourseModule } from '../courseData';

/**
 * Lições introduzidas na fase v1.3 ("Synápsis & Semântica Viva").
 * Focam as 4 lacunas que os jogos de Arena mais detetam:
 * 2.8 regência preposicional · 2.9 pronomes · 3.8 morfologia do particípio · 3.9 modos não-indicativos.
 */

export const N2_REGENCIA_PREPOSICOES: CourseLesson = {
  id: 'n2-m3-l1',
  moduleId: 'n2-m3',
  levelId: 'n2',
  code: '2.8',
  title: 'Regência das Preposições: διά, ἐν, εἰς, ἐκ e πρός',
  durationMin: 14,
  summary:
    'Uma mesma preposição muda de sentido conforme o caso que governa. Domine διά + gen./acus., εἰς vs. ἐν na Koiné e a teologia de πρός, ἐκ e ὑπέρ em passagens reais do NT.',
  keyPoints: [
    {
      title: 'O caso decide o sentido: διά com genitivo ≠ διά com acusativo',
      greekExample: 'διὰ πίστεως · διὰ τὸν ἄνθρωπον',
      detail:
        'Com GENITIVO, διά marca meio/instrumento ou mediação: «por meio da fé» (διὰ πίστεως), «tudo por meio dele» (δι’ αὐτοῦ, 1Co 8:6). Com ACUSATIVO, marca causa ou razão: «por causa do ser humano» (διὰ τὸν ἄνθρωπον), «por causa da palavra» (διὰ τὸν λόγον, Jo 15:3). Traduzir os dois por «por» sem olhar a desinência apaga a diferença entre meio e motivo.',
    },
    {
      title: 'εἰς (+ acus.) e ἐν (+ dat.): direção/resultado vs. esfera/localização',
      greekExample: 'εἰς σωτηρίαν · ἐν πίστει ζῶ',
      detail:
        'Historicamente εἰς indica movimento para dentro (+ acusativo) e ἐν repouso dentro (+ dativo). Na Koiné há sobreposição espacial, mas em linguagem teológica o contraste permanece produtivo: εἰς σωτηρίαν aponta o resultado/fim («para salvação»); ἐν Χριστῷ / ἐν πίστει descreve a esfera em que se vive. Nunca governe εἰς com dativo nem ἐν com acusativo.',
    },
    {
      title: 'ἐκ / ἀπό (+ gen.) e πρός (+ acus.): origem e relação face a face',
      greekExample: 'ὁ λόγος ἦν πρὸς τὸν θεόν · οὐκ ἐξ ὑμῶν',
      detail:
        'ἐκ (ἐξ antes de vogal) marca origem interior («de dentro de, procedente de»: ἐξ οὗ τὰ πάντα em 1Co 8:6); ἀπό marca afastamento externo. πρός com acusativo (98% dos usos no NT) indica direção ou comunhão interpessoal: em Jo 1:1, πρὸς τὸν θεόν expressa relação face a face do Logos com o Pai, não mera proximidade estática.',
    },
    {
      title: 'Genitivo = esfera de separação; Acusativo = extensão; Dativo = localização',
      greekExample: 'παραδόντος ἑαυτὸν ὑπὲρ ἐμοῦ',
      detail:
        'Regra de bolso para preposições de 2 ou 3 casos (παρά, ἐπί, μετά, ὑπό, ὑπέρ): com GENITIVO predomina a ideia de origem/agência/interesse (ὑπὲρ ἐμοῦ = «em meu favor»; ὑπὸ τοῦ κυρίου = «pelo Senhor», agente do passivo); com ACUSATIVO, extensão/fim; com DATIVO, posição/esfera.',
    },
  ],
  interactiveType: 'syntax_lab',
  syntaxCases: [
    {
      category: 'διά + genitivo (meio instrumental)',
      greek: 'τῇ γὰρ χάριτί ἐστε σεσῳσμένοι διὰ πίστεως· καὶ τοῦτο οὐκ ἐξ ὑμῶν, θεοῦ τὸ δῶρον·',
      ref: 'Ef 2:8',
      translation: 'Pois pela graça estais salvos, por meio da fé; e isto não vem de vós, é dom de Deus.',
      exegeticalNote:
        'πίστεως é genitivo singular feminino: διά exprime o meio pelo qual a salvação é recebida. ἐξ ὑμῶν (genitivo com ἐκ) nega origem humana.',
    },
    {
      category: 'διά + acusativo (causa) vs. εἰς + acusativo (resultado)',
      greek: 'Οὐ γὰρ ἐπαισχύνομαι τὸ εὐαγγέλιον, δύναμις γὰρ θεοῦ ἐστιν εἰς σωτηρίαν παντὶ τῷ πιστεύοντι',
      ref: 'Rm 1:16',
      translation: 'Pois não me envergonho do evangelho, porque é poder de Deus para salvação de todo aquele que crê.',
      exegeticalNote:
        'σωτηρίαν está no acusativo: εἰς marca o resultado visado pelo poder do evangelho, não um local físico.',
    },
    {
      category: 'πρός + acusativo (comunhão interpessoal)',
      greek: 'καὶ ὁ λόγος ἦν πρὸς τὸν θεόν',
      ref: 'Jo 1:1',
      translation: 'e o Verbo estava em comunhão com Deus (voltado para Deus)',
      exegeticalNote:
        'τὸν θεόν (acusativo) com πρός e verbo ἦν (imperfeito) descreve relação eterna e distinção pessoal entre o Logos e o Pai.',
    },
  ],
  readingVerseIds: ['EPH.2.8', 'ROM.1.16', 'JHN.1.1'],
  vocabStrongs: ['G1223', 'G1722', 'G1519', 'G1537', 'G4314'],
  release: '1.3',
  quiz: [
    {
      id: 'q-n2m3l1-1',
      question: 'Em Ef 2:8 (διὰ πίστεως) e Jo 15:3 (διὰ τὸν λόγον), como muda o sentido de διά?',
      options: [
        'Em ambos significa «contra»',
        'Com genitivo (πίστεως) indica meio («por meio da fé»); com acusativo (τὸν λόγον) indica causa («por causa da palavra»)',
        'Com genitivo indica causa; com acusativo indica lugar',
        'Não muda: o caso só altera a pronúncia',
      ],
      correctIndex: 1,
      explanation:
        'πίστεως é genitivo → meio/instrumento; τὸν λόγον é acusativo → causa ou razão.',
    },
    {
      id: 'q-n2m3l1-2',
      question: 'Qual par regência ↔ sentido está correto em Rm 1:16 e Gl 2:20?',
      options: [
        'εἰς σωτηρίαν (+ dativo) = «dentro da salvação»; ἐν πίστει (+ acusativo) = «para a fé»',
        'εἰς σωτηρίαν (+ acusativo) = «para/resultando em salvação»; ἐν πίστει (+ dativo) = «na esfera da fé»',
        'εἰς σωτηρίαν (+ genitivo) = «pela salvação»; ἐν πίστει (+ genitivo) = «da fé»',
        'Os dois governam sempre o nominativo',
      ],
      correctIndex: 1,
      explanation:
        'εἰς governa exclusivamente acusativo e ἐν exclusivamente dativo no NT.',
    },
    {
      id: 'q-n2m3l1-3',
      question: 'Em Jo 1:1 (καὶ ὁ λόγος ἦν πρὸς τὸν θεόν), o que πρός + acusativo expressa?',
      options: [
        'Separação definitiva entre o Verbo e Deus',
        'Relação pessoal face a face / comunhão ativa com o Pai',
        'Que o Verbo era um atributo impessoal sem relação',
        'Movimento físico do céu para a terra',
      ],
      correctIndex: 1,
      explanation:
        'πρός + acusativo com ἦν descreve orientação e comunhão interpessoal eterna do Logos com o Pai.',
    },
    {
      id: 'q-n2m3l1-4',
      question: 'Numa oração passiva como «foi enviado ὑπὸ τοῦ ἀποστόλου», por que ὑπό governa o genitivo?',
      options: [
        'Porque o genitivo com ὑπό marca o agente pessoal da ação passiva («pelo apóstolo»)',
        'Porque todo genitivo significa «sob» um lugar físico',
        'Porque ὑπό nunca governa acusativo no grego',
        'Porque o verbo está no optativo',
      ],
      correctIndex: 0,
      explanation:
        'Com genitivo, ὑπό exprime agência pessoal em construções passivas; com acusativo, indica posição/extensão «debaixo de».',
    },
  ],
};

export const N2_PRONOMES_CONTEXTO: CourseLesson = {
  id: 'n2-m3-l2',
  moduleId: 'n2-m3',
  levelId: 'n2',
  code: '2.9',
  title: 'Pronomes em Contexto: αὐτός, Relativos, Reflexivos e Recíprocos',
  durationMin: 14,
  summary:
    'Pare de traduzir todo αὐτός por «ele»! Distinga αὐτός pessoal vs. intensivo («ele mesmo») vs. idêntico («o mesmo»), o antecedente do relativo e a diferença entre ἑαυτοῦ (reflexivo) e ἀλλήλων (recíproco).',
  keyPoints: [
    {
      title: 'As três funções de αὐτός, αὐτή, αὐτό',
      greekExample: 'αὐτοῖς · αὐτὸς Ἰησοῦς · τὸ αὐτὸ πνεῦμα',
      detail:
        '(1) PESSOAL nos casos oblíquos (gen./dat./acus.): αὐτοῖς = «com eles». (2) INTENSIVO no nominativo ou antes do substantivo: αὐτὸς Ἰησοῦς = «o próprio Jesus / ele mesmo». (3) IDÊNTICO precedido de artigo: ὁ αὐτὸς λόγος = «a mesma palavra». Olhar a posição do artigo evita traduções erradas.',
    },
    {
      title: 'Pronome relativo (ὅς, ἥ, ὅ): concorda em género e número, não em caso',
      greekExample: 'τὸν ἄνδρα Μαρίας, ἐξ ἧς ἐγεννήθη Ἰησοῦς',
      detail:
        'O relativo recebe GÉNERO e NÚMERO do antecedente, mas o seu CASO vem da função dentro da oração relativa. Em Mt 1:16, ἧς é feminino singular porque retoma Μαρίας, mas está no genitivo porque a preposição ἐκ exige genitivo («de quem / da qual»).',
    },
    {
      title: 'Reflexivo (ἑαυτοῦ) vs. recíproco (ἀλλήλων)',
      greekExample: 'παραδόντος ἑαυτὸν · ἀγαπᾶτε ἀλλήλους',
      detail:
        'O reflexivo devolve a ação ao próprio sujeito: Cristo entregou-se «a si mesmo» (ἑαυτόν). No NT, ἑαυτοῦ (2ª flexão) serve para as 3 pessoas e não existe no nominativo. O recíproco ἀλλήλων («uns aos outros») só existe nos casos oblíquos do plural: amar ἀλλήλους envolve troca mútua.',
    },
    {
      title: 'Demonstrativos e o contraste τις / τίς',
      greekExample: 'Καὶ ἔστιν αὕτη ἡ ἀγγελία · τίς; ≠ τις',
      detail:
        'οὗτος / αὕτη / τοῦτο aponta o que está próximo no discurso (muitas vezes o que acabou de ser dito ou virá); ἐκεῖνος aponta o mais distante. Já τίς/τί (com acento agudo na 1.ª sílaba, nunca enclítico) pergunta «quem?/que?», enquanto τις/τι (enclítico, sem acento ou acentuado na última) é indefinido: «alguém/algo».',
    },
  ],
  interactiveType: 'syntax_lab',
  syntaxCases: [
    {
      category: 'αὐτός intensivo junto de nome próprio',
      greek: 'καὶ αὐτὸς Ἰησοῦς ἐγγίσας συνεπορεύετο αὐτοῖς',
      ref: 'Lc 24:15',
      translation: 'e o próprio Jesus, aproximando-se, caminhava com eles',
      exegeticalNote:
        'αὐτός no nominativo antes de Ἰησοῦς é intensivo («o próprio»); αὐτοῖς no dativo plural é pessoal («com eles»).',
    },
    {
      category: 'Reflexivo de 3.ª pessoa em oração participial',
      greek: 'τοῦ ἀγαπήσαντός με καὶ παραδόντος ἑαυτὸν ὑπὲρ ἐμοῦ',
      ref: 'Gl 2:20',
      translation: 'que me amou e se entregou a si mesmo por mim',
      exegeticalNote:
        'ἑαυτόν (acus. masc. sg.) refere-se ao sujeito dos particípios (o Filho de Deus). ἐμοῦ (1.ª pessoa genitivo) é o beneficiário de ὑπέρ.',
    },
    {
      category: 'Recíproco em mandamento comunitário',
      greek: 'ἐντολὴν καινὴν δίδωμι ὑμῖν ἵνα ἀγαπᾶτε ἀλλήλους',
      ref: 'Jo 13:34',
      translation: 'Dou-vos um novo mandamento: que vos ameis uns aos outros',
      exegeticalNote:
        'ἀλλήλους (acus. masc. pl.) não existe no singular nem no nominativo: exprime ação mútua entre os discípulos.',
    },
  ],
  readingVerseIds: ['GAL.2.20', 'PHP.2.5'],
  vocabStrongs: ['G846', 'G3739', 'G3778', 'G1473', 'G4771'],
  release: '1.3',
  quiz: [
    {
      id: 'q-n2m3l2-1',
      question: 'Em «καὶ αὐτὸς Ἰησοῦς ἐγγίσας» (Lc 24:15), qual é o valor de αὐτός?',
      options: [
        'Pessoal: simplesmente «ele» sem ênfase',
        'Intensivo: «o próprio Jesus / ele mesmo»',
        'Idêntico: «o mesmo Jesus de ontem» (exigiria artigo ὁ αὐτός)',
        'Recíproco: «uns aos outros»',
      ],
      correctIndex: 1,
      explanation:
        'αὐτός no nominativo (ou em posição predicativa) intensifica o referente: «o próprio Jesus». Para «o mesmo», viria com artigo: ὁ αὐτός.',
    },
    {
      id: 'q-n2m3l2-2',
      question: 'Em Mt 1:16 (Μαρίας, ἐξ ἧς ἐγεννήθη Ἰησοῦς), por que o relativo ἧς está no genitivo feminino singular?',
      options: [
        'Porque todos os relativos são sempre genitivos',
        'Género e número vêm de Μαρίας (fem. sg.); o caso genitivo é exigido pela preposição ἐκ («da qual»)',
        'Porque concorda em caso com Ἰησοῦς',
        'Porque é um reflexivo de 1.ª pessoa',
      ],
      correctIndex: 1,
      explanation:
        'O relativo herda género/número do antecedente (Μαρίας) e recebe o caso da sua função na oração (regido por ἐκ).',
    },
    {
      id: 'q-n2m3l2-3',
      question: 'Qual é a diferença entre ἑαυτούς e ἀλλήλους?',
      options: [
        'ἑαυτούς é recíproco («uns aos outros»); ἀλλήλους é reflexivo («a si mesmos»)',
        'ἑαυτούς é reflexivo (a ação recai sobre o próprio sujeito); ἀλλήλους é recíproco (ação mútua entre membros do grupo)',
        'Não há diferença; variam só o acento',
        'ἀλλήλους só se usa no nominativo singular',
      ],
      correctIndex: 1,
      explanation:
        'Reflexivo: «considerai-vos a vós mesmos»; recíproco: «considerai uns aos outros superiores a vós mesmos» (Fp 2:3 usa os dois!).',
    },
    {
      id: 'q-n2m3l2-4',
      question: 'Como se distingue τίς de τις?',
      options: [
        'τίς (agudo na 1.ª sílaba) é interrogativo («quem?/que?»); τις (enclítico) é indefinido («alguém/algum»)',
        'τίς é plural e τις é singular',
        'τίς é feminino e τις é masculino',
        'São grafias intercambiáveis sem diferença de sentido',
      ],
      correctIndex: 0,
      explanation:
        'O acento na primeira sílaba marca o interrogativo; o enclítico perde ou desloca o acento e introduz um referente indefinido.',
    },
  ],
};

export const N3_MORFOLOGIA_PARTICIPIO: CourseLesson = {
  id: 'n3-m3-l1',
  moduleId: 'n3-m3',
  levelId: 'n3',
  code: '3.8',
  title: 'Morfologia do Particípio: -ων, 1º/2º Aoristo, Perfeito e Perifrástico',
  durationMin: 16,
  summary:
    'O NT tem mais de 6.600 particípios. Reconheça de relance as desinências de presente (-ων/-ουσα/-ον), 2º aoristo (-ών), 1º aoristo (-σας), perfeito (-κώς/-κυῖα) e médio-passivo (-μενος), sem confundir καταβαῖνον com futuro.',
  keyPoints: [
    {
      title: 'Presente vs. 2º aoristo ativo: a posição do acento denuncia o tempo',
      greekExample: 'λύων / λύουσα / λῦον vs. λιπών / λιποῦσα / λιπόν',
      detail:
        'O particípio presente ativo segue a 3.ª declinação (masc./neut.: -ων, -οντος) e 1.ª declinação (fem.: -ουσα, -ουσης), com acento na vogal temática. O 2º aoristo ativo usa as MESMAS desinências nominais, mas sobre a haste do 2º aoristo e com acento na desinência: λιπών, λιποῦσα, λιπόν (oxítono!). Em contratos: ποιῶν (presente) ≠ ποιήσας (aoristo).',
    },
    {
      title: 'A armadilha do «-αινον / -εινον»: nem toda forma em -ν- é presente ou futuro',
      greekExample: 'Τεθέαμαι τὸ πνεῦμα καταβαῖνον',
      detail:
        'καταβαῖνον é acusativo neutro singular do particípio PRESENTE ativo de καταβαίνω (haste βαιν- + -ον, contraído), concordando com τὸ πνεῦμα: «vi o Espírito descendo». Não é futuro nem infinitivo: o artigo neutro τὸ antes de πνεῦμα e a concordância resolvem a análise.',
    },
    {
      title: '1º aoristo (-σας/-σασα/-σαν) e perfeito ativo (-κώς/-κυῖα/-κός)',
      greekExample: 'ποιησάμενος · τεθέαμαι · ἑστηκώς',
      detail:
        'No 1º aoristo ativo, -σας (nom. masc. sg.), -σασα (fem.) e -σαν (neut.) marcam ação pontual (aspecto perfectivo), sem aumento. No perfeito ativo, o κ da reduplicação/haste aparece nas desinências irregulares -ώς, -υῖα, -ός (gen. -ότος): ἑστηκώς («estando de pé»), ἑωρακώς («tendo visto»).',
    },
    {
      title: 'Médio-passivo em -μενος e o perfeito perifrástico',
      greekExample: 'τῇ γὰρ χάριτί ἐστε σεσῳσμένοι',
      detail:
        'Presente médio-passivo e aoristo médio: -όμενος / -σάμενος (ποιησάμενος em Hb 1:3 é aoristo MÉDIO: «tendo feito para si / efetuado»). Aoristo passivo: -θείς, -θεῖσα, -θέν (ἁγιασθείς). Quando εἰμί no presente se junta ao particípio perfeito (ἐστε σεσῳσμένοι), forma um perfeito perifrástico: foco no estado presente resultante.',
    },
  ],
  interactiveType: 'syntax_lab',
  syntaxCases: [
    {
      category: 'Particípio presente em construção de perceção (acusativo)',
      greek: 'Τεθέαμαι τὸ πνεῦμα καταβαῖνον ὡς περιστερὰν ἐξ οὐρανοῦ',
      ref: 'Jo 1:32',
      translation: 'Contemplei o Espírito descendo do céu como pomba',
      exegeticalNote:
        'καταβαῖνον = part. pres. at. acus. neut. sg., concordando com τὸ πνεῦμα (objeto de Τεθέαμαι, perfeito com sentido presente). Descreve descida em curso.',
    },
    {
      category: 'Particípio aoristo médio antecedente ao verbo principal',
      greek: 'δι’ αὑτοῦ καθαρισμὸν τῶν ἁμαρτιῶν ποιησάμενος ἐκάθισεν ἐν δεξιᾷ',
      ref: 'Hb 1:3',
      translation: 'tendo efetuado a purificação dos pecados, assentou-se à direita',
      exegeticalNote:
        'ποιησάμενος (part. aor. méd. nom. masc. sg. de ποιέω, sujeito = ὅς/Cristo) antecede temporalmente ἐκάθισεν: primeiro a purificação, depois a sessão.',
    },
    {
      category: 'Perfeito passivo perifrástico',
      greek: 'τῇ γὰρ χάριτί ἐστε σεσῳσμένοι διὰ πίστεως',
      ref: 'Ef 2:8',
      translation: 'pois pela graça estais salvos (em estado de salvação), por meio da fé',
      exegeticalNote:
        'ἐστε (pres. 2ª pl. de εἰμί) + σεσῳσμένοι (part. perf. pass. nom. masc. pl. de σῴζω) sublinha o estado permanente resultante da ação salvífica.',
    },
  ],
  readingVerseIds: ['EPH.2.8', 'HEB.1.3'],
  vocabStrongs: ['G1510', 'G4100', 'G3004', 'G2064', 'G4982'],
  release: '1.3',
  quiz: [
    {
      id: 'q-n3m3l1-1',
      question: 'Como distinguir λύων (presente) de λιπών (2º aoristo de λείπω)?',
      options: [
        'Pelo aumento ε- no 2º aoristo',
        'Pela haste verbal e pelo acento: λιπών/λιποῦσα/λιπόν é oxítono (acento na desinência); λύων acentua a vogal temática',
        'λιπών tem σ sigmático',
        'Não há diferença morfológica possível',
      ],
      correctIndex: 1,
      explanation:
        'Particípios NUNCA levam aumento. O 2º aoristo ativo usa a haste radical sem ε e acentua a última sílaba (λιπών, λιποῦσα).',
    },
    {
      id: 'q-n3m3l1-2',
      question: 'Em Jo 1:32 (Τεθέαμαι τὸ πνεῦμα καταβαῖνον), qual é a análise exata de καταβαῖνον?',
      options: [
        'Futuro ativo indicativo 3ª sg.',
        'Particípio presente ativo, acusativo neutro singular (concorda com τὸ πνεῦμα: «descendo»)',
        'Aoristo passivo indicativo 3ª pl.',
        'Infinitivo aoristo ativo',
      ],
      correctIndex: 1,
      explanation:
        'Forma contraída de καταβαίνον (haste βαιν- + -ον), acusativo neutro singular em concordância com τὸ πνεῦμα.',
    },
    {
      id: 'q-n3m3l1-3',
      question: 'Em Hb 1:3 (καθαρισμὸν … ποιησάμενος ἐκάθισεν), que relação temporal e voz tem ποιησάμενος?',
      options: [
        'Particípio presente passivo simultâneo a ἐκάθισεν',
        'Particípio 1º aoristo médio (voz média), antecedente à ação de se assentar',
        'Perfeito ativo posterior a ἐκάθισεν',
        'Imperativo aoristo 2ª sg.',
      ],
      correctIndex: 1,
      explanation:
        '-σα- marca o 1º aoristo; -μενος marca a voz média/passiva (aqui média). Ação pontual concluída antes de ἐκάθισεν.',
    },
    {
      id: 'q-n3m3l1-4',
      question: 'Qual é o nominativo masculino singular do particípio perfeito ativo de ἵστημι?',
      options: ['ἱστάς', 'ἑστηκώς', 'ἱστάμενος', 'σταθείς'],
      correctIndex: 1,
      explanation:
        'ἑστηκώς (fem. ἑστηκυῖα, neut. ἑστηκός) tem reduplicação ἐ- + κ do perfeito: «estando de pé». σταθείς seria aoristo passivo.',
    },
  ],
};

export const N3_MODOS_NAO_INDICATIVOS: CourseLesson = {
  id: 'n3-m3-l2',
  moduleId: 'n3-m3',
  levelId: 'n3',
  code: '3.9',
  title: 'Modos Não-Indicativos: Subjuntivo, Imperativo, Optativo e Infinitivo',
  durationMin: 16,
  summary:
    'Quando uma só vogal muda tudo: ἔχομεν (indicativo) vs. ἔχωμεν (subjuntivo). Domine vogais longas ω/η, ἵνα + subjuntivo, proibições com μή, imperativo presente vs. aoristo e o raro μὴ γένοιτο.',
  keyPoints: [
    {
      title: 'Subjuntivo: vogal longa ω / η no lugar de ο / ε',
      greekExample: 'ἐπιμένωμεν · ἁμαρτήσωμεν · μὴ ἀπόληται',
      detail:
        'A marca morfológica do subjuntivo é o alongamento da vogal temática: λύωμεν (nós libertemos) ≠ λύομεν (nós libertamos); λύῃ (ele liberte) ≠ λύει (ele liberta). Usos de ouro: (1) deliberativo em perguntas («havemos de…?»); (2) exortação na 1.ª pl. («permaneçamos»); (3) final com ἵνα/ὅπως («para que»); (4) proibitivo aoristo com μή («não faças!»).',
    },
    {
      title: 'Imperativo: presente (progresso) vs. aoristo (ato global)',
      greekExample: 'ἁγιασθήτω · ἐλθέτω · γενηθήτω',
      detail:
        'O imperativo existe da 2.ª e 3.ª pessoas, sem 1.ª e SEM AUMENTO. Presente (-ε, -ετε, -έτω): ordem como processo/contínuo («orai assim habitualmente»). Aoristo (-σον, -σατε, -σάτω / passivo -θητι, -θήτω): foca o ato na sua totalidade/eficácia («seja santificado», «venha», «faça-se»). Na proibição: μή + imperativo presente («pare de fazer») ou μή + subjuntivo aoristo («não chegue a fazer»).',
    },
    {
      title: 'Optativo e o brado μὴ γένοιτο',
      greekExample: 'μὴ γένοιτο',
      detail:
        'O optativo (marca -οι-/-ει-/-αι-) quase desapareceu na Koiné, mas sobrevive em desejos e na fórmula paulina μὴ γένοιτο («de modo nenhum! / que nunca aconteça!»): aoristo médio optativo 3.ª sg. de γίνομαι (haste γεν- + -οι- + -το). Reconheça-o para não o analisar como imperativo.',
    },
    {
      title: 'Infinitivo: substantivo verbal — inclusive com artigo neutro',
      greekExample: 'τὸ θέλειν καὶ τὸ ἐνεργεῖν',
      detail:
        'O infinitivo tem tempo e voz (-ειν pres. at., -σαι 1º aor. at., -εσθαι pres. méd./pass., -σασθαι aor. méd., -θῆναι aor. pass., -ναι verbos -μι/εἰμί), mas não pessoa. Com o artigo neutro τό/τοῦ/τῷ, declina-se como substantivo: em Fp 2:13, τὸ θέλειν («o querer») é objeto direto de ἐνεργῶν.',
    },
  ],
  interactiveType: 'syntax_lab',
  syntaxCases: [
    {
      category: 'Subjuntivo deliberativo + rejeição no optativo',
      greek: 'ἁμαρτήσωμεν ὅτι οὐκ ἐσμὲν ὑπὸ νόμον ἀλλὰ ὑπὸ χάριν; μὴ γένοιτο·',
      ref: 'Rm 6:15',
      translation: 'Havemos de pecar porque não estamos debaixo da lei, mas debaixo da graça? De modo nenhum!',
      exegeticalNote:
        'ἁμαρτήσωμεν = subj. aor. at. 1ª pl. (vogal longa -ω-), pergunta deliberativa. μὴ γένοιτο = opt. aor. méd. 3ª sg.',
    },
    {
      category: 'Cláusula final ἵνα + subjuntivo presente com μή',
      greek: 'ἵνα πᾶς ὁ πιστεύων εἰς αὐτὸν μὴ ἀπόληται ἀλλὰ ἔχῃ ζωὴν αἰώνιον',
      ref: 'Jo 3:16',
      translation: 'para que todo aquele que nele crê não pereça, mas tenha a vida eterna',
      exegeticalNote:
        'ἀπόληται (2º aor. méd. subj. 3ª sg., de ἀπόλλυμι, vogal longa -η- + -ται) e ἔχῃ (pres. at. subj. 3ª sg., -ῃ com iota subscrito). μή é a negação dos modos não-indicativos.',
    },
    {
      category: 'Tríade de imperativos aoristo passivo 3ª sg.',
      greek: 'ἁγιασθήτω τὸ ὄνομά σου, ἐλθέτω ἡ βασιλεία σου, γενηθήτω τὸ θέλημά σου',
      ref: 'Mt 6:9–10',
      translation: 'santificado seja o teu nome, venha o teu reino, seja feita a tua vontade',
      exegeticalNote:
        'Todos em 3.ª pessoa do singular do imperativo aoristo (-τω): petições que pedem a realização cabal do nome, reino e vontade de Deus.',
    },
  ],
  readingVerseIds: ['JHN.3.16', 'MAT.6.9'],
  vocabStrongs: ['G1096', 'G3361', 'G1391', 'G2064', 'G2198'],
  release: '1.3',
  quiz: [
    {
      id: 'q-n3m3l2-1',
      question: 'Em Jo 3:16, como se distingue ἔχῃ (subjuntivo) de ἔχει (indicativo)?',
      options: [
        'Pelo aumento inicial',
        'Pelo η com iota subscrito (vogal longa -ῃ) em vez de -ει: «tenha» vs. «tem»',
        'Pelo sigma sigmático',
        'Pelo espírito áspero',
      ],
      correctIndex: 1,
      explanation:
        'O subjuntivo alonga a vogal temática ε → η (com iota subscrito na 3.ª sg.: -ῃ), marcando o modo exigido por ἵνα.',
    },
    {
      id: 'q-n3m3l2-2',
      question: 'Em Rm 6:15 (ἁμαρτήσωμεν … μὴ γένοιτο), quais são os modos das duas formas?',
      options: [
        'Futuro indicativo + imperativo presente',
        'Subjuntivo aoristo 1ª pl. (deliberativo: «havemos de pecar?») + optativo aoristo 3ª sg. («de modo nenhum!»)',
        'Imperativo aoristo + infinitivo',
        'Indicativo presente + particípio',
      ],
      correctIndex: 1,
      explanation:
        'ἁμαρτήσωμεν tem -ω- longo do subjuntivo aoristo deliberativo; γένοιτο tem o sufixo optativo -οι-.',
    },
    {
      id: 'q-n3m3l2-3',
      question: 'Qual afirmação sobre o imperativo grego é VERDADEIRA?',
      options: [
        'Tem 1.ª pessoa do plural e sempre leva aumento no passado',
        'Existe na 2.ª e 3.ª pessoas, nunca leva aumento, e opõe aspecto do presente (processo) ao do aoristo (ato global)',
        'Só existe na voz ativa',
        'Usa sempre οὐ para negar',
      ],
      correctIndex: 1,
      explanation:
        'A 1.ª pessoa exortativa usa o subjuntivo. O imperativo não tem aumento e usa μή nas proibições.',
    },
    {
      id: 'q-n3m3l2-4',
      question: 'Em Fp 2:13 (ὁ ἐνεργῶν ἐν ὑμῖν καὶ τὸ θέλειν καὶ τὸ ἐνεργεῖν), como funciona τὸ θέλειν?',
      options: [
        'Artigo masculino + verbo no indicativo',
        'Infinitivo articular (artigo neutro τό + infinitivo presente): «o querer», substantivado como objeto',
        'Particípio genitivo absoluto',
        'Optativo de desejo',
      ],
      correctIndex: 1,
      explanation:
        'O artigo neutro τό substantiva o infinitivo θέλειν: Deus opera tanto «o querer» quanto «o realizar».',
    },
  ],
};

export const N2_PHASE13_MODULE: CourseModule = {
  id: 'n2-m3',
  levelId: 'n2',
  number: 3,
  title: 'Preposições & Pronomes no Texto',
  subtitle: 'Nível 2 · Módulo 3 · Regência de casos e referência pronominal',
  description:
    'Aplique a morfologia nominal às palavras que mais ligam o texto grego: preposições de 1, 2 e 3 casos e pronomes pessoais, intensivos, relativos, reflexivos e recíprocos.',
  release: '1.3',
  lessons: [N2_REGENCIA_PREPOSICOES, N2_PRONOMES_CONTEXTO],
};

export const N3_PHASE13_MODULE: CourseModule = {
  id: 'n3-m3',
  levelId: 'n3',
  number: 3,
  title: 'Particípios & Modos Não-Indicativos',
  subtitle: 'Nível 3 · Módulo 3 · A coluna vertebral da sintaxe verbal do NT',
  description:
    'Reconheça as desinências de todos os particípios do NT e distinga subjuntivo, imperativo, optativo e infinitivo em passagens-chave.',
  release: '1.3',
  lessons: [N3_MORFOLOGIA_PARTICIPIO, N3_MODOS_NAO_INDICATIVOS],
};
