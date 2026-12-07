import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GREEK_ALPHABET } from '../data/courseData';
import {
  DIPHTHONG_TRAIL_ROUNDS,
  FALSE_FRIENDS_ROUNDS,
  INTRUDER_ROUNDS,
  SCRIPTIO_CONTINUA_ROUNDS,
} from '../data/expandedGamesData';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import gamePackJson from '../data/generated/ntGamePack.json';
import strongsJson from '../data/generated/strongsIndex.json';
import { GAME_REGISTRY, UPCOMING_GAMES } from '../games/registry';
import { generateDailyChallenge } from './dailyChallengeEngine';
import {
  buildUncialOptions,
  evaluateLexisGuess,
  evaluateScriptioContinua,
  getTrueBreakIndices,
  hashStringSeed,
  mergeLexisKeyboardStates,
  normalizeLexisLetters,
  sampleDeterministic,
  scoreLexisWin,
  splitWordAroundCluster,
  toUncialScriptio,
} from './expandedGamesLogic';

type CompactVerse = [number, number, number, string, Array<[string, number, string]>, 0 | 1];
const CORPUS = corpusJson as unknown as CompactVerse[];
const STRONGS = strongsJson as unknown as Record<string, { p: string; l: string }>;

// Mapa surface → Set de "posCode|morphCode|lemma" reais observados no SBLGNT
const NT_FORMS = new Map<string, Set<string>>();
for (const row of CORPUS) {
  for (const [surf, sNum, mc] of row[4]) {
    const key = surf.normalize('NFC');
    if (!NT_FORMS.has(key)) NT_FORMS.set(key, new Set());
    NT_FORMS.get(key)!.add(`${STRONGS[`G${sNum}`]!.p}|${mc}|${STRONGS[`G${sNum}`]!.l}`);
  }
}

test('toUncialScriptio remove acentos/espíritos, unifica σ/ς → Σ e junta sem espaços', () => {
  assert.equal(toUncialScriptio(['Ἐν', 'ἀρχῇ', 'ἦν', 'ὁ', 'λόγος']), 'ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ');
  assert.equal(toUncialScriptio(['Καὶ', 'ὁ', 'λόγος', 'σὰρξ', 'ἐγένετο']), 'ΚΑΙΟΛΟΓΟΣΣΑΡΞΕΓΕΝΕΤΟ');
  for (const sc of SCRIPTIO_CONTINUA_ROUNDS) {
    const uncial = toUncialScriptio(sc.words);
    const lens = sc.words.map((w) => normalizeLexisLetters(w).length);
    assert.equal(
      lens.reduce((a, n) => a + n, 0),
      uncial.length,
      `${sc.id}: comprimentos somam a cadeia uncial`,
    );
  }
});

test('evaluateScriptioContinua pontua cortes exatos, penaliza falsos cortes e nunca fica negativo', () => {
  const lens = [2, 4, 2, 1, 5]; // ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ
  assert.deepEqual(getTrueBreakIndices(lens), [1, 5, 7, 8]);
  const perfect = evaluateScriptioContinua(lens, [8, 1, 7, 5]);
  assert.equal(perfect.isPerfect, true);
  assert.equal(perfect.hits, 4);
  assert.equal(perfect.points, 4 * 15 + 25);

  const sloppy = evaluateScriptioContinua(lens, [1, 5, 3, 10]);
  assert.equal(sloppy.isPerfect, false);
  assert.equal(sloppy.hits, 2);
  assert.equal(sloppy.falseBreaks, 2);
  assert.equal(sloppy.missedBreaks, 2);
  assert.equal(sloppy.points, 10);

  const allWrong = evaluateScriptioContinua(lens, [0, 2, 3]);
  assert.equal(allWrong.points, 0);
});

test('evaluateLexisGuess trata duplicados em 2 passagens, politónico opcional e σ ≡ ς', () => {
  // Exato tem prioridade: θεός vs ὄρος tem ο exato na pos 2, esgotando o saldo para a pos 0
  assert.deepEqual(evaluateLexisGuess('θεός', 'ὄρος'), ['absent', 'absent', 'correct', 'correct']);
  // Exato tem prioridade: em θεός vs οἷος, o ο da pos 2 é 'correct' e consome o único ο (pos 0 fica 'absent')
  assert.deepEqual(evaluateLexisGuess('θεός', 'οἷος'), ['absent', 'absent', 'correct', 'correct']);
  // πόλις tem um ο e um ι; οἶκος = ο,ι,κ,ο,σ → pos0 'present' (único ο), pos1 'present' (ι), pos3 'absent' (2.º ο!)
  assert.deepEqual(evaluateLexisGuess('πόλις', 'οἶκος'), ['present', 'present', 'absent', 'absent', 'correct']);
  // γάρ tem apenas um α; ἄρα = α,ρ,α → o 2.º α não recebe 'present'
  assert.deepEqual(evaluateLexisGuess('γάρ', 'ἄρα'), ['present', 'present', 'absent']);
  assert.deepEqual(evaluateLexisGuess('λόγος', 'ΛΟΓΟΣ'), ['correct', 'correct', 'correct', 'correct', 'correct']);
  assert.deepEqual(evaluateLexisGuess('ἀγάπη', 'αγαπη'), ['correct', 'correct', 'correct', 'correct', 'correct']);
  assert.deepEqual(evaluateLexisGuess('φῶς', 'φως'), ['correct', 'correct', 'correct']);
  assert.deepEqual(evaluateLexisGuess('λόγος', 'φῶς'), [], 'comprimentos diferentes rejeitados');
});

