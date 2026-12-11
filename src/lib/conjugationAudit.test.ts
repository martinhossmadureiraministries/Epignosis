import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import type { CompactVerse } from './declension';
import { CONJUGATION_PILOT } from './conjugationPilot';
import { auditPilotCorpus } from './conjugationAudit';
const corpus = corpusJson as unknown as CompactVerse[];

test('auditoria distingue pares gerados e observados, mantendo a ambiguidade por pessoa', () => {
  const rows = auditPilotCorpus(CONJUGATION_PILOT.verbs, corpus);
  assert.equal(rows.length, 36);
  assert.equal(rows.reduce((n, row) => n + row.generatedVariants, 0), 261);
  assert.equal(rows.reduce((n, row) => n + row.generatedMatched, 0), 168);
  assert.equal(rows.reduce((n, row) => n + row.observedVariants, 0), 234);
  assert.equal(rows.reduce((n, row) => n + row.observedMatched, 0), 197);
  const ginomai = rows.find((row) => row.strongs === 'G1096' && row.group === 'PMI')!;
  assert.equal(ginomai.observedCells, 1);
  assert.equal(ginomai.generatedMatched, 1);
  const lambano = rows.find((row) => row.strongs === 'G2983' && row.group === 'AAI')!;
  assert.equal(lambano.generatedMatched, 7);
  assert.equal(lambano.observedCells, 6);
  const echo = rows.find((row) => row.strongs === 'G2192' && row.group === 'IAI')!;
  assert.equal(echo.generatedCells, 6);
  assert.equal(echo.observedCells, 6);
  assert.ok(echo.observedVariants >= echo.observedMatched);
  for (const row of rows) {
    assert.equal(row.unmatchedGenerated.length, row.generatedVariants - row.generatedMatched);
    assert.equal(row.unmatchedObserved.length, row.observedVariants - row.observedMatched);
  }
});

test('auditoria sem corpus não conclui que uma forma é impossível', () => {
  const verb = CONJUGATION_PILOT.verbs.find((item) => item.strongs === 'G2983')!;
  const rows = auditPilotCorpus([verb], []);
  assert.ok(rows.every((row) => row.observedVariants === 0 && row.generatedMatched === 0));
  assert.ok(rows.some((row) => row.unmatchedGenerated.some((text) => text.includes('ἔλαβον'))));
});
