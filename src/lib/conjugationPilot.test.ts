import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import type { CompactVerse } from './declension';
import { ACADEMY_LESSONS } from '../data/academy';
import { collectCorpusVerbForms } from './verbCorpus';
import { CONJUGATION_PILOT, PILOT_BY_WORKSHOP_MODEL, PILOT_INFO, matchPilotAttestation, pilotLessonFor } from './conjugationPilot';
import { VERB_MODELS, VERB_PERSONS } from './verbWorkshop';
const corpus = corpusJson as unknown as CompactVerse[];

test('protótipo é limitado a verbos e recortes explícitos, sem declarar revisão concluída', () => {
  assert.equal(CONJUGATION_PILOT.schemaVersion, 1);
  assert.equal(CONJUGATION_PILOT.source.status, 'em_revisao');
  assert.equal(CONJUGATION_PILOT.source.version, '3.2.1');
  assert.deepEqual(CONJUGATION_PILOT.verbs.map((verb) => verb.strongs), ['G3089', 'G25', 'G2983', 'G1510', 'G2064', 'G2192', 'G4100', 'G3004', 'G4160', 'G3306', 'G1096']);
  assert.equal(CONJUGATION_PILOT.verbs.reduce((n, verb) => n + verb.paradigms.length, 0), 36);
  for (const verb of CONJUGATION_PILOT.verbs) {
    assert.ok(PILOT_INFO[verb.strongs]);
    assert.equal(new Set(verb.paradigms.map((p) => p.group)).size, verb.paradigms.length);
    for (const paradigm of verb.paradigms) {
      assert.ok(ACADEMY_LESSONS.some((lesson) => lesson.id === pilotLessonFor(verb.strongs, paradigm.group)));
      for (const person of VERB_PERSONS) {
        assert.ok(Array.isArray(paradigm.cells[person]));
        for (const item of paradigm.cells[person]) {
          assert.ok(item.form);
          assert.equal(item.form, item.form.normalize('NFC'));
          assert.ok(['generated', 'override'].includes(item.origin));
          assert.ok(!/[(){}]/.test(item.form));
        }
      }
    }
    for (const anchor of PILOT_INFO[verb.strongs]!.anchors) assert.ok(verb.paradigms.find((p) => p.group === anchor.group)?.cells[anchor.person].length);
  }
  assert.equal(CONJUGATION_PILOT.verbs.find((v) => v.strongs === 'G2064')!.paradigms.some((p) => p.group === 'PAI'), false);
});

test('formas e ambiguidade não são substituídas por regras de suposição universal', () => {
  const verb = CONJUGATION_PILOT.verbs.find((v) => v.strongs === 'G2983')!;
  const aorist = verb.paradigms.find((p) => p.group === 'AAI')!;
  assert.ok(aorist.cells['1S'].some((f) => f.form === 'ἔλαβον'));
  assert.ok(aorist.cells['3P'].some((f) => f.form === 'ἔλαβον'));
  assert.ok(aorist.cells['3S'].some((f) => f.form === 'ἔλαβε'));
  assert.ok(aorist.cells['3S'].some((f) => f.form === 'ἔλαβεν'));
  const eimi = CONJUGATION_PILOT.verbs.find((v) => v.strongs === 'G1510')!;
  assert.ok(eimi.paradigms.find((p) => p.group === 'PAI')!.cells['2S'].some((f) => f.form === 'εἶ' && f.origin === 'override'));
});

test('comparação só marca a grafia e análise exatas, sem confundir pessoas ou acentos', () => {
  const forms = collectCorpusVerbForms('G2983', corpus);
  assert.equal(matchPilotAttestation('ἔλαβον', 'AAI', '1S', forms)[0]?.morphCode, 'V-AAI-1S');
  assert.equal(matchPilotAttestation('ἔλαβον', 'AAI', '3P', forms)[0]?.morphCode, 'V-AAI-3P');
  assert.equal(matchPilotAttestation('ἔλαβον', 'AAI', '2S', forms).length, 0);
  assert.equal(matchPilotAttestation('ελαβον', 'AAI', '1S', forms).length, 0);
  assert.equal(matchPilotAttestation('ἔλαβον', 'PAI', '1S', forms).length, 0);
});