test('mergeLexisKeyboardStates nunca despromove correct → present/absent', () => {
  let kb = mergeLexisKeyboardStates({}, 'λογοσ', ['present', 'correct', 'absent', 'absent']);
  kb = mergeLexisKeyboardStates(kb, 'θεοσ', ['absent', 'absent', 'present', 'correct']);
  assert.equal(kb['ο'], 'correct', 'ο já estava correct');
  assert.equal(kb['σ'], 'correct', 'σ promovido a correct');
  assert.equal(kb['θ'], 'absent');
});

test('scoreLexisWin decresce por tentativa e dá bónus de lema real', () => {
  assert.equal(scoreLexisWin(1, true), 135);
  assert.equal(scoreLexisWin(6, false), 20);
  assert.ok(scoreLexisWin(1, false) > scoreLexisWin(2, false));
});

test('buildUncialOptions gera 4 maiúsculas distintas e mapeia sigma final ς → Σ', () => {
  const opts = buildUncialOptions('ς', GREEK_ALPHABET, 42);
  assert.equal(opts.length, 4);
  assert.equal(new Set(opts.map((o) => o.upper)).size, 4);
  const target = opts.find((o) => o.isTarget)!;
  assert.equal(target.upper, 'Σ');
  assert.equal(target.lower, 'ς');
  for (const lower of ['η', 'λ', 'ξ', 'θ', 'υ', 'ω']) {
    const o = buildUncialOptions(lower, GREEK_ALPHABET, hashStringSeed(lower));
    assert.equal(o.filter((x) => x.isTarget).length, 1);
    assert.equal(new Set(o.map((x) => x.upper)).size, 4);
  }
});

test('Trilha dos Ditongos: cluster existe em todas as palavras (incluindo trema+acento ΐ/ϋ)', () => {
  assert.ok(DIPHTHONG_TRAIL_ROUNDS.length >= 12);
  for (const r of DIPHTHONG_TRAIL_ROUNDS) {
    const parts = splitWordAroundCluster(r.word, r.cluster);
    assert.ok(parts, `${r.id}: cluster "${r.cluster}" encontrado em "${r.word}"`);
    assert.equal((parts.before + parts.marked + parts.after).normalize('NFC'), r.word.normalize('NFC'));
  }
});

test('Intruso Gramatical: todas as 40 formas ocorrem no SBLGNT real com a análise declarada', () => {
  assert.equal(INTRUDER_ROUNDS.length, 10);
  for (const r of INTRUDER_ROUNDS) {
    assert.equal(new Set(r.forms.map((f) => f.surface)).size, 4, `${r.id}: 4 formas distintas`);
    const intruder = r.forms[r.intruderIndex]!;
    const pad = (mc: string): string => {
      const dash = mc.indexOf('-');
      const pos = mc.slice(0, dash);
      const parsing = mc.slice(dash + 1);
      return `${pos}|${parsing.padEnd(8, '-').slice(0, 8)}`;
    };
    const nonIntruders = r.forms.filter((_, i) => i !== r.intruderIndex).map((f) => pad(f.morphCode));
    // Calcula a máscara de traços comuns aos 3 não-intrusos (M/P contam como diátese não-ativa comum)
    const normVoice = (p: string): string => {
      const [pos, code] = p.split('|') as [string, string];
      // Em V-XXX-3S (sem prefixo de pessoa), MorphGNT guarda [tempo][voz][modo][pessoa][número]
      return pos === 'V' && code[1] === 'P' ? `${pos}|${code[0]}M${code.slice(2)}` : p;
    };
    const sample = nonIntruders.map(normVoice);
    const maskPos = sample[0]!;
    let mask = '';
    for (let i = 0; i < maskPos.length; i++) {
      const ch = maskPos[i]!;
      const allAgree = sample.every((s) => s[i] === ch) && !(ch === '-' && sample.every((s) => s[i] === '-'));
      // POS (antes de '|') também é verificada; '-' só entra na máscara se noutra dimensão houver traço positivo
      mask += i <= 2 && ch !== '-' ? ch : allAgree && ch !== '-' ? ch : '*';
    }
    const matchesMask = (mc: string): boolean => {
      const p = normVoice(pad(mc));
      for (let i = 0; i < mask.length; i++) {
        if (mask[i] !== '*' && mask[i] !== p[i]) return false;
      }
      return true;
    };

    for (const [idx, f] of r.forms.entries()) {
      const real = NT_FORMS.get(f.surface.normalize('NFC'));
      assert.ok(real, `${r.id}: "${f.surface}" ocorre realmente no NT`);
      const expectedKey = `${f.morphCode.split('-')[0]}|${f.morphCode}|${f.lemma}`;
      if (idx !== r.intruderIndex) {
        assert.ok(
          real.has(expectedKey),
          `${r.id}: "${f.surface}" deve ter ${expectedKey} no NT; tem ${[...real].join(' ; ')}`,
        );
        assert.ok(matchesMask(f.morphCode), `${r.id}: ${f.surface} cumpre máscara ${mask}`);
      } else {
        const hasShared = [...real].some((k) => matchesMask(k.split('|')[1]!));
        assert.equal(
          hasShared,
          false,
          `${r.id}: intruso "${intruder.surface}" NÃO pode cumprir máscara ${mask}; tem ${[...real].join(' ; ')}`,
        );
      }
    }
  }
});

