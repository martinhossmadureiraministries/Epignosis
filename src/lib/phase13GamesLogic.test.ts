import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SEMANTIC_FIELDS, SEMANTIC_RADAR_ROUNDS } from '../data/phase13GamesData';
import { CURATED_LEXICON } from '../data/curatedLexicon';
import {
  buildRadarSession,
  buildSynapsisBoard,
  evaluateSynapsisSelection,
  fieldsConflict,
  prioritizeRematch,
  scoreRadarAnswer,
  scoreSynapsis,
} from './phase13GamesLogic';

const strongsIndexRaw = JSON.parse(readFileSync('src/data/generated/strongsIndex.json', 'utf8')) as
  | Record<string, unknown>
  | Array<Record<string, unknown>>;
const knownStrongs = new Set<string>([
  ...CURATED_LEXICON.map((e) => e.strongs),
  ...(Array.isArray(strongsIndexRaw)
    ? strongsIndexRaw.map((e) => String(e.strongs ?? e.s ?? ''))
    : Object.keys(strongsIndexRaw)),
]);

test('Dados v1.3: 12 campos Synápsis com Strong reais, lemas em NFC e sem auto-conflitos', () => {
  assert.equal(SEMANTIC_FIELDS.length, 12);
  const seenFields = new Set<string>();
  for (const f of SEMANTIC_FIELDS) {
    assert.ok(!seenFields.has(f.id), `Campo único: ${f.id}`);
    seenFields.add(f.id);
    assert.equal(f.items.length, 4);
    assert.equal(fieldsConflict(f, f), true);
    const strongs = new Set(f.items.map((i) => i.strongs));
    assert.equal(strongs.size, 4, `4 Strong distintos em ${f.id}`);
    for (const item of f.items) {
      assert.equal(item.lemma, item.lemma.normalize('NFC'));
      assert.match(item.strongs, /^G\d+$/);
      assert.ok(knownStrongs.has(item.strongs), `Strong ${item.strongs} (${item.lemma}) existe no índice NT`);
    }
    for (const c of f.conflictsWith) {
      assert.ok(SEMANTIC_FIELDS.some((x) => x.id === c), `Conflito ${c} existe`);
    }
  }
});

test('buildSynapsisBoard gera 4 campos sem conflitos e 16 azulejos únicos em 60 seeds diferentes', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const board = buildSynapsisBoard(SEMANTIC_FIELDS, seed * 97);
    assert.equal(board.fields.length, 4);
    assert.equal(board.tiles.length, 16);
    assert.equal(new Set(board.tiles.map((t) => t.tileId)).size, 16);
    assert.equal(new Set(board.tiles.map((t) => t.strongs)).size, 16, `Sem Strong repetido (seed ${seed})`);
    for (let i = 0; i < board.fields.length; i++) {
      for (let j = i + 1; j < board.fields.length; j++) {
        assert.equal(fieldsConflict(board.fields[i]!, board.fields[j]!), false, `Sem conflito seed ${seed}`);
      }
    }
    // Determinismo
    const again = buildSynapsisBoard(SEMANTIC_FIELDS, seed * 97);
    assert.deepEqual(again.tiles.map((t) => t.tileId), board.tiles.map((t) => t.tileId));
  }
});

test('evaluateSynapsisSelection distingue incompleto, exato, «falta 1» e erro disperso', () => {
  const board = buildSynapsisBoard(SEMANTIC_FIELDS, 42);
  const f0 = board.fields[0]!;
  const f1 = board.fields[1]!;
  const f2 = board.fields[2]!;
  const t0 = board.tiles.filter((t) => t.fieldId === f0.id);
  const t1 = board.tiles.filter((t) => t.fieldId === f1.id);
  const t2 = board.tiles.filter((t) => t.fieldId === f2.id);

  assert.equal(evaluateSynapsisSelection(t0.slice(0, 3).map((t) => t.tileId), board).status, 'incomplete');
  const exact = evaluateSynapsisSelection(t0.map((t) => t.tileId), board);
  assert.equal(exact.status, 'exact');
  if (exact.status === 'exact') assert.equal(exact.field.id, f0.id);

  const oneAway = evaluateSynapsisSelection([...t0.slice(0, 3), t1[0]!].map((t) => t.tileId), board);
  assert.deepEqual(oneAway, { status: 'one-away', bestFieldId: f0.id });

  const dispersed = evaluateSynapsisSelection([t0[0]!, t0[1]!, t1[0]!, t2[0]!].map((t) => t.tileId), board);
  assert.equal(dispersed.status, 'miss');

  assert.equal(scoreSynapsis({ solvedFields: 4, mistakes: 0, hintsUsed: 0 }), 380);
  assert.equal(scoreSynapsis({ solvedFields: 4, mistakes: 2, hintsUsed: 1 }), 255);
  assert.equal(scoreSynapsis({ solvedFields: 0, mistakes: 4, hintsUsed: 0 }), 0);
});

