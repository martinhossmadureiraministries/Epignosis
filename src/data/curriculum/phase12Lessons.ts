import type { CourseLesson } from '../courseData';

/**
 * Lições introduzidas na fase v1.2 ("Bancada Exegética").
 * Integram diretamente as novas ferramentas de leitura contínua, realce sintático e notas textuais SBLGNT.
 */

export const N4_BANCADA_PERIODOS_LESSON: CourseLesson = {
  id: 'n4-m2-l4',
  moduleId: 'n4-m2',
  levelId: 'n4',
  code: '4.8',
  title: 'Análise de Períodos Longos na Bancada: Ef 1:3–14 e Fp 2:5–11',
  durationMin: 18,
  summary:
    'Aprenda a decompor períodos de 200+ palavras sem se perder: encontre o verbo principal no indicativo, pendure particípios e relativas na Bancada Exegética e siga o clímax do Carmen Christi.',
  keyPoints: [
    {
      title: 'Um único período de 202 palavras (Ef 1:3–14)',
      greekExample: 'Εὐλογητὸς ὁ θεός … εἰς ἔπαινον τῆς δόξης αὐτοῦ',
      detail:
        'No grego do SBLGNT, Ef 1:3–14 forma uma única frase (eulogia judaica). As traduções modernas partem-na em 6–8 frases portuguesas. Na Bancada, ative o realce «Verbos»: apenas 3 indicativos sustentam todo o bloco (ἐστίν implícito/εὐλογητός, προορίσας/ἐχαρίτωσεν e ἐσφραγίσθητε), enquanto dezenas de particípios (εὐλογήσας, ἐκλεξάμενος, γνωρίσας, χαριτώσας) se subordinam a eles.',
    },
    {
      title: 'A espinha dorsal antes dos ornamentos',
      greekExample: 'τούτῳ φρονεῖτε ἐν ὑμῖν ὃ καὶ ἐν Χριστῷ Ἰησοῦ (Fp 2:5)',
      detail:
        'Regra prática do exegeta: (1) isole o verbo indicativo/imperativo principal; (2) identifique sujeito pelo nominativo articular e objeto pelo acusativo; (3) pendure cada particípio na palavra com quem concorda em caso, género e número; (4) só então leia as preposicionais (ἐν Χριστῷ, διὰ πίστεως, κατὰ χάριν).',
    },
    {
      title: 'Clímax e quiasmo no Carmen Christi (Fp 2:6–11)',
      greekExample: 'ἐταπείνωσεν ἑαυτὸν … διὸ καὶ ὁ θεὸς αὐτὸν ὑπερύψωσεν',
      detail:
        'O hino desce da μορφῇ θεοῦ (v. 6) até θανάτου δὲ σταυροῦ (v. 8) e sobe na superexaltação (ὑπερύψωσεν, v. 9). A partícula διὸ καί («por isso também») é a dobradiça do discurso: ative «Discurso» na Bancada para ver as dobradiças lógicas sem as confundir com a ação principal.',
    },
  ],
  interactiveType: 'syntax_lab',
  syntaxCases: [
    {
      category: 'Cadeia participial causal/temporal',
      greek: 'τῇ χάριτι τῆς δόξης αὐτοῦ … ἐν ᾧ ἔχομεν τὴν ἀπολύτρωσιν',
      ref: 'Ef 1:6–7',
      translation: 'da graça da sua glória … em quem temos a redenção',
      exegeticalNote:
        'O relativo ἐν ᾧ ancora a oração adjetiva em Χριστῷ; o indicativo ἔχομεν é o eixo verbal da subordinada, governando o objeto acusativo τὴν ἀπολύτρωσιν.',
    },
    {
      category: 'Dobradiça exaltativa',
      greek: 'διὸ καὶ ὁ θεὸς αὐτὸν ὑπερύψωσεν',
      ref: 'Fp 2:9',
      translation: 'Pelo que também Deus o exaltou soberanamente',
      exegeticalNote:
        'ὁ θεός (nominativo articular) é o sujeito; αὐτόν (acusativo) retoma Jesus; ὑπερύψωσεν (aoristo ativo indicativo) contrapõe-se a ἐταπείνωσεν (v. 8).',
    },
  ],
  readingVerseIds: ['EPH.2.8', 'PHP.2.5'],
  vocabStrongs: ['G5485', 'G4102', 'G4982', 'G3056', 'G2316'],
  release: '1.2',
  quiz: [
    {
      id: 'q-n4m2l4-1',
      question: 'Ao analisar um período longo como Ef 1:3–14 na Bancada, qual deve ser o primeiro passo?',
      options: [
        'Traduzir todas as preposições em ordem alfabética',
        'Isolar os verbos finitos principais (indicativo/imperativo) antes de pendurar os particípios subordinados',
        'Contar quantos genitivos existem e traduzi-los todos por «de»',
        'Substituir todos os particípios por verbos no futuro',
      ],
      correctIndex: 1,
      explanation:
        'O indicativo/imperativo fornece a espinha dorsal da proposição. Os particípios dependem sintaticamente de substantivos e do verbo principal.',
    },
    {
      id: 'q-n4m2l4-2',
      question: 'Em Fp 2:9 (διὸ καὶ ὁ θεὸς αὐτὸν ὑπερύψωσεν), qual é a função de διὸ καί?',
      options: [
        'Marca a conclusão inferencial da humilhação para a exaltação (dobradiça do discurso)',
        'Introduz uma condição de 3ª classe',
        'Nega a ação do verbo principal',
        'É um artigo vocativo',
      ],
      correctIndex: 0,
      explanation:
        'διό («por isso, pelo que») + καί («também») liga inferencialmente a superexaltação pelo Pai à auto-humilhação do Filho em Fp 2:6–8.',
    },
    {
      id: 'q-n4m2l4-3',
      question: 'Em Ef 2:8 (τῇ γὰρ χάριτί ἐστε σεσῳσμένοι διὰ πίστεως), como funciona ἐστε σεσῳσμένοι?',
      options: [
        'Dois verbos principais independentes em coordenação',
        'Perfeito passivo perifrástico: εἰμί no presente + particípio perfeito passivo, enfatizando o estado resultante',
        'Aoristo ativo de σῴζω com sujeito no dativo',
        'Imperativo de εἰμί seguido de substantivo',
      ],
      correctIndex: 1,
      explanation:
        'ἐστε (2ª pl. pres. de εἰμί) + σεσῳσμένοι (part. perf. pass. nom. masc. pl. de σῴζω) forma um perfeito perifrástico: «estais salvos», com foco no estado permanente.',
    },
  ],
};

