import { COURSE_MODULES, type CourseModule } from '../courseData';
import { expandLegacyModule } from './legacyQuizExpansion';
import { N2_PHASE13_MODULE } from './phase13Lessons';
import type { CurriculumLevel } from './types';

const mod2 = COURSE_MODULES.find((m) => m.id === 'mod2')!;

const N2_EXTRA_MODULES: CourseModule[] = [
  {
    id: 'n2-m2',
    levelId: 'n2',
    number: 2,
    title: 'Irregulares, Áticos e Acento Persistente',
    subtitle: 'Nível 2 · Módulo 2 · Exceções que mais aparecem no NT',
    description:
      'Substantivos irregulares de alta frequência (πατήρ, ἀνήρ, γυνή, υἱός, χείρ, πῦρ, ὕδωρ, ναῦς, βοῦς), declinação ática e regras de acento nominal.',
    release: '1.0.0',
    lessons: [
      {
        id: 'n2-m2-l1',
        moduleId: 'n2-m2',
        levelId: 'n2',
        code: '2.5',
        title: 'Acento Persistente vs. Acento Recessivo e Genitivos Oxytonos',
        durationMin: 12,
        summary:
          'Por que θεός mantém o acento na última (θεοῦ, θεῷ), enquanto λόγος o desloca conforme a desinência — e a regra do circunflexo no genitivo/dativo da 1ª declinação.',
        keyPoints: [
          {
            title: 'Substantivos têm acento persistente',
            greekExample: 'λόγος, λόγου, λόγῳ · θεός, θεοῦ, θεῷ',
            detail:
              'Diferente dos verbos finitos (acento recessivo: recua o máximo possível), o substantivo tenta manter o acento na mesma sílaba do nominativo singular, cedendo apenas às leis de limitação.',
          },
          {
            title: 'Oxítonos levam circunflexo no Gen./Dat.',
            greekExample: 'θεός → θεοῦ, θεῷ, θεῶν · ἀγάπη → ἀγάπης, ἀγάπῃ, ἀγαπῶν',
            detail:
              'Nos substantivos oxítonos da 1ª e 2ª declinações, o acento no Genitivo e Dativo (singular e plural) torna-se circunflexo.',
          },
          {
            title: '1ª Declinação: Gen. Pl. sempre -ῶν',
            greekExample: 'ἀγάπη → ἀγαπῶν · δόξα → δοξῶν',
            detail:
              'Na 1ª declinação o genitivo plural é SEMPRE perispômeno (-ῶν), mesmo que o nominativo tenha acento na penúltima (δόξα → δοξῶν), por contração histórica de -άων.',
          },
        ],
        interactiveType: 'nominal_table',
        vocabStrongs: ['G2316', 'G3056', 'G26', 'G1391'],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n2m2l1-1',
            question: 'Qual é a forma correta do genitivo singular de θεός?',
            options: ['θέου', 'θεοῦ', 'θεόυ', 'θεός'],
            correctIndex: 1,
            explanation:
              'θεός é oxítono da 2ª declinação: no genitivo e dativo o acento agudo final torna-se circunflexo (θεοῦ).',
          },
          {
            id: 'q-n2m2l1-2',
            question: 'Qual é o genitivo plural de δόξα ("glória")?',
            options: ['δόξων', 'δοξῶν', 'δοξάων', 'δόξαις'],
            correctIndex: 1,
            explanation:
              'Todo substantivo da 1ª declinação tem circunflexo no genitivo plural (-ῶν), por contração: δοξῶν.',
          },
          {
            id: 'q-n2m2l1-3',
            question: 'A principal diferença acentual entre substantivos e verbos finitos é que:',
            options: [
              'Verbos nunca têm acento circunflexo',
              'Substantivos têm acento persistente; verbos finitos têm acento recessivo',
              'Substantivos sempre mudam de acento no plural',
              'Não há diferença alguma',
            ],
            correctIndex: 1,
            explanation:
              'Verbo finito recua o acento o máximo que a lei permite (λύω → ἔλυον); substantivo tenta preservar a sílaba do nominativo.',
          },
        ],
      },
      {
        id: 'n2-m2-l2',
        moduleId: 'n2-m2',
        levelId: 'n2',
        code: '2.6',
        title: 'πατήρ, ἀνήρ, γυνή e Substantivos Irregulares do NT',
        durationMin: 15,
        summary:
          'Tabela mental dos substantivos irregulares indispensáveis: sincope da vogal temática (πατέρ- → πατρ-), temas que mudam (γυνή → γυναικ-) e formas híbridas.',
        keyPoints: [
          {
            title: 'Família -τήρ com síncope (πατήρ, μήτηρ, ἀνήρ)',
            greekExample: 'πατήρ, πατρός, πατρί, πατέρα, πάτερ · ἀνήρ, ἀνδρός, ἀνδρί, ἄνδρα, ἄνερ',
            detail:
              'No Gen./Dat. Sg. a vogal ε do tema cai (síncope): πατέρ- → πατρ-. ἀνήρ insere δ eufónico entre ν e ρ: ἀνδρός. O vocativo singular recua o acento: πάτερ, ἄνερ.',
          },
          {
            title: 'γυνή ("mulher") e χείρ ("mão")',
            greekExample: 'γυνή, γυναικός, γυναικί, γυναῖκα, γύναι · χείρ, χειρός, χειρί, χεῖρα',
            detail:
              'γυνή é acentuada na última no nom., mas recua nas demais formas com tema γυναικ-. χείρ leva circunflexo no acusativo χεῖρα (contração) e χερσί(ν) no dativo plural.',
          },
          {
            title: 'υἱός, πῦρ, ὕδωρ, ναῦς, βοῦς',
            greekExample: 'υἱοῦ / υἱέος · πυρός · ὕδατος · ναῦς, νηός · βοῦς, βοός',
            detail:
              'υἱός alterna entre paradigmas da 2ª e 3ª declinações na Koiné. πῦρ (neutro, "fogo") e ὕδωρ (neutro, "água", gen. ὕδατος) são de 3ª declinação. ναῦς ("navio") e βοῦς ("boi") seguem contrações antigas (Ac 27:41, Lc 13:15).',
          },
        ],
        interactiveType: 'nominal_table',
        syntaxCases: [
          {
            category: 'Vocativo sem artigo',
            greek: 'Πάτερ ἡμῶν ὁ ἐν τοῖς οὐρανοῖς',
            ref: 'Mt 6:9',
            translation: 'Pai nosso, que estás nos céus',
            exegeticalNote:
              'Πάτερ é vocativo singular de πατήρ: sem -ς final e com acento recessivo (πάτερ vs. nominativo πατήρ).',
          },
          {
            category: 'Dativo plural dental',
            greek: 'ἰδοὺ ἐν ταῖς χερσί μου',
            ref: 'Jo 20:25 (cf.)',
            translation: 'nas mãos',
            exegeticalNote:
              'χειρ- + -σι(ν) → χερσί(ν): o iota antes de σ desaparece compensatoriamente.',
          },
        ],
        vocabStrongs: ['G3962', 'G5207', 'G3686'],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n2m2l2-1',
            question: 'De qual lema é a forma "ἀνδρός"?',
            options: ['ἄνδραξ', 'ἀνήρ', 'ἄνθρωπος', 'ἀνήρτης'],
            correctIndex: 1,
            explanation:
              'ἀνδρός é o genitivo singular de ἀνήρ ("homem/marido"): tema ἀνερ-/ἀνρ- com δ epentético entre ν e ρ.',
          },
          {
            id: 'q-n2m2l2-2',
            question: 'Qual é o genitivo singular de γυνή ("mulher")?',
            options: ['γυνῆς', 'γυναικός', 'γυνής', 'γυναῖκας'],
            correctIndex: 1,
            explanation:
              'γυνή tem tema γυναικ- fora do nominativo/vocativo singular: γυνή, γυναικός, γυναικί, γυναῖκα.',
          },
          {
            id: 'q-n2m2l2-3',
            question: 'Qual é o genitivo de ὕδωρ ("água", Jo 4:10)?',
            options: ['ὕδωρος', 'ὕδατος', 'ὑδέου', 'ὕδατι'],
            correctIndex: 1,
            explanation:
              'ὕδωρ é substantivo neutro irregular da 3ª declinação com tema ὑδατ-: genitivo ὕδατος, dativo ὕδατι.',
          },
        ],
      },
      {
        id: 'n2-m2-l3',
        moduleId: 'n2-m2',
        levelId: 'n2',
        code: '2.7',
        title: 'Declinação Ática, Numerais e Comparativos',
        durationMin: 12,
        summary:
          'Formas áticas (λαός, ἱερόν vs. ναός), numerais declináveis (εἷς, δύο, τρεῖς, τέσσαρες) e graus comparativo/superlativo (-τερος/-τατος e -ίων/-ιστος).',
        keyPoints: [
          {
            title: 'Declinação Ática (-ως / -ων)',
            greekExample: 'λαός, λαοῦ, λαῷ, λαόν · νεώς (templo) · ἴλεως',
            detail:
              'Em vez de -ος/-ον, alguns substantivos mantêm ω em todas as desinências. No NT, λαός ("povo") já segue a 2ª declinação regular; ναός ("santuário") também, mas νεώς aparece em textos áticos/LXX.',
          },
          {
            title: 'Numerais 1–4 declináveis',
            greekExample: 'εἷς, μία, ἕν (ἑνός) · δύο / δυσί(ν) · τρεῖς, τρία (τριῶν) · τέσσαρες, τέσσαρα',
            detail:
              'εἷς segue a 3ª/1ª declinação com acento no genitivo ἑνός/μιᾶς; δύο é indeclinável exceto no dativo δυσί(ν). A partir de 5 (πέντε) até 199 são indeclináveis.',
          },
          {
            title: 'Comparativos em -ίων e Superlativos elativos',
            greekExample: 'μείζων (μεγάλου μ.) · κρείσσων / κρείττων · ἐλάχιστος (Ef 3:8)',
            detail:
              'Além de -τερος/-τατος, a Koiné usa fortemente comparativos irregulares em -(ί)ων, -(ι)ον (gen. -ονος): μείζων, ἐλάσσων, κρείττων, πλείων. O superlativo costuma ter valor elativo ("muito/máximo"): "menor que o mínimo" em Ef 3:8 (ἐλαχιστοτέρῳ, duplo grau!).',
          },
        ],
        interactiveType: 'nominal_table',
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n2m2l3-1',
            question: 'Qual forma significa "um/uma" no neutro nominativo/acusativo?',
            options: ['εἷς', 'μία', 'ἕν', 'μίαν'],
            correctIndex: 2,
            explanation: 'εἷς (masc.), μία (fem.), ἕν (neutro). Muito comum em "um só Deus" / "uma só fé" (μία πίστις).',
          },
          {
            id: 'q-n2m2l3-2',
            question: 'De qual adjetivo deriva o comparativo μείζων?',
            options: ['μέσος', 'μέγας', 'μακρός', 'μικρός'],
            correctIndex: 1,
            explanation:
              'μεγάλη (de μέγας, μεγάλη, μέγα) gera o comparativo irregular μείζων ("maior"), frequente em Mt 18:1 e Jo 14:12.',
          },
          {
            id: 'q-n2m2l3-3',
            question: 'Qual é a função do superlativo "elativo" em grego koiné?',
            options: [
              'Sempre compara apenas dois objetos',
              'Intensifica a qualidade sem comparação explícita ("muito grande", "altíssimo")',
              'Indica negação',
              'Só ocorre no Apocalipse',
            ],
            correctIndex: 1,
            explanation:
              'O superlativo elativo expressa grau muito elevado (ex.: ὁ Ὕψιστος = "o Altíssimo", título de Deus).',
          },
        ],
      },
    ],
  },
];

export const NIVEL_2: CurriculumLevel = {
  id: 'n2',
  number: 2,
  title: 'Morfologia Nominal Completa',
  shortTitle: 'Morfologia Nominal',
  subtitle: 'Nível 2 · Artigo, 3 declinações, pronomes, numerais e irregulares',
  description:
    'Domine todo o sistema de casos do grego: artigo definido, 1ª/2ª/3ª declinações, concordância adjetival, pronomes, acento persistente e substantivos irregulares.',
  greekMotto: 'καὶ θεὸς ἦν ὁ λόγος',
  greekMottoGloss: 'e o Verbo era Deus — Jo 1:1',
  modules: [expandLegacyModule(mod2, 'n2'), ...N2_EXTRA_MODULES, N2_PHASE13_MODULE],
  plannedLessonsTotal: 26,
};
