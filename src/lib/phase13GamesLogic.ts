import type { SemanticField, SemanticItem, SemanticRadarRound, RadarSenseOption } from '../data/phase13GamesData';
import { seededRandom } from './greekGamesLogic';

export interface SynapsisTile extends SemanticItem {
  tileId: string;
  fieldId: string;
}

export interface SynapsisBoard {
  fields: SemanticField[];
  tiles: SynapsisTile[];
}

function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

export function fieldsConflict(a: SemanticField, b: SemanticField): boolean {
  if (a.id === b.id) return true;
  if (a.conflictsWith.includes(b.id) || b.conflictsWith.includes(a.id)) return true;
  const strongsA = new Set(a.items.map((i) => i.strongs));
  return b.items.some((i) => strongsA.has(i.strongs));
}

/**
 * Escolhe 4 campos mutuamente compatíveis (sem lemas repetidos nem raízes armadilha ambíguas)
 * e baralha os 16 azulejos de forma determinística por seed.
 */
export function buildSynapsisBoard(pool: readonly SemanticField[], seed: number): SynapsisBoard {
  const rand = seededRandom(seed);
  for (let attempt = 0; attempt < 40; attempt++) {
    const candidates = shuffle(pool, rand);
    const picked: SemanticField[] = [];
    for (const field of candidates) {
      if (picked.every((p) => !fieldsConflict(p, field))) picked.push(field);
      if (picked.length === 4) break;
    }
    if (picked.length === 4) {
      const ordered = [...picked].sort((a, b) => a.difficulty - b.difficulty || a.id.localeCompare(b.id));
      const rawTiles: SynapsisTile[] = ordered.flatMap((f) =>
        f.items.map((item, idx) => ({ ...item, fieldId: f.id, tileId: `${f.id}-${idx}` })),
      );
      return { fields: ordered, tiles: shuffle(rawTiles, rand) };
    }
  }
  throw new Error('Não foi possível montar um tabuleiro Synápsis 4×4 sem conflitos semânticos.');
}

export type SynapsisEval =
  | { status: 'incomplete' }
  | { status: 'exact'; field: SemanticField }
  | { status: 'one-away'; bestFieldId: string }
  | { status: 'miss' };

export function evaluateSynapsisSelection(
  selectedTileIds: readonly string[],
  board: SynapsisBoard,
): SynapsisEval {
  const unique = [...new Set(selectedTileIds)];
  if (unique.length !== 4) return { status: 'incomplete' };
  const counts = new Map<string, number>();
  for (const id of unique) {
    const tile = board.tiles.find((t) => t.tileId === id);
    if (!tile) return { status: 'miss' };
    counts.set(tile.fieldId, (counts.get(tile.fieldId) ?? 0) + 1);
  }
  for (const [fieldId, count] of counts) {
    if (count === 4) {
      const field = board.fields.find((f) => f.id === fieldId);
      if (field) return { status: 'exact', field };
    }
  }
  for (const [fieldId, count] of counts) {
    if (count === 3) return { status: 'one-away', bestFieldId: fieldId };
  }
  return { status: 'miss' };
}

/** Pontuação Synápsis: 80/campo (máx. 320) − 25/erro − 15/pista + 60 bónus perfeito (máx. 380). */
export function scoreSynapsis({
  solvedFields,
  mistakes,
  hintsUsed,
}: {
  solvedFields: number;
  mistakes: number;
  hintsUsed: number;
}): number {
  const base = Math.max(0, solvedFields) * 80;
  const penalty = Math.max(0, mistakes) * 25 + Math.max(0, hintsUsed) * 15;
  const perfectBonus = solvedFields === 4 && mistakes === 0 && hintsUsed === 0 ? 60 : 0;
  return Math.max(0, base - penalty + perfectBonus);
}

export interface RadarRoundView {
  round: SemanticRadarRound;
  /** Ordem baralhada dos IDs de sentidos para esta sessão. */
  optionIds: string[];
  options: RadarSenseOption[];
}

/**
 * Amostra rondas do Radar com variedade lexical (round-robin entre Strong distintos),
 * para não repetir o mesmo lema em rondas consecutivas, e baralha os 3 sentidos.
 */
export function buildRadarSession(
  pool: readonly SemanticRadarRound[],
  seed: number,
  count = 8,
  priorityStrongs: readonly string[] = [],
): RadarRoundView[] {
  const rand = seededRandom(seed);
  const priority = new Set(priorityStrongs);
  const byStrongs = new Map<string, SemanticRadarRound[]>();
  for (const r of shuffle(pool, rand)) {
    const list = byStrongs.get(r.strongs) ?? [];
    list.push(r);
    byStrongs.set(r.strongs, list);
  }
  const shuffledGroups = shuffle([...byStrongs.values()], rand);
  // Rematch: lemas errados na partida anterior entram primeiro, preservando o round-robin sem repetição seguida.
  const groups = priority.size
    ? [...shuffledGroups.filter((g) => priority.has(g[0]!.strongs)), ...shuffledGroups.filter((g) => !priority.has(g[0]!.strongs))]
    : shuffledGroups;
  const chosen: SemanticRadarRound[] = [];
  let idx = 0;
  while (chosen.length < count && groups.some((g) => g.length > 0) && idx < 200) {
    const group = groups[idx % groups.length]!;
    const next = group.shift();
    if (next) chosen.push(next);
    idx++;
    if (groups.every((g) => g.length === 0)) break;
  }

  return chosen.map((round) => {
    const optionIds = shuffle(round.options.map((o) => o.id), rand);
    return {
      round,
      optionIds,
      options: optionIds.map((id) => round.options.find((o) => o.id === id)!),
    };
  });
}

/** Pontos por ronda do Radar: 35 base + até 15 por sequência − 10 se pediu pista contextual. */
export function scoreRadarAnswer(correct: boolean, streakBefore: number, usedClue: boolean): number {
  if (!correct) return 0;
  const streakBonus = Math.min(15, streakBefore * 5);
  return Math.max(10, 35 + streakBonus - (usedClue ? 10 : 0));
}

/**
 * Reordena rondas de forma estável e determinística: as formas erradas na partida anterior
 * vêm primeiro ("Foco nos erros"), mantendo a amostragem por seed dentro de cada grupo.
 */
export function prioritizeRematch<T>(rounds: readonly T[], missedStrongs: readonly string[], getStrongs: (r: T) => string | undefined): {
  rounds: T[];
  rematchCount: number;
} {
  const missed = new Set(missedStrongs);
  if (missed.size === 0) return { rounds: [...rounds], rematchCount: 0 };
  const hit: T[] = [];
  const rest: T[] = [];
  for (const r of rounds) {
    const s = getStrongs(r);
    if (s && missed.has(s)) hit.push(r);
    else rest.push(r);
  }
  return { rounds: [...hit, ...rest], rematchCount: hit.length };
}
