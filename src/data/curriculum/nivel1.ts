import { COURSE_MODULES, type CourseModule } from '../courseData';
import { expandLegacyModule } from './legacyQuizExpansion';
import type { CurriculumLevel } from './types';

const mod1 = COURSE_MODULES.find((m) => m.id === 'mod1')!;

const N1_EXTRA_MODULES: CourseModule[] = [
  {
    id: 'n1-m2',
    levelId: 'n1',
    number: 2,
    title: 'Diacríticos, Acentuação e Eufonia',
    subtitle: 'Nível 1 · Módulo 2 · Do som à grafia exata do manuscrito',
    description:
      'Regras de acentuação (agudo, grave, circunflexo), enclíticos, iotacismo histórico, elisão, crase, ν móvel e mutações consonantais.',
    release: '1.0.0',
    lessons: [
      {
        id: 'n1-m2-l1',
        moduleId: 'n1-m2',
        levelId: 'n1',
        code: '1.5',
        title: 'Espíritos, Acentos e a Lei da Limitação',
        durationMin: 14,
        summary:
          'Aprenda onde o acento pode cair (última, penúltima ou antepenúltima sílaba), quando o agudo vira grave e por que o circunflexo exige vogal longa.',
        keyPoints: [
          {
            title: 'Lei das Três Últimas Sílabas',
            greekExample: 'ἄνθρωπος · ἀνθρώπου · λόγος',
            detail:
              'O acento só recua até a antepenúltima se a última sílaba for breve. Com última longa (como -ου em ἀνθρώπου), recua no máximo até a penúltima.',
          },
          {
            title: 'Agudo → Grave antes de outra palavra',
            greekExample: 'τὸν θεόν, καί · ὁ θεός',
            detail:
              'Na última sílaba (oxítona), o agudo torna-se grave (τὸ, πρὸς, καί) quando seguido de palavra acentuada sem pausa; antes de pontuação ou no fim da frase mantém-se agudo (θεός).',
          },
          {
            title: 'Circunflexo (῀) = longa + breve',
            greekExample: 'ἀρχῇ · πιστεύσῃ · δοῦλος',
            detail:
              'Só aparece em vogais naturalmente longas (η, ω, ditongos) na última ou penúltima sílaba. Se a penúltima é longa e a última é breve, a penúltima acentuada leva circunflexo (δοῦλος).',
          },
          {
            title: 'Espírito áspero em υ e ρ iniciais',
            greekExample: 'ὑμῖν · υἱός · ῥῆμα',
            detail:
              'Toda palavra iniciada por υ ou ρ recebe espírito áspero (῾). Nas demais vogais iniciais verifique o léxico: ἔργον (suave) vs. ἁγιάζω (áspero).',
          },
        ],
        interactiveType: 'diphthongs',
        readingVerseIds: ['JHN.1.1'],
        vocabStrongs: ['G746', 'G2316', 'G3056'],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n1m2l1-1',
            question: 'Por que "ἄνθρωπος" tem acento na antepenúltima, mas "ἀνθρώπου" apenas na penúltima?',
            options: [
              'Porque o genitivo é sempre grave',
              'Porque a última sílaba -που contém ditongo longo (-ου), impedindo o recuo até a antepenúltima',
              'Porque mudou o número para plural',
              'Porque ο nunca recebe acento circunflexo',
            ],
            correctIndex: 1,
            explanation:
              'Pela lei da limitação, o acento agudo só pode estar na antepenúltima quando a última sílaba é breve. -ου é longo, logo o acento só pode recuar até a penúltima.',
          },
          {
            id: 'q-n1m2l1-2',
            question: 'Em "καὶ θεὸς ἦν ὁ λόγος", por que "καὶ" leva acento grave?',
            options: [
              'Porque é oxítona seguida imediatamente de outra palavra acentuada, sem pausa',
              'Porque καί é um enclítico',
              'Porque está no dativo',
              'Erro tipográfico do SBLGNT',
            ],
            correctIndex: 0,
            explanation:
              'Monossílabos e palavras oxítonas convertem o agudo final em grave dentro do fluxo da frase (καὶ), recuperando o agudo antes de pontuação ou pausa.',
          },
          {
            id: 'q-n1m2l1-3',
            question: 'Qual forma está corretamente grafada com espírito e acento circunflexo?',
            options: ['ἀρχή', 'ἀρχῇ', 'αρχῆ', 'ἀρχῆ'],
            correctIndex: 1,
            explanation:
              'ἀρχή inicia-se com espírito suave (᾿) e, no dativo singular, a vogal η com iota subscrito recebe circunflexo: ἀρχῇ.',
          },
        ],
      },
      {
        id: 'n1-m2-l2',
        moduleId: 'n1-m2',
        levelId: 'n1',
        code: '1.6',
        title: 'Enclíticos, Iotacismo e Pronúncia Histórica',
        durationMin: 12,
        summary:
          'Domine as palavras que "se apoiam" na anterior (enclíticos), entenda como o grego passou da pronúncia clássica à Koiné e resolva ambiguidades de leitura.',
        keyPoints: [
          {
            title: 'Enclíticos perdem (ou projetam) o acento',
            greekExample: 'λόγος ἐστίν · φημί · μου · τις',
            detail:
              'Enclíticos comuns: formas do presente de εἰμί (exceto εἶ) e φημί, pronomes pessoais obliquos (μου, μοι, με, σου, σοι, σε) e indefinidos (τις, τι). Uma oxítona antes de enclítico conserva o agudo (λόγος ἐστίν, não *λόγὸς ἐστίν).',
          },
          {
            title: 'Iotacismo na Koiné (séc. I d.C.)',
            greekExample: 'η, ι, ει, οι, υ, υι → /i/',
            detail:
              'Papiros não literários egípcios mostram trocas frequentes entre ει/ι/η/οι: prova documental de que os sons já convergiam no NT.',
          },
          {
            title: 'Por que o contexto resolve o iotacismo',
            greekExample: 'ὑμῖν vs. ἡμῖν · λύῃ vs. λύει',
            detail:
              'ἡμῖν ("a nós") e ὑμῖν ("a vós") soavam quase idênticos: o espírito e a concordância do verbo desambiguam. Em v1.0.0 usamos politónico estrito para treinar o olho gramatical.',
          },
        ],
        interactiveType: 'syntax_lab',
        syntaxCases: [
          {
            category: 'Enclítico após oxítona',
            greek: 'Χριστὸς ἀπέθανεν ὑπὲρ ἡμῶν',
            ref: 'Rm 5:8',
            translation: 'Cristo morreu por nós',
            exegeticalNote:
              'ἡμῶν é enclítico aqui (não enfático); se fosse enfático ("por NÓS, e não por outros"), seria grafado ἡμῶν com acento próprio na penúltima em certas edições conforme posição.',
          },
          {
            category: 'εἰμί enfático vs. enclítico',
            greek: 'οὐκ ἔστιν ὧδε (Mt 28:6) · θεὸς ἦν ὁ λόγος (Jo 1:1)',
            ref: 'Mt 28:6 / Jo 1:1',
            translation: 'não está aqui / Deus era o Verbo',
            exegeticalNote:
              'No início de oração, após οὐκ/καί/ἀλλά ou com sentido existencial forte ("existe"), ἔστιν acentua-se na penúltima (ἔστιν).',
          },
        ],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n1m2l2-1',
            question: 'Qual destas formas NÃO é tipicamente enclítica?',
            options: ['μου', 'τις', 'ἐστίν (no meio da oração)', 'ἐγώ'],
            correctIndex: 3,
            explanation:
              'ἐγώ é o pronome tônico/enfático da 1ª pessoa; μου (vs. ἐμοῦ), τις e ἐστίν no meio da oração são enclíticos.',
          },
          {
            id: 'q-n1m2l2-2',
            question: 'O que demonstram as confusões entre ει e ι nos papiros do século I?',
            options: [
              'Que o NT não tinha vogais longas',
              'O processo de iotacismo: ει e ι já eram pronunciados /i/ na fala comum',
              'Que o Erasmianismo é a única pronúncia possível',
              'Que os escribas não sabiam ler',
            ],
            correctIndex: 1,
            explanation:
              'A confusão ortográfica entre grafemas que eram distintos no ático clássico prova a convergência fonética (iotacismo) na Koiné.',
          },
          {
            id: 'q-n1m2l2-3',
            question: 'Numa oração afirmativa comum, o agudo final de λόγος antes do enclítico μου:',
            options: [
              'Vira grave: λόγὸς μου',
              'Mantém-se agudo: λόγός μου',
              'Desaparece: λογος μου',
              'Passa para a primeira sílaba: λόγος μού sempre',
            ],
            correctIndex: 1,
            explanation:
              'Oxítona seguida de enclítico não muda para grave: grafamos λόγός μου.',
          },
        ],
      },
      {
        id: 'n1-m2-l3',
        moduleId: 'n1-m2',
        levelId: 'n1',
        code: '1.7',
        title: 'Eufonia, Unciais e Scriptio Continua',
        durationMin: 14,
        summary:
          'ν móvel, elisão, crase, mutações antes de σ/ι e introdução à leitura das maiúsculas unciais sem espaços entre palavras.',
        keyPoints: [
          {
            title: 'ν móvel (ν ἐφελκυστικόν)',
            greekExample: 'ἐστιν · λέγουσιν · ἔλυσαν',
            detail:
              'Desinências em -σι e a forma ἐστί recebem ν final antes de vogal (e frequentemente na pausa ou antes de consoante na Koiné): λέγουσι → λέγουσιν αὐτῷ.',
          },
          {
            title: 'Elisão e Crase',
            greekExample: 'δι’ αὐτοῦ · ἀπ’ αὐτῶν · κἀγώ (καὶ ἐγώ)',
            detail:
              'Elisão: vogal breve final cai antes de vogal (marcada por apóstrofo ʼ). Crase: fusão de duas palavras com coronis (espírito suave sobre a contração): κἀγώ = καὶ ἐγώ.',
          },
          {
            title: 'Mutações com σ e ι',
            greekExample: 'κ + σ = ξ (διώκω→διώξω) · π + σ = ψ (πέμπω→πέμψω) · τ/δ/θ + σ = σ (ἐλπίς→ἐλπίσι)',
            detail:
              'Labiais (π,β,φ)+σ=ψ; velares (κ,γ,χ)+σ=ξ; dentais (τ,δ,θ) caem antes de σ. Com ι: τ+ι→σ, κ/χ+ι→σσ/ττ (futuro de -ίζω: ἁγιάσω).',
          },
          {
            title: 'Unciais, Scriptio Continua e Numerais',
            greekExample: 'ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ · αʹ = 1 · ρκεʹ = 125',
            detail:
              'Manuscritos antigos (א, A, B) usam apenas maiúsculas, sem acentos nem espaços. A divisão em palavras exige reconhecer desinências! Numerais usam letras + keraia (ʹ): ςʹ/ϛʹ=6, ϙʹ=90, ϡʹ=900.',
          },
        ],
        interactiveType: 'alphabet',
        readingVerseIds: ['JHN.1.1', 'JHN.1.14'],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n1m2l3-1',
            question: 'Qual é o futuro de κηρύσσω / κηρυκ- (tema velar) ao adicionar -σ-?',
            options: ['κηρύσσω', 'κηρύξω', 'κηρύψω', 'κηρύτω'],
            correctIndex: 1,
            explanation: 'A velar κ combinada com σ produz ξ: κηρυκ + σω → κηρύξω ("proclamarei").',
          },
          {
            id: 'q-n1m2l3-2',
            question: 'O que significa a grafia "δι’ αὐτοῦ" em João 1:3?',
            options: [
              'Crase de δέ + αὐτοῦ',
              'Elisão da vogal final de διά antes de vogal inicial, marcada por apóstrofo',
              'Vocativo de διός',
              'Um numeral grego',
            ],
            correctIndex: 1,
            explanation: 'διά perde o α final diante de vogal: διὰ αὐτοῦ → δι’ αὐτοῦ (elisão).',
          },
          {
            id: 'q-n1m2l3-3',
            question: 'Como se lê a sequência uncial ΛΟΓΟΣΣΑΡΞΕΓΕΝΕΤΟ (Jo 1:14)?',
            options: [
              'λόγος σὰρξ ἐγένετο',
              'λόγοσ σαρξε γένετο',
              'λόγος σαρ ξέγενετο',
              'λόγον σὰρξ ἐγένετο',
            ],
            correctIndex: 0,
            explanation:
              'Nas unciais existe uma só forma de sigma (Σ), mesmo no fim da palavra. O leitor segmenta pelas desinências: ΛΟΓΟΣ (nominativo) + ΣΑΡΞ (predicado) + ΕΓΕΝΕΤΟ (verbo).',
          },
        ],
      },
    ],
  },
];

export const NIVEL_1: CurriculumLevel = {
  id: 'n1',
  number: 1,
  title: 'Fundamentos, Fonética e Ortografia',
  shortTitle: 'Fundamentos',
  subtitle: 'Nível 1 · Alfabeto, politónico estrito e leitura uncial',
  description:
    'Construa uma base inabalável: 24 letras, ditongos, espíritos, regras de acentuação, enclíticos, eufonia e primeiros passos na leitura de unciais em scriptio continua.',
  greekMotto: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
  greekMottoGloss: 'No princípio era o Verbo — Jo 1:1',
  modules: [expandLegacyModule(mod1, 'n1'), ...N1_EXTRA_MODULES],
  plannedLessonsTotal: 15,
};