export const N5_BANCADA_CRITICA_LESSON: CourseLesson = {
  id: 'n5-m2-l3',
  moduleId: 'n5-m2',
  levelId: 'n5',
  code: '5.8',
  title: 'Crítica Textual Aplicada na Bancada: Jo 1:18, Rm 5:1 e Lacunas SBLGNT',
  durationMin: 16,
  summary:
    'Passe da teoria à prática diária: avalie μονογενὴς θεός vs. ὁ μονογενὴς υἱός, a diferença de uma só letra entre ἔχωμεν e ἔχομεν, e por que faltam 26 versículos do Textus Receptus no SBLGNT.',
  keyPoints: [
    {
      title: 'Jo 1:18 — μονογενὴς θεός ou ὁ μονογενὴς υἱός?',
      greekExample: 'μονογενὴς θεὸς ὁ ὢν εἰς τὸν κόλπον τοῦ πατρός',
      detail:
        '𝔓⁶⁶, 𝔓⁷⁵, א e B leem μονογενὴς θεός («Deus unigénito»), leitura mais difícil e antiga adotada pelo SBLGNT/NA28; manuscritos posteriores (A, tradição bizantina, TR) suavizaram para ὁ μονογενὴς υἱός («o Filho unigénito»), harmonizando com Jo 3:16. Na Bancada, abra Jo 1:18 em modo «Texto» para ver a leitura crítica pura.',
    },
    {
      title: 'Rm 5:1 — um ómega que muda o modo (ἔχωμεν vs. ἔχομεν)',
      greekExample: 'δικαιωθέντες οὖν ἐκ πίστεως εἰρήνην ἔχομεν πρὸς τὸν θεόν',
      detail:
        'ἔχωμεν (subjuntivo hortativo: «tenhamos paz») tem forte apoio uncial (א*, A, B*, C, D), mas no contexto indicativo da argumentação de Rm 5:1–11 («temos paz», ἔχομεν: א¹, B², F, G…) o indicativo é exigido pela coerência interna. Escreventes confundiam rotineiramente ο e ω na pronúncia itacista.',
    },
    {
      title: 'Por que a Bancada assinala 26 versículos ausentes?',
      greekExample: 'Mt 17:21; 18:11; 23:14 · Mc 7:16; 9:44,46; 15:28 · At 8:37; 15:34; 24:7; 28:29',
      detail:
        'Não são «palavras apagadas» pelo editor: são expansões presentes no Textus Receptus (baseado em poucos manuscritos tardios, séc. XII–XVI, e no texto de Erasmo) que não constam dos testemunhos gregos mais antigos (𝔓⁴⁵, 𝔓⁴⁶, 𝔓⁷⁵, א, B). Quando abrir Mateus 17 ou Atos 8 na Bancada, o aviso dourado explica a lacuna de numeração.',
    },
  ],
  interactiveType: 'syntax_lab',
  syntaxCases: [
    {
      category: 'Particípio perifrástico/articular em aposição',
      greek: 'μονογενὴς θεὸς ὁ ὢν εἰς τὸν κόλπον τοῦ πατρός ἐκεῖνος ἐξηγήσατο',
      ref: 'Jo 1:18',
      translation: 'Deus unigénito, que está no seio do Pai, esse o deu a conhecer',
      exegeticalNote:
        'ὁ ὤν (part. pres. nom. masc. sg. articular) qualifica μονογενὴς θεός; ἐκεῖνος retoma o sujeito à distância e ἐξηγήσατο (aor. médio ind. 3ª sg.) é o verbo principal da oração.',
    },
    {
      category: 'Consequência de um particípio aoristo',
      greek: 'δικαιωθέντες οὖν ἐκ πίστεως εἰρήνην ἔχομεν πρὸς τὸν θεόν',
      ref: 'Rm 5:1',
      translation: 'Justificados, pois, pela fé, temos paz para com Deus',
      exegeticalNote:
        'δικαιωθέντες (part. aor. pass. nom. masc. pl.) antecede logicamente o indicativo presente ἔχομεν: a paz atual decorre da justificação consumada.',
    },
  ],
  readingVerseIds: ['JHN.1.14', 'ROM.1.16'],
  vocabStrongs: ['G3439', 'G2316', 'G26', 'G3056', 'G4102'],
  release: '1.2',
  quiz: [
    {
      id: 'q-n5m2l3-1',
      question: 'Por que o SBLGNT adota μονογενὴς θεός em vez de ὁ μονογενὴς υἱός em Jo 1:18?',
      options: [
        'Porque υἱός nunca aparece no Evangelho de João',
        'Porque é a leitura dos testemunhos mais antigos (𝔓⁶⁶, 𝔓⁷⁵, א, B) e a mais difícil, que escribas tenderiam a harmonizar com Jo 3:16',
        'Porque Erasmo traduziu assim do latim',
        'Porque θεός é mais curto de escrever',
      ],
      correctIndex: 1,
      explanation:
        'A combinação de antiguidade dos testemunhos e da lectio difficilior potior favorece fortemente μονογενὴς θεός.',
    },
    {
      id: 'q-n5m2l3-2',
      question: 'Em Rm 5:1, o que explica a variante entre ἔχωμεν (ω) e ἔχομεν (ο) nos manuscritos?',
      options: [
        'São raízes verbais totalmente distintas',
        'Iotacismo: ο e ω tinham pronúncia idêntica na Koiné, gerando confusão auditiva na cópia ditada',
        'Um é hebraico e outro aramaico',
        'A letra ω não existia nas unciais',
      ],
      correctIndex: 1,
      explanation:
        'Na pronúncia Koiné, ο e ω fundiram-se acusticamente. No contexto argumentativo de Rm 5, o indicativo ἔχομεν é gramatical e logicamente superior.',
    },
    {
      id: 'q-n5m2l3-3',
      question: 'Na Bancada, o que significa o aviso de que Atos 8:37 não consta do texto principal do SBLGNT?',
      options: [
        'O capítulo 8 de Atos foi perdido nos papiros',
        'O versículo está nos testemunhos tardios/TR/KJV, mas ausente dos manuscritos gregos mais antigos (𝔓⁴⁵, א, A, B)',
        'É um erro de carregamento do SQLite',
        'O versículo existe apenas em latim na Vulgata de S. Paulo',
      ],
      correctIndex: 1,
      explanation:
        'At 8:37 (a confissão do eunuco) é um acréscimo ocidental tardio que entrou no TR. O aviso textual da Bancada sinaliza estas 26 omissões do TR face ao SBLGNT.',
    },
  ],
};
