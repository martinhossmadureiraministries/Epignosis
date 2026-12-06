import { lazy } from 'react';
import type { GameDefinition, UpcomingGameInfo } from './types';

const WordSearchGame = lazy(() => import('./WordSearchGame'));
const WordOrderGame = lazy(() => import('./WordOrderGame'));
const MemoryGame = lazy(() => import('./MemoryGame'));
const BlitzGame = lazy(() => import('./BlitzGame'));
const RootsGame = lazy(() => import('./RootsGame'));
const HangmanGame = lazy(() => import('./HangmanGame'));
const DailyChallengeGame = lazy(() => import('./DailyChallengeGame'));
const WordOfTheDayGame = lazy(() => import('./WordOfTheDayGame'));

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
];

export const UPCOMING_GAMES: UpcomingGameInfo[] = [
  { id: 'a1', title: 'Circuito das 24 Letras & Unciais', category: 'Alfabeto & Fonética', release: '1.1', description: 'Pareamento minúscula↔uncial e segmentação de scriptio continua.' },
  { id: 'a3', title: 'Trilha dos Ditongos', category: 'Alfabeto & Fonética', release: '1.1', description: 'Caminho BFS por ditongos próprios/impróprios (ᾳ, ῃ, ῳ) e diérese.' },
  { id: 'a4', title: 'Falsos Amigos', category: 'Vocabulário & Semântica', release: '1.1', description: 'Armadilhas clássico↔koiné↔português (μυστήριον, ἐξουσία, νέος/καινός).' },
  { id: 'c1', title: 'Palavra do Manuscrito (Léxis)', category: 'Vocabulário & Semântica', release: '1.1', description: 'Deduzir vocábulos reais do NT em até 6 tentativas com pistas morfológicas.' },
  { id: 'a2', title: 'Ouvido do Escriba (Ditado Cego)', category: 'Alfabeto & Fonética', release: '1.2', description: 'Ditado por áudio: contexto e glosa resolvem o iotacismo (η/ι/ει).' },
  { id: 'b1', title: 'Cirurgia Verbal', category: 'Morfologia', release: '1.2', description: 'Transforme tempo/voz/modo operando aumento, reduplicação e desinência.' },
  { id: 'b2', title: 'Intruso Gramatical', category: 'Morfologia', release: '1.2', description: 'Encontre a forma que não pertence ao paradigma (aceita sincretismo ἔλυον).' },
  { id: 'b3', title: 'Arquiteto de Paradigmas', category: 'Morfologia', release: '1.2', description: 'Reconstrua tabelas inteiras das 3 declinações e 6 partes principais.' },
  { id: 'c2', title: 'Campos Semânticos 4×4 (Synápsis)', category: 'Vocabulário & Semântica', release: '1.3', description: '16 palavras em 4 campos lexicais com armadilhas de sinonímia parcial.' },
  { id: 'c4', title: 'Radar Semântico', category: 'Vocabulário & Semântica', release: '1.3', description: 'Posicione usos de λόγος, σάρξ, πίστις e πνεῦμα no espectro contextual.' },
  { id: 'd1', title: 'Restaurador de Manuscritos', category: 'Sintaxe & Exegese', release: '1.4', description: 'Preencha lacunas de papiros com o artigo/partícula exigido pela concordância.' },
  { id: 'd2', title: 'Detetive de Concordância', category: 'Sintaxe & Exegese', release: '1.4', description: 'Neutro plural + verbo singular, constructio ad sensum e atração do relativo.' },
  { id: 'b4', title: 'Guardiões da Koiné (RPG 100 salas)', category: 'Morfologia', release: '1.4', description: 'Campanha em 100 salas: revisões SM-2 rendem azeite para a candeia e escudo.' },
  { id: 'e1', title: 'Crítico do Códice', category: 'Sintaxe & Exegese', release: '1.5', description: 'Avalie variantes reais (1Tm 3:16, Mc 16, Jo 7:53–8:11) por homoioteleuton/harmonização.' },
  { id: 'e2', title: 'Arquiteto do Discurso', category: 'Sintaxe & Exegese', release: '1.5', description: 'Trace arcos proposicionais e quiasmos em Fp 2, Ef 1 e Jo 1.' },
];

export function getGameById(id: string | undefined): GameDefinition | undefined {
  return GAME_REGISTRY.find((g) => g.id === id);
}
