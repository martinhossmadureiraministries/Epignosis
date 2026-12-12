import type { ComponentType, LazyExoticComponent } from 'react';

export interface GameMistake {
  strongs?: string;
  prompt: string;
  /** Competência pedagógica (`StudyTopic` em lessonRemediation) detetada na ronda. */
  topic?: string;
}

export interface GameComponentProps {
  /** Chamado UMA vez no fim da partida com a pontuação final e erros (para alimentar SM-2). */
  onFinish: (score: number, mistakes?: GameMistake[]) => void;
  /** Pausa externa (app em background / navegação). */
  paused?: boolean;
}

export type GameCategory = 'Alfabeto & Fonética' | 'Morfologia' | 'Vocabulário & Semântica' | 'Sintaxe & Exegese' | 'Diário';

export interface GameDefinition {
  id: string;
  title: string;
  shortTitle: string;
  category: GameCategory;
  description: string;
  recommendedLevel: 1 | 2 | 3 | 4 | 5;
  release: '1.0.0' | '1.1.0' | '1.1' | '1.2' | '1.3' | '1.4' | '1.5';
  accent: 'burgundy' | 'gold' | 'navy' | 'success';
  /** Se true, o jogo gere o seu resultado (por exemplo, desafio diário ou prática sem gravação); caso contrário o runner regista a partida. */
  selfManaged?: boolean;
  component: LazyExoticComponent<ComponentType<GameComponentProps>>;
}

export interface UpcomingGameInfo {
  id: string;
  title: string;
  category: GameCategory;
  release: '1.1' | '1.2' | '1.3' | '1.4' | '1.5';
  description: string;
}
