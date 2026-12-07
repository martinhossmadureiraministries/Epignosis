import { COURSE_MODULES, type CourseModule } from '../courseData';
import { expandLegacyModule } from './legacyQuizExpansion';
import { N3_PHASE13_MODULE } from './phase13Lessons';
import type { CurriculumLevel } from './types';

const mod3 = COURSE_MODULES.find((m) => m.id === 'mod3')!;

const N3_EXTRA_MODULES: CourseModule[] = [
  {
    id: 'n3-m2',
    levelId: 'n3',
    number: 2,
    title: 'Partes Principais, Líquidos, Contratos e -μι',
    subtitle: 'Nível 3 · Módulo 2 · Morfologia verbal avançada',
    description:
      'As 6 partes principais, formação do tema de presente (líquidos/nasais, -ίζω, -σκω, -νυμι), verbos contratos, 2º aoristo passivo e verbos em -μι.',
    release: '1.0.0',
    lessons: [
      {
        id: 'n3-m2-l1',
        moduleId: 'n3-m2',
        levelId: 'n3',
        code: '3.5',
        title: 'As 6 Partes Principais e Verbos Supletivos',
        durationMin: 15,
        summary:
          'Por que decorar apenas o presente (λύω) não basta: as 6 partes principais revelam o tema real de cada tempo verbal e explicam formas aparentemente imprevisíveis.',
        keyPoints: [
          {
            title: 'As 6 colunas de λύω',
            greekExample: 'λύω · λύσω · ἔλυσα · λέλυκα · λέλυμαι · ἐλύθην',
            detail:
              '1º Presente at. | 2º Futuro at. | 3º Aoristo at. | 4º Perfeito at. | 5º Perfeito médio-pass. | 6º Aoristo pass. Todo verbo grego forma seus tempos a partir destas bases.',
          },
          {
            title: 'Supletivos: um lema, várias raízes',
            greekExample: 'ὁράω → ὄψομαι → εἶδον · λέγω → ἐρῶ → εἶπον · ἔρχομαι → ἐλεύσομαι → ἦλθον',
            detail:
              'Verbos de altíssima frequência combinam raízes diferentes para completar o paradigma. Reconhecer εἶδον como aoristo de ὁράω evita erros graves de tradução.',
          },
          {
            title: 'Aumento silábico vs. temporal vs. composição',
            greekExample: 'ἔλυον · ἤκουον (ἀκούω) · εἰσῆλθον (não *εἰσέλθον)',
            detail:
              'Em verbos compostos com preposição, o aumento entra DEPOIS da preposição (cuja vogal final frequentemente elide): ἀπο + λύω → ἀπέλυσα; εἰσ + ἔρχομαι → εἰσῆλθον.',
          },
        ],
        interactiveType: 'verbal_table',
        readingVerseIds: ['GAL.2.20', 'REV.1.8'],
        vocabStrongs: ['G2064', 'G3004', 'G1096'],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n3m2l1-1',
            question: 'A forma "ἦλθον" é o aoristo de qual verbo?',
            options: ['ἔχω', 'ἔρχομαι', 'λαμβάνω', 'λέγω'],
            correctIndex: 1,
            explanation:
              'ἔρχομαι é supletivo: futuro ἐλεύσομαι, aoristo ἦλθον (2º aoristo de raiz ἐλθ-), perfeito ἐλήλυθα.',
          },
          {
            id: 'q-n3m2l1-2',
            question: 'Onde se coloca o aumento no aoristo de ἀποστέλλω ("enviar")?',
            options: [
              'Antes da preposição: *ἠποστέλλω',
              'Depois da preposição, com elisão: ἀπέστειλα',
              'Não recebe aumento',
              'No final da palavra',
            ],
            correctIndex: 1,
            explanation:
              'A preposição mantém-se antes do aumento e perde sua vogal final: ἀπο + ἐ + στειλα → ἀπέστειλα.',
          },
          {
            id: 'q-n3m2l1-3',
            question: 'A 6ª parte principal (ἐλύθην) fornece o tema para quais tempos?',
            options: [
              'Presente e Imperfeito',
              'Futuro e Aoristo Ativos',
              'Aoristo Passivo e Futuro Passivo',
              'Perfeito Ativo',
            ],
            correctIndex: 2,
            explanation:
              'A 6ª parte (aoristo passivo em -θην) origina o aoristo passivo e o futuro passivo (λυθήσομαι).',
          },
        ],
      },
      {
        id: 'n3-m2-l2',
        moduleId: 'n3-m2',
        levelId: 'n3',
        code: '3.6',
        title: 'Verbos Contratos, Líquidos e Temas em -ίζω / -σκω',
        durationMin: 15,
        summary:
          'Contrações vocálicas no presente/imperfeito (-άω, -έω, -όω), futuros líquidos sem sigma (μένω → μενῶ) e sufixos de presente que somem no aoristo.',
        keyPoints: [
          {
            title: 'Tabela de contração vocálica',
            greekExample: 'ἀγαπάω → ἀγαπῶ · ποιέω → ποιῶ · πληρόω → πληρῶ',
            detail:
              'α + ε/ο → α; ε + ε → ει (ποιεῖς); ε + ο → ου (ποιοῦμεν); ο + ε/ο/ου → ου (πληροῖ / πληροῦμεν); vogal longa ou ditongo absorve o ε/ο final.',
          },
          {
            title: 'Contratos alongam a vogal fora do presente',
            greekExample: 'ἀγαπάω → ἀγαπήσω, ἠγάπησα · ποιέω → ποιήσω · πληρόω → πληρώσω',
            detail:
              'Antes de σ/κ/θ, α→η (exceto após ε,ι,ρ: ζάω→ζήσω; ἐάω→ἐάσω), ε→η, ο→ω.',
          },
          {
            title: 'Líquidos/nasais e sufixos ocultos',
            greekExample: 'μένω → μενῶ, ἔμεινα · κρίνω → κρινῶ, ἔκρινα · βαπτίζω (βαπτιδ-) → ἐβάπτισα',
            detail:
              'λ, μ, ν, ρ rejeitam σ no futuro/aoristo: usam futuro contrato em -ῶ e 1º aoristo com alongamento (ἔμεινα). Verbos em -ίζω têm tema dental (-ιδ-), em -σκω/-νυμι perdem o sufixo fora do presente (γινώσκω → ἔγνων).',
          },
        ],
        interactiveType: 'verbal_table',
        vocabStrongs: ['G25', 'G37', 'G2198', 'G2206'],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n3m2l2-1',
            question: 'Como se contrai "ποιέομεν" (1ª pl. presente de ποιέω)?',
            options: ['ποιεομέν', 'ποιοῦμεν', 'ποιεῖμεν', 'ποιώμεν'],
            correctIndex: 1,
            explanation: 'ε + ο contraem-se em ου (espúrio): ποιέομεν → ποιοῦμεν ("fazemos").',
          },
          {
            id: 'q-n3m2l2-2',
            question: 'Qual é o futuro ativo 3ª sg. de μένω ("permanecer", verbo nasal)?',
            options: ['μενσεῖ', 'μενεῖ', 'μένσει', 'μέμνηκε'],
            correctIndex: 1,
            explanation:
              'Consoantes líquidas/nasais não aceitam σ: o futuro tem ε contrato (μενέει → μενεῖ).',
          },
          {
            id: 'q-n3m2l2-3',
            question: 'O aoristo "ἔγνω" vem de qual presente?',
            options: ['γνωρίζω', 'γινώσκω', 'γίνομαι', 'γράφω'],
            correctIndex: 1,
            explanation:
              'γινώσκω forma o presente com infixo nasal + -σκω sobre a raiz γνο-: 2º aoristo ἔγνων (3ª sg. ἔγνω).',
          },
        ],
      },
      {
        id: 'n3-m2-l3',
        moduleId: 'n3-m2',
        levelId: 'n3',
        code: '3.7',
        title: 'Verbos em -μι, 2º Aoristo Passivo e οἶδα / ἕστηκα',
        durationMin: 16,
        summary:
          'Desinências primárias diretamente na raiz (-μι), reduplicação com ι, 2º aoristo passivo (-ην sem θ) e os perfeitos com sentido de presente.',
        keyPoints: [
          {
            title: 'Os 4 grandes verbos em -μι no NT',
            greekExample: 'δίδωμι · τίθημι · ἵστημι · ἀφίημι',
            detail:
              'No singular ativo do presente usam -μι, -ς, -σι(ν) sem vogal temática ο/ε. Reduplicam com ι: διδόωμι → δίδωμι; θη- → τίθημι; στη- → ἵστημι.',
          },
          {
            title: 'Aoristo radical de ἵστημι e γινώσκω',
            greekExample: 'ἔστην ("parei/estabeleci-me", intr.) vs. ἔστησα ("fiz parar", tr.)',
            detail:
              'ἵστημι tem 1º aoristo transitivo (ἔστησα) e 2º aoristo intransitivo (ἔστην). O perfeito ἕστηκα significa "estou de pé" (estado presente!).',
          },
          {
            title: '2º Aoristo Passivo sem θ',
            greekExample: 'γράφω → ἐγράφην · ἀποστέλλω → ἀπεστάλην · φαίνω → ἐφάνην',
            detail:
              'Nem todo aoristo passivo tem -θη-! Muitos verbos comuns usam apenas -ην + alteração vocálica da raiz (ἐγράφην = "foi escrito").',
          },
          {
            title: 'οἶδα ("eu sei")',
            greekExample: 'οἶδα, οἶδας, οἶδεν, οἴδαμεν · ᾔδειν ("sabia")',
            detail:
              'Perfeito sem reduplicação inicial aparente da raiz ϝιδ- ("ver") com valor de presente; seu mais-que-perfeito ᾔδειν funciona como imperfeito.',
          },
        ],
        interactiveType: 'verbal_table',
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n3m2l3-1',
            question: 'Qual é a diferença entre ἔστησα e ἔστην (de ἵστημι)?',
            options: [
              'Nenhuma: são sinônimos gráficos',
              'ἔστησα é transitivo ("pus/estabeleci"); ἔστην é intransitivo ("fiquei de pé/estabeleci-me")',
              'ἔστην é futuro',
              'ἔστησα é passivo',
            ],
            correctIndex: 1,
            explanation:
              'O 1º aoristo ἔστησα é causativo/transitivo; o 2º aoristo ἔστην é intransitivo (assim como o perfeito ἕστηκα = "estou de pé").',
          },
          {
            id: 'q-n3m2l3-2',
            question: 'Como se analisa "ἐγράφην" (de γράφω)?',
            options: [
              'Aoristo ativo 1ª sg.',
              '2º aoristo passivo indicativo 1ª sg.',
              'Imperfeito médio 1ª sg.',
              'Futuro passivo 1ª sg.',
            ],
            correctIndex: 1,
            explanation:
              'A desinência secundária -ν com vogal -η- e sem θ caracteriza o 2º aoristo passivo indicativo ("fui escrito / foi escrito").',
          },
          {
            id: 'q-n3m2l3-3',
            question: 'Que valor temporal tem "οἶδα" no grego do NT?',
            options: [
              'Futuro: "saberei"',
              'Presente: "eu sei" (embora morfologicamente seja perfeito)',
              'Aoristo: "soube ontem"',
              'Imperativo: "sabe!"',
            ],
            correctIndex: 1,
            explanation: 'οἶδα é um perfeito com sentido presente ("ter visto/compreendido" → "saber").',
          },
        ],
      },
    ],
  },
];

export const NIVEL_3: CurriculumLevel = {
  id: 'n3',
  number: 3,
  title: 'O Sistema Verbal Grego',
  shortTitle: 'Sistema Verbal',
  subtitle: 'Nível 3 · Aspecto, tempos, vozes, modos, contratos e -μι',
  description:
    'Do aspecto (imperfectivo, perfectivo, estativo) às 6 partes principais, verbos contratos, líquidos, -μι e supletivos: leia qualquer forma verbal do NT sem adivinhar.',
  greekMotto: 'Χριστῷ συνεσταύρωμαι',
  greekMottoGloss: 'Estou crucificado com Cristo — Gl 2:20',
  modules: [expandLegacyModule(mod3, 'n3'), ...N3_EXTRA_MODULES, N3_PHASE13_MODULE],
  plannedLessonsTotal: 32,
};
