import { lazy } from 'react';
import type { GameDefinition, UpcomingGameInfo } from './types';

const ReadingGame = lazy(() => import('./ReadingGame'));
const WordSearchGame = lazy(() => import('./WordSearchGame'));
const WordOrderGame = lazy(() => import('./WordOrderGame'));
const MemoryGame = lazy(() => import('./MemoryGame'));
const BlitzGame = lazy(() => import('./BlitzGame'));
const RootsGame = lazy(() => import('./RootsGame'));
const HangmanGame = lazy(() => import('./HangmanGame'));
const DailyChallengeGame = lazy(() => import('./DailyChallengeGame'));
const WordOfTheDayGame = lazy(() => import('./WordOfTheDayGame'));
const UncialCircuitGame = lazy(() => import('./UncialCircuitGame'));
const DiphthongTrailGame = lazy(() => import('./DiphthongTrailGame'));
const FalseFriendsGame = lazy(() => import('./FalseFriendsGame'));
const LexisGame = lazy(() => import('./LexisGame'));
const IntruderGame = lazy(() => import('./IntruderGame'));
const ManuscriptRestorerGame = lazy(() => import('./ManuscriptRestorerGame'));
const OuvidoDoEscribaGame = lazy(() => import('./OuvidoDoEscribaGame'));
const CirurgiaVerbalGame = lazy(() => import('./CirurgiaVerbalGame'));
const ArquitetoParadigmasGame = lazy(() => import('./ArquitetoParadigmasGame'));
const SynapsisGame = lazy(() => import('./SynapsisGame'));
const RadarSemanticoGame = lazy(() => import('./RadarSemanticoGame'));