test('cada ligação da Academia seleciona recorte real, sem alterar as lições', () => {
  for (const model of VERB_MODELS) {
    const target = PILOT_BY_WORKSHOP_MODEL[model.id]; assert.ok(target);
    const verb = CONJUGATION_PILOT.verbs.find((item) => item.strongs === target.strongs); assert.ok(verb);
    assert.ok(verb.paradigms.some((p) => p.group === target.group));
  }
});

test('quatro novos verbos mantêm a correspondência com os recortes e lições pertinentes', () => {
  const byStrong = (strong: string) => CONJUGATION_PILOT.verbs.find((v) => v.strongs === strong)!;
  const forms = (strong: string, group: string, person: '1S' | '1P' | '3P') => byStrong(strong).paradigms.find((p) => p.group === group)!.cells[person].map((item) => item.form);
  assert.ok(forms('G2192', 'PAI', '1P').includes('ἔχομεν'));
  assert.ok(forms('G2192', 'IAI', '1S').includes('εἶχον'));
  assert.ok(forms('G2192', 'IAI', '3P').includes('εἶχον'));
  assert.ok(forms('G4100', 'AAI', '1S').includes('ἐπίστευσα'));
  assert.ok(forms('G3004', 'AAI', '1S').includes('εἶπον'));
  assert.ok(forms('G4160', 'PAI', '1S').includes('ποιῶ'));
  assert.equal(pilotLessonFor('G3004', 'AAI'), 'gr201-u1-l5');
  assert.equal(pilotLessonFor('G2192', 'AAI'), 'gr201-u1-l5');
  assert.equal(pilotLessonFor('G4100', 'AAI'), 'gr201-u1-l4');
});


test('μένω inclui apenas os recortes selecionados e liga o futuro à lição correspondente', () => {
  const verb = CONJUGATION_PILOT.verbs.find((item) => item.strongs === 'G3306')!;
  assert.deepEqual(verb.paradigms.map((item) => item.group), ['PAI', 'FAI', 'AAI']);
  assert.ok(verb.paradigms.find((item) => item.group === 'FAI')!.cells['2P'].some((item) => item.form === 'μενεῖτε'));
  assert.ok(verb.paradigms.find((item) => item.group === 'AAI')!.cells['3S'].some((item) => item.form === 'ἔμεινεν'));
  assert.equal(pilotLessonFor('G3306', 'FAI'), 'gr201-u1-l3');
  assert.ok(matchPilotAttestation('μενεῖτε', 'FAI', '2P', collectCorpusVerbForms('G3306', corpus)).length > 0);
  assert.ok(corpus.some((row) => row[0] === 43 && row[1] === 15 && row[2] === 10 && row[4].some(([form, strong, code]) => form === 'μενεῖτε' && strong === 3306 && code === 'V-FAI-2P')));
});


test('γίνομαι não é expandido automaticamente a recortes ativos', () => {
  const verb = CONJUGATION_PILOT.verbs.find((item) => item.strongs === 'G1096')!;
  assert.deepEqual(verb.paradigms.map((item) => item.group), ['PMI', 'AMI']);
  assert.ok(verb.paradigms.find((item) => item.group === 'PMI')!.cells['3S'].some((item) => item.form === 'γίνεται'));
  assert.ok(verb.paradigms.find((item) => item.group === 'AMI')!.cells['3S'].some((item) => item.form === 'ἐγένετο'));
  assert.equal(pilotLessonFor('G1096', 'PMI'), 'gr201-u1-l6');
  assert.equal(pilotLessonFor('G1096', 'AMI'), 'gr201-u1-l9');
  for (const [form, group] of [['γίνεται', 'PMI'], ['ἐγένετο', 'AMI']]) assert.ok(matchPilotAttestation(form!, group!, '3S', collectCorpusVerbForms('G1096', corpus)).length > 0);
});
