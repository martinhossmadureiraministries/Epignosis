import { COURSE_MODULES, type CourseModule } from '../courseData';
import { expandLegacyModule } from './legacyQuizExpansion';
import { N4_BANCADA_PERIODOS_LESSON } from './phase12Lessons';
import type { CurriculumLevel } from './types';

const mod4 = COURSE_MODULES.find((m) => m.id === 'mod4')!;

const N4_EXTRA_MODULES: CourseModule[] = [
  {
    id: 'n4-m2',
    levelId: 'n4',
    number: 2,
    title: 'Sintaxe Fina, Colwell e Anomalias de Concordância',
    subtitle: 'Nível 4 · Módulo 2 · Do versículo ao período completo',
    description:
      'Dativo de agente, duplo acusativo, vocativo com ὦ, atração do relativo, Regra de Colwell e seus limites, neutro plural com verbo singular e ἵνα ecbático.',
    release: '1.0.0',
    lessons: [
      {
        id: 'n4-m2-l1',
        moduleId: 'n4-m2',
        levelId: 'n4',
        code: '4.5',
        title: 'Regra de Colwell, Predicados Anartros e Limites de Granville Sharp',
        durationMin: 15,
        summary:
          'Como distinguir sujeito de predicado em orações copulativas (Jo 1:1, 1Jo 4:8) e quando a Regra de Sharp NÃO se aplica (plurais, nomes próprios, substantivos impessoais).',
        keyPoints: [
          {
            title: 'Regra de Colwell (1933)',
            greekExample: 'καὶ θεὸς ἦν ὁ λόγος (Jo 1:1)',
            detail:
              'Em orações com verbo copulativo, um predicado nominativo anartro colocado ANTES do verbo tende a ser qualitativo (ou definido em certos contextos), enquanto o substantivo com artigo (ὁ λόγος) é o sujeito.',
          },
          {
            title: '1Jo 4:8: ὁ θεὸς ἀγάπη ἐστίν',
            greekExample: 'ὁ θεὸς (sujeito) ἀγάπη (predicado qualitativo) ἐστίν',
            detail:
              'Não é conversível mecanicamente ("todo amor é Deus"): ἀγάπη descreve a essência/caráter de Deus, não uma identidade matemática reversível.',
          },
          {
            title: 'Exceções à Regra de Granville Sharp (TSKS)',
            greekExample: 'τοῦ θεοῦ καὶ πατρός vs. τὰ βιβλία καὶ τὰς χάριτας',
            detail:
              'Sharp aplica-se apenas quando ambos os substantivos são: (1) singulares, (2) pessoais e (3) comuns (não nomes próprios). Se forem plurais, impessoais ou nomes próprios (ex.: "Paulo e Timóteo"), podem referir-se a entidades distintas.',
          },
        ],
        interactiveType: 'syntax_lab',
        syntaxCases: [
          {
            category: 'Colwell: qualitativo pré-verbal',
            greek: 'καὶ θεὸς ἦν ὁ λόγος',
            ref: 'Jo 1:1c',
            translation: 'e o Verbo era Deus (divino em essência)',
            exegeticalNote:
              'ὁ λόγος (articular) é o sujeito; θεός (anartro antes de ἦν) é predicado qualitativo: o Verbo partilha a natureza divina sem ser o Pai (distinto em 1:1b: πρὸς τὸν θεόν).',
          },
          {
            category: 'Sharp: uma só pessoa',
            greek: 'τοῦ μεγάλου θεοῦ καὶ σωτῆρος ἡμῶν Ἰησοῦ Χριστοῦ',
            ref: 'Tt 2:13',
            translation: 'do nosso grande Deus e Salvador Jesus Cristo',
            exegeticalNote:
              'Um artigo (τοῦ) rege dois substantivos singulares, pessoais e comuns (θεοῦ + σωτῆρος) unidos por καί: ambos descrevem Jesus Cristo.',
          },
        ],
        readingVerseIds: ['JHN.1.1', '1JN.4.8'],
        vocabStrongs: ['G2316', 'G3056', 'G26'],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n4m2l1-1',
            question: 'Na oração "θεὸς ἦν ὁ λόγος", por que "ὁ λόγος" é o sujeito e não "θεός"?',
            options: [
              'Porque λόγος vem sempre depois do verbo',
              'Porque o sujeito de um predicado anartro pré-verbal é identificado pelo artigo (ὁ λόγος)',
              'Porque θεός está no acusativo',
              'Porque ἦν exige dois sujeitos',
            ],
            correctIndex: 1,
            explanation:
              'Quando dois nominativos ligam-se por εἰμί e apenas um tem artigo, o articulado (ὁ λόγος) é o sujeito e o anartro (θεός) é o predicado.',
          },
          {
            id: 'q-n4m2l1-2',
            question: 'Em qual destes casos a Regra de Granville Sharp NÃO pode ser aplicada rigidamente?',
            options: [
              'τοῦ θεοῦ καὶ σωτῆρος',
              'τοῦ κυρίου καὶ διδασκάλου',
              'τῶν ἀποστόλων καὶ προφητῶν (plural)',
              'τοῦ ἀγαθοῦ καὶ δικαίου (referindo-se a uma pessoa singular)',
            ],
            correctIndex: 2,
            explanation:
              'A regra estrita de Sharp restringe-se a substantivos SINGULARES, pessoais e não próprios. No plural (Ef 2:20) exige análise contextual.',
          },
          {
            id: 'q-n4m2l1-3',
            question: 'O valor de "θεός" anartro antes de ἦν em Jo 1:1c segundo Colwell é principalmente:',
            options: [
              'Indefinido ("um deus entre vários")',
              'Qualitativo: enfatiza a natureza/essência divina do Verbo',
              'Acusativo de respeito',
              'Nome próprio do Pai',
            ],
            correctIndex: 1,
            explanation:
              'Colwell demonstrou que predicados anartros pré-verbais em narrativa koiné enfatizam qualidade/natureza — aqui, a plena divindade do λόγος.',
          },
        ],
      },
      {
        id: 'n4-m2-l2',
        moduleId: 'n4-m2',
        levelId: 'n4',
        code: '4.6',
        title: 'Neutro Plural com Verbo Singular, Constructio ad Sensum e Duplo Acusativo',
        durationMin: 14,
        summary:
          'As "anomalias" que confundem tradutores: τὰ πνεύματα ... ὑπακούει, concordância pelo sentido (ὄχλος ... ἔλεγον), duplo acusativo e atração do pronome relativo.',
        keyPoints: [
          {
            title: 'Neutro plural + verbo singular',
            greekExample: 'τὰ πνεύματα αὐτῷ ὑπακούουσιν / ὑπακούει · τὰ τέκνα',
            detail:
              'Herança indo-europeia: coletivos neutros plurais (especialmente coisas inanimadas, mas às vezes animais/espíritos) frequentemente regem verbo no SINGULAR. Na Koiné já há oscilação (Mc 1:27 usa plural; Mt 10:1 varia).',
          },
          {
            title: 'Constructio ad sensum (concordância pelo sentido)',
            greekExample: 'ὁ ὄχλος (sg.) ... ἔλεγον (pl.) · τὰ ἔθνη (neut. pl.) ... οἵτινες (masc. pl.)',
            detail:
              'O verbo/pronome concorda com o sentido real (muitas pessoas) e não com a forma gramatical do substantivo coletivo.',
          },
          {
            title: 'Duplo Acusativo e Atração do Relativo',
            greekExample: 'διδάσκω ὑμᾶς τὰ πάντα · ἐπὶ πάσιν οἷς (por ἅ)',
            detail:
              'Verbos de ensinar, pedir, vestir ou fazer algo a alguém podem reger pessoa + coisa no acusativo. Na atração, o relativo assume o caso do antecedente em vez do caso esperado dentro da própria oração.',
          },
        ],
        interactiveType: 'syntax_lab',
        syntaxCases: [
          {
            category: 'Constructio ad sensum',
            greek: 'ἐπὶ πᾶσαν τὴν σάρκα (cf. At 2:17) · πᾶς ὄχλος ... ἐξίσταντο',
            ref: 'Mt 21:10',
            translation: 'toda a cidade (singular) ficou agitada / multidão ... diziam',
            exegeticalNote:
              'Coletivos como πόλις, ὄχλος, ἐκκλησία podem alternar concordância gramatical e concordância semântica.',
          },
          {
            category: 'Duplo acusativo',
            greek: 'αὐτὸς ὑμᾶς διδάξει πάντα',
            ref: 'Jo 14:26',
            translation: 'ele vos ensinará todas as coisas',
            exegeticalNote: 'ὑμᾶς (pessoa ensinada) e πάντα (conteúdo ensinado) estão ambos no acusativo.',
          },
        ],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n4m2l2-1',
            question: 'Se encontrar "τὰ σημεῖα ... γίνεται", qual é a análise sintática?',
            options: [
              'Erro de digitação do manuscrito',
              'Sujeito neutro plural com verbo no singular, construção herdada do grego clássico',
              'Verbo no plural obrigatório',
              'σημεῖα é vocativo',
            ],
            correctIndex: 1,
            explanation:
              'Substantivos neutros no plural frequentemente regem verbo singular, sobretudo quando vistos como um conjunto de eventos/coisas.',
          },
          {
            id: 'q-n4m2l2-2',
            question: 'O que é "constructio ad sensum"?',
            options: [
              'Concordância sempre no nominativo',
              'Concordância regida pelo sentido real (ex.: substantivo coletivo singular com verbo plural)',
              'Uma figura de repetição de consoantes',
              'Ausência de verbo copulativo',
            ],
            correctIndex: 1,
            explanation:
              'A forma gramatical e o número lógico divergem: ὄχλος (sg.) representa muitas pessoas, podendo atrair verbo ou pronome plural.',
          },
          {
            id: 'q-n4m2l2-3',
            question: 'Em "αὐτὸς ὑμᾶς διδάξει πάντα" (Jo 14:26), temos:',
            options: [
              'Genitivo absoluto',
              'Duplo acusativo (pessoa + coisa)',
              'Dativo de agente',
              'Aoristo gnômico',
            ],
            correctIndex: 1,
            explanation: 'διδάσκω rege duplo acusativo: quem é ensinado (ὑμᾶς) e o que é ensinado (πάντα).',
          },
        ],
      },
      {
        id: 'n4-m2-l3',
        moduleId: 'n4-m2',
        levelId: 'n4',
        code: '4.7',
        title: 'Dativo de Agente, ἵνα Ecbático, Proibições e Tempo nos Modos Não-Indicativos',
        durationMin: 15,
        summary:
          'Quem pratica a ação no perfeito passivo (μεμνημένοι / πεποιημένον), a diferença entre final (telico) e consecutivo (ecbático), μή + presente vs. aoristo e o tempo relativo.',
        keyPoints: [
          {
            title: 'Dativo de agente (raro, mas decisivo)',
            greekExample: 'πεφιλήκατέ με · ἔργον πεποιημένον τῷ θεῷ',
            detail:
              'Normalmente o agente do passivo é marcado por ὑπό + Gen.; com o perfeito passivo (e às vezes aoristo), o grego usa o DATIVO simples para indicar o agente pessoal.',
          },
          {
            title: 'ἵνα telico (final) vs. ecbático (consecutivo)',
            greekExample: 'ἵνα ζωὴν ἔχητε (final) · τίς ἥμαρτεν ... ἵνα τυφλὸς γεννηθῇ; (Jo 9:2, ecbático)',
            detail:
              'Nem todo ἵνα é propósito! Em Jo 9:2 ninguém pecou COM O OBJETIVO de nascer cego: ἵνα introduz o RESULTADO ("a ponto de nascer cego").',
          },
          {
            title: 'μή + Imperativo Presente vs. μή + Subjuntivo Aoristo',
            greekExample: 'μὴ φοβοῦ ("não continua com medo / deixa de temer") · μὴ φοβηθῇς ("não te assustes / não entres em pânico")',
            detail:
              'Proibição no presente tende a cessar uma ação em curso; no subjuntivo aoristo proíbe o ato como um todo (muitas vezes antes de começar). A distinção é de aspecto, não de tempo cronológico.',
          },
        ],
        interactiveType: 'syntax_lab',
        readingVerseIds: ['JHN.3.16', 'EPH.2.8'],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n4m2l3-1',
            question: 'Em João 9:2 ("τίς ἥμαρτεν ... ἵνα τυφλὸς γεννηθῇ;"), o ἵνα é:',
            options: [
              'Final (propósito deliberado)',
              'Ecbático (resultado: "de modo que nasceu cego")',
              'Causal ("porque")',
              'Temporal ("quando")',
            ],
            correctIndex: 1,
            explanation:
              'Seria absurdo supor que alguém pecou a fim de nascer cego; trata-se de ἵνα ecbático/consecutivo.',
          },
          {
            id: 'q-n4m2l3-2',
            question: 'Qual caso pode marcar o agente pessoal de um verbo no perfeito passivo sem preposição ὑπό?',
            options: ['Nominativo', 'Vocativo', 'Dativo', 'Acusativo'],
            correctIndex: 2,
            explanation: 'O dativo de agente ocorre especialmente com o perfeito passivo.',
          },
          {
            id: 'q-n4m2l3-3',
            question: 'A diferença principal entre μὴ λύε (imp. presente) e μὴ λύσῃς (subj. aoristo) reside em:',
            options: [
              'Um é passado e outro futuro',
              'Aspecto: cessar ação contínua vs. proibir a ação global/pontual',
              'Um é singular e outro plural',
              'Não existe a segunda forma no NT',
            ],
            correctIndex: 1,
            explanation:
              'Fora do indicativo, os tempos expressam primariamente ASPECTO (imperfectivo vs. perfectivo), não tempo absoluto.',
          },
        ],
      },
      N4_BANCADA_PERIODOS_LESSON,
    ],
  },
];

export const NIVEL_4: CurriculumLevel = {
  id: 'n4',
  number: 4,
  title: 'Sintaxe Avançada e Exegese',
  shortTitle: 'Sintaxe & Exegese',
  subtitle: 'Nível 4 · Casos exegéticos, períodos, Colwell/Sharp e discurso',
  description:
    'Transforme morfologia em interpretação fiel: casos exegéticos, particípios adverbiais, genitivo absoluto, 4 classes condicionais, Colwell/Sharp e análise de discurso.',
  greekMotto: 'πᾶσα γραφὴ θεόπνευστος',
  greekMottoGloss: 'Toda a Escritura é inspirada por Deus — 2Tm 3:16',
  modules: [expandLegacyModule(mod4, 'n4'), ...N4_EXTRA_MODULES],
  plannedLessonsTotal: 25,
};
