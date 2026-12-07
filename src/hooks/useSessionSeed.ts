import { useState } from 'react';
import { useProgress } from './useProgress';
import { hashStringSeed } from '../lib/expandedGamesLogic';

/**
 * Semente de sessão 100% pura (compatível com React Compiler / react-hooks/purity):
 * deriva do progresso real do utilizador (partidas jogadas + XP acumulado) no momento do mount.
 * Estável durante toda a partida e diferente na partida seguinte.
 */
export function useSessionSeed(gameId: string): number {
  const { snapshot } = useProgress();
  const [seed] = useState(() => {
    const plays = snapshot.gameStats[gameId]?.plays ?? 0;
    return hashStringSeed(`${gameId}:${plays}:${snapshot.xpTotal}`);
  });
  return seed;
}