test('Radar Semântico: Strong válidos, targetForm presente no SBLGNT, variedade lexical e pontuação com pista', () => {
  assert.ok(SEMANTIC_RADAR_ROUNDS.length >= 20);
  for (const r of SEMANTIC_RADAR_ROUNDS) {
    assert.equal(r.lemma, r.lemma.normalize('NFC'));
    assert.equal(r.greekText, r.greekText.normalize('NFC'), `SBLGNT NFC em ${r.id}`);
    assert.ok(r.greekText.includes(r.targetForm), `${r.id}: targetForm ${r.targetForm} está no texto grego`);
    const occurrences = r.greekText.split(r.targetForm).length - 1;
    assert.ok(occurrences >= (r.occurrence ?? 1), `${r.id}: ocorrência ${r.occurrence ?? 1} existe (${occurrences})`);
    assert.equal(r.options.length, 3);
    assert.equal(new Set(r.options.map((o) => o.id)).size, 3);
    assert.ok(r.options.some((o) => o.id === r.correctId), `${r.id}: correctId válido`);
    assert.ok(knownStrongs.has(r.strongs), `${r.id}: Strong ${r.strongs} existe`);
  }

  for (let seed = 1; seed <= 30; seed++) {
    const session = buildRadarSession(SEMANTIC_RADAR_ROUNDS, seed * 13, 8);
    assert.equal(session.length, 8);
    for (let i = 1; i < session.length; i++) {
      assert.notEqual(session[i]!.round.strongs, session[i - 1]!.round.strongs, `Sem lema repetido seguido (seed ${seed})`);
    }
    for (const view of session) {
      assert.equal(view.options.length, 3);
      assert.deepEqual(new Set(view.optionIds), new Set(view.round.options.map((o) => o.id)));
    }
  }

  assert.equal(scoreRadarAnswer(true, 0, false), 35);
  assert.equal(scoreRadarAnswer(true, 4, false), 50);
  assert.equal(scoreRadarAnswer(true, 4, true), 40);
  assert.equal(scoreRadarAnswer(false, 5, false), 0);
});

test('Rematch v1.3: Radar dá prioridade aos lemas errados sem repetir Strong seguido; prioritizeRematch é estável', () => {
  const session = buildRadarSession(SEMANTIC_RADAR_ROUNDS, 777, 8, ['G3056', 'G2919']);
  assert.ok(['G3056', 'G2919'].includes(session[0]!.round.strongs));
  assert.ok(['G3056', 'G2919'].includes(session[1]!.round.strongs));
  for (let i = 1; i < session.length; i++) {
    assert.notEqual(session[i]!.round.strongs, session[i - 1]!.round.strongs);
  }

  const sample = [
    { id: 'a', strongs: 'G1' },
    { id: 'b', strongs: 'G2' },
    { id: 'c', strongs: 'G3' },
    { id: 'd' },
  ];
  const prio = prioritizeRematch(sample, ['G3', 'G1'], (r) => r.strongs);
  assert.deepEqual(prio.rounds.map((r) => r.id), ['a', 'c', 'b', 'd']);
  assert.equal(prio.rematchCount, 2);
  assert.equal(prioritizeRematch(sample, [], (r) => r.strongs).rematchCount, 0);
});
