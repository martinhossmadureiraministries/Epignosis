import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAME_GUIDES } from '../games/gameGuide';
import { GAME_REGISTRY } from '../games/registry';

test('todos os jogos têm instruções, dica e indicação de progresso', () => {
  assert.deepEqual(Object.keys(GAME_GUIDES).sort(), GAME_REGISTRY.map(game => game.id).sort());
  for (const game of GAME_REGISTRY) {
    const guide = GAME_GUIDES[game.id]!;
    assert.ok(guide.steps.length >= 2 && guide.steps.every(step => step.length > 20));
    assert.ok(guide.tip.length > 20 && guide.progress.length > 20);
  }
});
