import type {
  CourseModule,
  CurriculumLevelId,
  LessonQuizQuestion,
} from '../courseData';

/**
 * As 16 lições originais do protótipo tinham apenas 1 ou 2 perguntas em 15 delas.
 * Aqui completamos todas para >= 3 questões com explicação filológica.
 */
const EXTRA_QUIZZES: Record<string, LessonQuizQuestion[]> = {
  'm1-l2': [
    {
      id: 'q-m1-5b',
      question: 'Qual é a função do trema (diérese ¨) em Μωϋσῆς e Ἠσαΐας?',
      options: [
        'Indicar espírito áspero',
        'Separar duas vogais em sílabas distintas, impedindo que formem ditongo',
        'Marcar plural neutro',
        'Indicar crase',
      ],
      correctIndex: 1,
      explanation:
        'A diérese sobre ι ou υ mostra que a vogal forma sílaba própria: Μω-ϋ-σῆς (trissílabo), não *Μου-σῆς.',
    },
  ],
  'm1-l3': [
    {
      id: 'q-m1-7b',
      question: 'Qual par de palavras se distingue APENAS pelo espírito (suave vs. áspero)?',
      options: ['λόγος / λόγον', 'εἰς ("para") / εἷς ("um")', 'καὶ / καί', 'θεός / θεόν'],
      correctIndex: 1,
      explanation:
        'εἰς tem espírito suave (preposição "em/para"); εἷς tem espírito áspero (numeral "um", heis).',
    },
  ],
  'm1-l4': [
    {
      id: 'q-m1-8b',
      question: 'Qual é a principal vantagem pedagógica da pronúncia Erasmiana no estudo da gramática?',
      options: [
        'Ser idêntica à fala moderna de Atenas',
        'Manter sons distintos para grafemas distintos (η ≠ ι ≠ ει), facilitando soletrar e reconhecer desinências',
        'Não usar espíritos nem acentos',
        'Pronunciar β sempre como "v"',
      ],
      correctIndex: 1,
      explanation:
        'Ao dar um som diferente a η (/ê/), ει (/ei/) e ι (/i/), o aluno ouve a diferença entre, por exemplo, indicativo -ει e subjuntivo -ῃ.',
    },
    {
      id: 'q-m1-8c',
      question: 'Na Koiné reconstruída do século I, como soava o ditongo αυ em αὐτός?',
      options: ['au aberto como em "pau"', 'av (antes de som sonoro) / af (antes de surdo)', 'ô longo', 'i fechado'],
      correctIndex: 1,
      explanation:
        'O elemento υ de αυ/ευ fricativizou-se cedo: /av/ ou /ev/ diante de sonoras e /af/ ou /ef/ diante de surdas.',
    },
  ],
  'm2-l1': [
    {
      id: 'q-m2-1b',
      question: 'Em grego koiné, a ordem das palavras "τὸν θεὸν ἀγαπᾷ ὁ ἄνθρωπος" coloca o sujeito no fim. Como sabemos quem ama quem?',
      options: [
        'Sempre o primeiro substantivo é o sujeito',
        'Pelas terminações de caso: ὁ ἄνθρωπος (nominativo) ama; τὸν θεόν (acusativo) é amado',
        'Pelo tamanho da palavra',
        'Pelo acento grave',
      ],
      correctIndex: 1,
      explanation:
        'O grego é língua flexionada: o caso (sinalizado pelo artigo e desinência), e não a posição linear, define a função sintática.',
    },
    {
      id: 'q-m2-1c',
      question: 'Qual é a forma do artigo definido no dativo plural masculino/neutro?',
      options: ['τοῦ', 'τῷ', 'τοῖς', 'τόν'],
      correctIndex: 2,
      explanation:
        'τοῖς (ex.: τοῖς ἐν Χριστῷ Ἰησοῦ, Rm 8:1): dativo plural masculino ou neutro; τῷ é dativo singular.',
    },
  ],
  'm2-l2': [
    {
      id: 'q-m2-3b',
      question: 'Qual é a regra universal dos substantivos neutros em grego?',
      options: [
        'O genitivo é sempre igual ao dativo',
        'Nominativo, Acusativo e Vocativo são sempre idênticos entre si, e no plural terminam em -α',
        'Neutros nunca têm artigo',
        'Neutros só existem na 2ª declinação',
      ],
      correctIndex: 1,
      explanation:
        'Ex.: τὸ ἔργον (Nom./Ac./Voc. Sg.) → τὰ ἔργα (Nom./Ac./Voc. Pl.); τὸ πνεῦμα → τὰ πνεύματα.',
    },
  ],
  'm2-l3': [
    {
      id: 'q-m2-4b',
      question: 'Qual é o genitivo singular de πίστις ("fé", tema πιστε- / πιστ-)?',
      options: ['πίστιος', 'πίστεως', 'πίστας', 'πίστιν'],
      correctIndex: 1,
      explanation:
        'Substantivos em -ις da 3ª declinação fazem genitivo em -εως (πίστεως, πόλεως) e acusativo singular em -ιν (πίστιν).',
    },
    {
      id: 'q-m2-4c',
      question: 'Por que o nominativo de σαρκ- é σάρξ, e o de ἐλπιδ- é ἐλπίς?',
      options: [
        'Mudança aleatória de vogal',
        'A velar κ une-se a ς formando ξ; a dental δ cai diante de ς, deixando apenas ς',
        'ξ é apenas decorativo',
        'Porque σάρξ é feminino e ἐλπίς é neutro',
      ],
      correctIndex: 1,
      explanation:
        'Regra fonética das oclusivas com ς: κ/γ/χ + ς = ξ (σάρξ); τ/δ/θ + ς = ς com queda da dental (ἐλπίς).',
    },
  ],
  'm2-l4': [
    {
      id: 'q-m2-5b',
      question: 'Como se traduz "ἀγαθὸς ὁ θεός" (adjetivo FORA do grupo artigo-substantivo)?',
      options: ['O Deus bom', 'Deus é bom (posição predicativa)', 'O próprio Deus', 'O mesmo Deus'],
      correctIndex: 1,
      explanation:
        'Sem artigo imediatamente antes do adjetivo, a construção é predicativa: afirma uma qualidade sobre o sujeito ("bom é Deus").',
    },
    {
      id: 'q-m2-5c',
      question: 'Em "αὐτὸς ὁ κύριος" (αὐτός em posição predicativa), qual é o sentido?',
      options: ['O mesmo Senhor', 'O próprio Senhor / ele mesmo, o Senhor', 'O Senhor dele', 'Um certo senhor'],
      correctIndex: 1,
      explanation:
        'αὐτός em posição predicativa é intensivo ("ele mesmo"); em posição atributiva (ὁ αὐτὸς κύριος) significa "o mesmo".',
    },
  ],
  'm3-l1': [
    {
      id: 'q-m3-1b',
      question: 'Qual aspecto verbal predomina no presente e no imperfeito (πρᾶσσε / ἔλυον)?',
      options: [
        'Perfectivo: vê a ação de fora como um todo',
        'Imperfectivo: vê a ação por dentro, em curso, habitual ou repetida',
        'Estativo: apenas resultado passado',
        'Nenhum aspecto',
      ],
      correctIndex: 1,
      explanation:
        'O tema de presente expressa aspecto imperfectivo (processo em desenvolvimento), tanto no presente quanto no imperfeito.',
    },
    {
      id: 'q-m3-1c',
      question: 'No imperfeito de ἀκούω ("ouvir"), a forma ἤκουον mostra:',
      options: [
        'Aumento temporal: o α inicial alonga-se para η',
        'Reduplicação com κ',
        'Perda do aumento obrigatória',
        'Vogal temática longa',
      ],
      correctIndex: 0,
      explanation:
        'Verbos iniciados por vogal recebem aumento temporal nos passados do indicativo: α/ε → η, ο → ω.',
    },
  ],
  'm3-l2': [
    {
      id: 'q-m3-2b',
      question: 'O aoristo "ἐβασίλευσεν" aplicado a um rei que reinou 40 anos prova que o aoristo:',
      options: [
        'Indica sempre uma ação instantânea de 1 segundo',
        'Retrata o evento globalmente como completo, sem focar sua duração interna',
        'Indica ação futura',
        'É exclusivo da voz média',
      ],
      correctIndex: 1,
      explanation:
        'Aspecto perfectivo ≠ pontualidade cronológica. O aoristo resume todo o reinado de 40 anos como um fato completo.',
    },
    {
      id: 'q-m3-2c',
      question: 'Qual é o futuro ativo 1ª sg. de σῴζω / σώζω (tema σω-)?',
      options: ['σώσω', 'σώξω', 'σώψω', 'ἔσωσα'],
      correctIndex: 0,
      explanation:
        'Antes de σ, ω permanece longo: σω + σ + ω → σώσω ("salvarei"); ἔσωσα já é aoristo.',
    },
  ],
  'm3-l3': [
    {
      id: 'q-m3-3b',
      question: 'Qual é a marca morfológica típica do perfeito ativo (além da reduplicação)?',
      options: ['-σα-', '-κα- / -κ-', '-θη-', '-εο-'],
      correctIndex: 1,
      explanation:
        'O 1º perfeito ativo combina reduplicação (λε-) + tema + κ (λέλυκα). Há também 2º perfeito sem κ (γέγονα, οἶδα).',
    },
    {
      id: 'q-m3-3c',
      question: 'Na cruz, "τετέλεσται" (Jo 19:30, perfeito passivo 3ª sg. de τελέω) comunica:',
      options: [
        '"Começará a terminar"',
        '"Está consumado — a obra foi completada e seu efeito permanece"',
        '"Tentava terminar sem sucesso"',
        '"Talvez termine"',
      ],
      correctIndex: 1,
      explanation:
        'O aspecto estativo do perfeito destaca o estado vigente resultante da ação concluída: a obra da redenção está efetivamente cumprida.',
    },
  ],
  'm3-l4': [
    {
      id: 'q-m3-4b',
      question: 'Qual expressão em grego usa o modo optativo e aparece 14–15× nas cartas de Paulo?',
      options: ['ἵνα ἔλθῃ', 'μὴ γένοιτο', 'λύσον αὐτόν', 'ἐλύομεν'],
      correctIndex: 1,
      explanation:
        'μὴ γένοιτο (optativo aoristo médio 3ª sg. de γίνομαι): "De modo nenhum! Que nunca aconteça!" (ex.: Rm 3:4; 6:2).',
    },
    {
      id: 'q-m3-4c',
      question: 'Como se distinguem morfologicamente o aoristo médio e o aoristo passivo de λούω?',
      options: [
        'São idênticos em todos os tempos',
        'Médio: ἐλουσάμην (-σα- + desinências médias); Passivo: ἐλούσθην (-θη-)',
        'Médio: ἐλούσθην; Passivo: ἐλουσάμην',
        'O médio tem reduplicação',
      ],
      correctIndex: 1,
      explanation:
        'No presente/imperfeito médio e passivo coincidem (-ομαι), mas no aoristo e futuro separam-se (-σάμην médio vs. -θην passivo).',
    },
  ],
  'm4-l1': [
    {
      id: 'q-m4-1b',
      question: 'Em "τοῦ μεγάλου θεοῦ καὶ σωτῆρος ἡμῶν Ἰησοῦ Χριστοῦ" (Tt 2:13), o que a Regra de Granville Sharp estabelece?',
      options: [
        'Que há dois seres distintos: Deus Pai e Jesus',
        'Que um único artigo regendo dois substantivos singulares, pessoais e comuns unidos por καί refere ambos à mesma pessoa (Jesus Cristo)',
        'Que σωτῆρος é acusativo',
        'Que καί significa "ou"',
      ],
      correctIndex: 1,
      explanation:
        'Construção TSKS (artigo-substantivo-καί-substantivo): "nosso grande Deus e Salvador" descreve uma só pessoa, Jesus Cristo.',
    },
    {
      id: 'q-m4-1c',
      question: 'Em "ἡ ἀγάπη τοῦ θεοῦ ἐκκέχυται ἐν ταῖς καρδίαις ἡμῶν" (Rm 5:5), o genitivo τοῦ θεοῦ é mais provavelmente:',
      options: [
        'Genitivo subjetivo: o amor que Deus tem por nós e derrama em nossos corações pelo Espírito',
        'Genitivo de material',
        'Vocativo',
        'Ablativo de tempo',
      ],
      correctIndex: 0,
      explanation:
        'Deus é quem ama (sujeito da ideia verbal implícita em ἀγάπη): seu amor é derramado em nós pelo Espírito Santo.',
    },
  ],
  'm4-l2': [
    {
      id: 'q-m4-2b',
      question: 'Como se identifica imediatamente um particípio substantivado/adjetival, como "ὁ πιστεύων"?',
      options: [
        'Pela presença do artigo antes do particípio',
        'Pelo aumento no início',
        'Pela ausência de caso e género',
        'Pela partícula ἄν',
      ],
      correctIndex: 0,
      explanation:
        'Particípio com artigo exerce função substantiva/adjetival ("aquele que crê"); sem artigo costuma ser adverbial.',
    },
    {
      id: 'q-m4-2c',
      question: 'Em "ταῦτα αὐτοῦ λαλοῦντος" (Mt 9:18), por que se chama "genitivo absoluto"?',
      options: [
        'Porque indica posse absoluta',
        'Porque o substantivo/pronome no genitivo (αὐτοῦ) + particípio no genitivo (λαλοῦντος) não têm ligação sintática com os termos da oração principal',
        'Porque o verbo está no imperativo',
        'Porque nunca tem valor temporal',
      ],
      correctIndex: 1,
      explanation:
        'Forma uma oração subordinada circunstancial solta ("enquanto ele falava estas coisas"), sem sujeito partilhado com a cláusula principal.',
    },
  ],
  'm4-l3': [
    {
      id: 'q-m4-3b',
      question: '"εἰ ἦς ὧδε, οὐκ ἂν ἀπέθανεν ὁ ἀδελφός μου" (Jo 11:21) pertence a qual classe condicional?',
      options: [
        '1ª classe (suposta verdadeira)',
        '2ª classe (contrária aos fatos: εἰ + indicativo passado ... ἄν + indicativo passado)',
        '3ª classe (eventual)',
        '4ª classe (optativo)',
      ],
      correctIndex: 1,
      explanation:
        'Marta pressupõe que Jesus NÃO estava ali e Lázaro MORREU: condição contrária aos fatos (imperfeito na prótase, aoristo + ἄν na apódose).',
    },
    {
      id: 'q-m4-3c',
      question: 'Na 1ª classe condicional ("εἰ υἱὸς εἶ τοῦ θεοῦ", Mt 4:3), o falante:',
      options: [
        'Nega que Jesus seja Filho de Deus',
        'Assume a condição como verdadeira para efeito de argumento ("Se — como é o caso — és Filho de Deus...")',
        'Usa sempre optativo',
        'Fala de um desejo impossível',
      ],
      correctIndex: 1,
      explanation:
        'A 1ª classe (εἰ + qualquer tempo do indicativo) não afirma verdade objetiva por si só, mas assume a premissa dentro da argumentação.',
    },
  ],
  'm4-l4': [
    {
      id: 'q-m4-4b',
      question: 'Num quiasmo A–B–B’–A’ (ex.: Fp 2 ou trechos do Prólogo de João), onde geralmente se concentra a ênfase?',
      options: [
        'Sempre na última palavra',
        'No centro da estrutura (o ponto de virada entre B e B’)',
        'Na preposição inicial',
        'Não há qualquer função retórica',
      ],
      correctIndex: 1,
      explanation:
        'O quiasmo ("em forma de Χ") espelha os extremos para conduzir o olhar do leitor ao eixo central da passagem.',
    },
    {
      id: 'q-m4-4c',
      question: 'Qual conector grego introduz tipicamente um fundamento ou explicação causal para a afirmação anterior?',
      options: ['γάρ', 'ἀλλά', 'δέ', 'ὦ'],
      correctIndex: 0,
      explanation:
        'γάρ fornece a razão/fundamento ("pois, porquanto"); ἀλλά introduz contraste forte; δέ marca continuidade/leve contraste.',
    },
  ],
};

export function expandLegacyModule(mod: CourseModule, levelId: CurriculumLevelId): CourseModule {
  return {
    ...mod,
    levelId,
    release: '1.0.0',
    lessons: mod.lessons.map((lesson) => ({
      ...lesson,
      levelId,
      release: '1.0.0',
      quiz: [...lesson.quiz, ...(EXTRA_QUIZZES[lesson.id] ?? [])],
    })),
  };
}