test('Falsos Amigos: opções únicas, índice correto válido e explicação exegética', () => {
  assert.equal(FALSE_FRIENDS_ROUNDS.length, 10);
  for (const r of FALSE_FRIENDS_ROUNDS) {
    assert.equal(new Set(r.options).size, 3);
    assert.ok(r.correctIndex >= 0 && r.correctIndex < 3);
    assert.ok(r.explanation.length > 80);
  }
});

test('ntGamePack.json: 16 cláusulas de ordem + 14 lacunas reais com 4 opções únicas', () => {
  assert.equal(gamePackJson.clauses.length, 16);
  for (const c of gamePackJson.clauses) {
    assert.ok(c.tokens.length >= 4 && c.tokens.length <= 10, `${c.id}: ${c.tokens.length} tokens`);
    assert.equal(new Set(c.tokens.map((t) => t.id)).size, c.tokens.length);
    assert.ok(c.emphasisNote.length > 30 && c.translationPt.length > 5);
  }
  assert.equal(gamePackJson.lacunae.length, 14);
  for (const l of gamePackJson.lacunae) {
    const all = [l.correct, ...l.distractors];
    assert.equal(new Set(all).size, 4, `${l.id}: 4 opções distintas`);
    const verse = CORPUS.find((v) => v[3] === l.fullGreek)!;
    assert.ok(verse, `${l.id}: versículo existe`);
    const allTokens = [...l.contextBefore, l.correct, ...l.contextAfter];
    const joined = verse[4].map((t) => t[0]).join(' ');
    assert.ok(joined.includes(allTokens.join(' ')), `${l.id}: contexto contíguo real em ${l.ref}`);
  }
});

test('Registo de jogos: 19 jogáveis únicos (8 v1.0.0 + 6 v1.1.0 + 3 v1.2 + 2 v1.3) e 4 futuros sem sobreposição', () => {
  assert.equal(GAME_REGISTRY.length, 19);
  assert.equal(UPCOMING_GAMES.length, 4);
  const ids = new Set(GAME_REGISTRY.map((g) => g.id));
  assert.equal(ids.size, 19);
  for (const id of ['a1', 'a3', 'a4', 'c1', 'b2', 'd1', 'a2', 'b1', 'b3', 'c2', 'c4']) {
    assert.ok(ids.has(id), `${id} jogável`);
  }
  for (const up of UPCOMING_GAMES) {
    assert.equal(ids.has(up.id), false, `${up.id} não pode estar em ambos`);
  }
});

test('sampleDeterministic é reprodutível e sem substituição', () => {
  const arr = Array.from({ length: 30 }, (_, i) => i);
  const a = sampleDeterministic(arr, 10, 12345);
  const b = sampleDeterministic(arr, 10, 12345);
  assert.deepEqual(a, b);
  assert.equal(new Set(a).size, 10);
});

test('Desafio Diário com léxico expandido: 30 dias consecutivos geram 7 questões válidas e determinísticas', () => {
  const seenGreek = new Set<string>();
  for (let day = 1; day <= 30; day++) {
    const key = `2026-12-${String(day).padStart(2, '0')}`;
    const run1 = generateDailyChallenge(key);
    const run2 = generateDailyChallenge(key);
    assert.deepEqual(run1, run2);
    assert.equal(run1.questions.length, 7);
    for (const q of run1.questions) {
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
      assert.equal(new Set(q.options).size, q.options.length, `${q.id} sem opções duplicadas`);
      if (q.greekDisplay) seenGreek.add(q.greekDisplay);
    }
  }
  assert.ok(seenGreek.size > 80, 'variedade lexical real ao longo do mês');
});
