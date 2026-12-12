import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpus from '../data/generated/ntCompactCorpus.json';
import type { CompactVerse } from './declension';
import { makeMemoryPairs, MEMORY_EXTRA_PAIRS, MEMORY_LEVEL_COUNT, type MemoryLevel, type MemoryMode } from './memoryLevels';
import { createMemoryDeck } from './greekGamesLogic';
import { MEMORY_PARADIGM_PAIRS } from '../data/gamesData';

test('memória oferece 4, 6 e 8 pares distintos em cada modo, com prioridade dos erros', () => {
  for (const level of ['orientado', 'padrao', 'desafio'] as MemoryLevel[]) for (const mode of ['analysis', 'gloss'] as MemoryMode[]) {
    for (let seed = 1; seed <= 30; seed++) {
      const pairs = makeMemoryPairs(mode, level, seed, ['G25']);
      assert.equal(pairs.length, MEMORY_LEVEL_COUNT[level]);
      assert.equal(new Set(pairs.map(p => p.pairId)).size, pairs.length);
      assert.equal(new Set(pairs.map(p => p.analysis.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt'))).size, pairs.length);
      assert.equal(new Set(pairs.map(p => p.greek.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('el'))).size, pairs.length);
      assert.equal(createMemoryDeck(pairs, seed).length, pairs.length * 2);
    }
  }
  assert.deepEqual(makeMemoryPairs('analysis', 'padrao', 25), MEMORY_PARADIGM_PAIRS);
  assert.equal(makeMemoryPairs('gloss', 'padrao', 11, ['G25'])[0]?.pairId, 'G25');
});

test('pares novos são formas atestadas e guardam a sua análise contextual', () => {
  const rows = corpus as unknown as CompactVerse[];
  for (const [verse, pair, code] of [[2, MEMORY_EXTRA_PAIRS[0]!, 'V-APO-3S'], [4, MEMORY_EXTRA_PAIRS[1]!, 'V-AMS-2P']] as const) {
    assert.ok(rows.find(r => r[0] === 61 && r[1] === 1 && r[2] === verse)?.[4].some(([form, , morph]) => form === pair.greek && morph === code));
  }
});