export const GAME_REGISTRY: GameDefinition[] = [
  {
    id: 'tinta',
    title: 'Tinta do Escriba',
    shortTitle: 'Tinta do Escriba',
    category: 'Vocabulário & Semântica',
    description:
      'Seis gotas de tinta no tintero. Descubra palavras de João 1, hapax legomena e os seus cartões SM-2 em risco — depois grafie em politónico para bónus.',
    recommendedLevel: 1,
    release: '1.0.0',
    accent: 'burgundy',
    component: HangmanGame,
  },
  {
    id: 'word_search',
    title: 'Caça-Palavras Morfológico',
    shortTitle: 'Caça-Palavras',
    category: 'Morfologia',
    description:
      'Receba a análise gramatical (ex.: Aoristo 1ª Sg. de λύω) e trace em linha reta a forma flexionada exata, preservando o sigma final ς.',
    recommendedLevel: 2,
    release: '1.0.0',
    accent: 'navy',
    component: WordSearchGame,
  },
  {
    id: 'word_order',
    title: 'Ordem das Palavras (SBLGNT)',
    shortTitle: 'Ordem SBLGNT',
    category: 'Sintaxe & Exegese',
    description:
      'Reconstrua cláusulas de Jo 1, Rm 8:1 e Ef 2:8 observando casos, artigos e a ênfase retórica da ordem grega.',
    recommendedLevel: 2,
    release: '1.0.0',
    accent: 'gold',
    component: WordOrderGame,
  },
  {
    id: 'memory',
    title: 'Memória Bíblica de Paradigmas',
    shortTitle: 'Memória Bíblica',
    category: 'Morfologia',
    description:
      'Pares Forma ↔ Análise Morfológica ou Lema ↔ Glosa. Treine reconhecimento instantâneo de desinências nominais e verbais.',
    recommendedLevel: 2,
    release: '1.0.0',
    accent: 'success',
    component: MemoryGame,
  },
  {
    id: 'blitz',
    title: 'Transliteração Relâmpago',
    shortTitle: 'Transliteração',
    category: 'Alfabeto & Fonética',
    description:
      'Modo teclado latino (arcade) ou modo Toque Fonético 4-botões para telemóvel: identifique letras, ditongos e palavras antes da base.',
    recommendedLevel: 1,
    release: '1.0.0',
    accent: 'navy',
    component: BlitzGame,
  },
  {
    id: 'roots',
    title: 'Detetive de Raízes (Strong)',
    shortTitle: 'Detetive de Raízes',
    category: 'Vocabulário & Semântica',
    description:
      'Dada uma raiz grega (γραφ-, πιστ-, σω-), selecione toda a família de palavras derivadas no NT sem cair nos falsos cognatos.',
    recommendedLevel: 3,
    release: '1.0.0',
    accent: 'burgundy',
    component: RootsGame,
  },
  {
    id: 'diario',
    title: 'Desafio Diário Koiné',
    shortTitle: 'Desafio Diário',
    category: 'Diário',
    description:
      'Sete perguntas inéditas por dia (fonética, morfologia, léxico e sintaxe), geradas offline por semente diária. Partilhe o resultado sem spoilers.',
    recommendedLevel: 1,
    release: '1.0.0',
    accent: 'gold',
    selfManaged: true,
    component: DailyChallengeGame,
  },
  {
    id: 'palavra-do-dia',
    title: 'Palavra do Dia (λόγος)',
    shortTitle: 'Palavra do Dia',
    category: 'Diário',
    description:
      'Um vocábulo do NT por dia com transliteração, definição exegética, áudio, ocorrência no corpus e revisão SM-2 imediata.',
    recommendedLevel: 1,
    release: '1.0.0',
    accent: 'gold',
    selfManaged: true,
    component: WordOfTheDayGame,
  },
  // --- Novos na v1.1.0 (6 jogos adicionais: 8 → 14 jogáveis) ---
  {
    id: 'a1',
    title: 'Circuito das 24 Letras & Unciais',
    shortTitle: 'Unciais & Papiros',
    category: 'Alfabeto & Fonética',
    description:
      'Alterne entre parear minúsculas↔unciais (incluindo σ/ς → Σ) e segmentar scriptio continua de versículos reais do NT sem espaços nem acentos.',
    recommendedLevel: 1,
    release: '1.1.0',
    accent: 'navy',
    component: UncialCircuitGame,
  },
  {
    id: 'a3',
    title: 'Trilha dos Ditongos',
    shortTitle: 'Trilha dos Ditongos',
    category: 'Alfabeto & Fonética',
    description:
      'Distinga ditongos próprios (αι, ει, ηυ), impróprios com iota subscrito (ᾳ, ῃ, ῳ) e diérese (αϊ, ωϋ) em palavras reais do SBLGNT.',
    recommendedLevel: 1,
    release: '1.1.0',
    accent: 'gold',
    component: DiphthongTrailGame,
  },
  {
    id: 'a4',
    title: 'Falsos Amigos Exegéticos',
    shortTitle: 'Falsos Amigos',
    category: 'Vocabulário & Semântica',
    description:
      'Desarme armadilhas clássico↔koiné↔português: μυστήριον, ἐξουσία/δύναμις, καινός/νέος, ἀγαπάω/φιλέω, σάρξ, πίστις, δικαιόω.',
    recommendedLevel: 3,
    release: '1.1.0',
    accent: 'burgundy',
    component: FalseFriendsGame,
  },
  {
    id: 'c1',
    title: 'Palavra do Manuscrito (Léxis)',
    shortTitle: 'Léxis Grego',
    category: 'Vocabulário & Semântica',
    description:
      'Deduza lemas reais do NT (4, 5 e 6 letras) em até 6 tentativas com pistas morfológicas, teclado grego integrado e ficha léxica no fim.',
    recommendedLevel: 2,
    release: '1.1.0',
    accent: 'gold',
    component: LexisGame,
  },
  {
    id: 'b2',
    title: 'Intruso Gramatical',
    shortTitle: 'Intruso Gramatical',
    category: 'Morfologia',
    description:
      'Quatro formas reais do NT: três partilham a análise, uma é intrusa. Inclui sincretismo do 2º aoristo (ἦλθον = 1ª sg. ou 3ª pl.) e homógrafas.',
    recommendedLevel: 2,
    release: '1.1.0',
    accent: 'burgundy',
    component: IntruderGame,
  },
  {
    id: 'd1',
    title: 'Restaurador de Manuscritos',
    shortTitle: 'Restaurador',
    category: 'Sintaxe & Exegese',
    description:
      'Restaure lacunas de papiros em 14 passagens reais de todo o NT escolhendo o artigo ou relativo exigido pela concordância e regência.',
    recommendedLevel: 3,
    release: '1.1.0',
    accent: 'success',
    component: ManuscriptRestorerGame,
  },
  // --- Novos na v1.2.0 "Bancada Exegética" (3 jogos adicionais: 14 → 17 jogáveis) ---
  {
    id: 'a2',
    title: 'Ouvido do Escriba (Ditado Cego)',
    shortTitle: 'Ouvido do Escriba',
    category: 'Alfabeto & Fonética',
    description:
      'Ditado por áudio TTS grego: a grafia fica oculta e só a regência e a concordância resolvem o itacismo (η/ῃ, α/ᾳ, ο/ω, ἡμῖν/ὑμῖν).',
    recommendedLevel: 2,
    release: '1.2',
    accent: 'gold',
    component: OuvidoDoEscribaGame,
  },
  {
    id: 'b1',
    title: 'Cirurgia Verbal',
    shortTitle: 'Cirurgia Verbal',
    category: 'Morfologia',
    description:
      'Opere tempo, voz e modo na mesa de cirurgia: aumento silábico/temporal, reduplicação, hastes de 2º aoristo e a armadilha do passivo em -θην.',
    recommendedLevel: 3,
    release: '1.2',
    accent: 'burgundy',
    component: CirurgiaVerbalGame,
  },
  {
    id: 'b3',
    title: 'Arquiteto de Paradigmas',
    shortTitle: 'Arquiteto de Paradigmas',
    category: 'Morfologia',
    description:
      'Reconstrua a pedra angular de tabelas reais das 3 declinações: λόγος, ἔργον, τιμή, ἀλήθεια, νεανίας, σῶμα, σάρξ, πόλις e βασιλεύς.',
    recommendedLevel: 2,
    release: '1.2',
    accent: 'navy',
    component: ArquitetoParadigmasGame,
  },
  // --- Novos na v1.3.0 "Synápsis & Semântica Viva" (2 jogos adicionais: 17 → 19 jogáveis) ---
  {
    id: 'c2',
    title: 'Campos Semânticos 4×4 (Synápsis)',
    shortTitle: 'Synápsis 4×4',
    category: 'Vocabulário & Semântica',
    description:
      '16 lemas do NT em 4 campos semânticos com armadilhas de sinonímia parcial (καιρός/χρόνος, ἔλεος/οἰκτιρμός, δύναμις/ἐξουσία) e notas exegéticas ao ligar.',
    recommendedLevel: 3,
    release: '1.3',
    accent: 'burgundy',
    component: SynapsisGame,
  },
  {
    id: 'c4',
    title: 'Radar Semântico',
    shortTitle: 'Radar Semântico',
    category: 'Vocabulário & Semântica',
    description:
      'Discirna o sentido contextual exato de σάρξ, κόσμος, πνεῦμα, ψυχή, πίστις, λόγος, παράκλητος, σῴζω e κρίνω em versículos reais do SBLGNT.',
    recommendedLevel: 3,
    release: '1.3',
    accent: 'navy',
    component: RadarSemanticoGame,
  },
  {
    id: 'leituras', title: 'Desafio de Leitura · Cartas', shortTitle: 'Desafio de Leitura',
    category: 'Sintaxe & Exegese', description: 'Questões contextualizadas de 1, 2 e 3 João, Judas, Filemom, 2 Pedro e 1 Pedro, com níveis, feedback e acesso aos trechos. Sessão sem XP nem alteração de cartões.',
    recommendedLevel: 2, release: '1.4', accent: 'gold', selfManaged: true, component: ReadingGame,
  },
];

export const UPCOMING_GAMES: UpcomingGameInfo[] = [
  { id: 'd2', title: 'Detetive de Concordância', category: 'Sintaxe & Exegese', release: '1.4', description: 'Neutro plural + verbo singular, constructio ad sensum e atração do relativo.' },
  { id: 'b4', title: 'Guardiões da Koiné (RPG 100 salas)', category: 'Morfologia', release: '1.4', description: 'Campanha em 100 salas: revisões SM-2 rendem azeite para a candeia e escudo.' },
  { id: 'e1', title: 'Crítico do Códice', category: 'Sintaxe & Exegese', release: '1.5', description: 'Avalie variantes reais (1Tm 3:16, Mc 16, Jo 7:53–8:11) por homoioteleuton/harmonização.' },
  { id: 'e2', title: 'Arquiteto do Discurso', category: 'Sintaxe & Exegese', release: '1.5', description: 'Trace arcos proposicionais e quiasmos em Fp 2, Ef 1 e Jo 1.' },
];

export function getGameById(id: string | undefined): GameDefinition | undefined {
  return GAME_REGISTRY.find((g) => g.id === id);
}
