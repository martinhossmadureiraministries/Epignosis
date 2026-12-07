import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALL_LESSONS, type LessonLocation } from '../data/curriculum';
import type { LessonProgressRecord } from '../db/koineDb';
import { GAME_REGISTRY, UPCOMING_GAMES } from '../games/registry';
import { generateDailyChallenge } from './dailyChallengeEngine';
import {
  GAME_TOPICS,
  STUDY_TOPICS,
  TOPIC_META,
  classifyMistake,
  dailyAnswersToMistakes,
  dailyChallengeMistakeSources,
  getGameRelatedLessons,
  getLessonLocationByCode,
  getRecentRecommendations,
  inferTopicsFromText,
  recommendLessonsFromMistakes,
} from './lessonRemediation';

function completedRecord(loc: LessonLocation, score = 100): LessonProgressRecord {
  return {
    lessonId: loc.lesson.id,
    moduleId: loc.module.id,
    completed: true,
    quizScore: score,
    bestQuizScore: score,
    completedAt: 1_700_000_000_000,
  };
}

test('Integridade curricular: todos os códigos em TOPIC_META existem nas 41 lições e têm rota válida', () => {
  assert.equal(ALL_LESSONS.length, 41);
  const codes = new Set(ALL_LESSONS.map((l) => l.code));
  for (const topic of STUDY_TOPICS) {
    const meta = TOPIC_META[topic];
    assert.ok(meta.lessonCodes.length >= 1, `${topic} tem pelo menos 1 lição`);
    for (const code of meta.lessonCodes) {
      assert.ok(codes.has(code), `${topic} → lição ${code} existe`);
    }
  }
});

test('Todos os 19 jogos jogáveis e os 4 do roteiro estão ligados a lições reais com rotas /curso/...', () => {
  for (const g of [...GAME_REGISTRY, ...UPCOMING_GAMES]) {
    assert.ok((GAME_TOPICS[g.id] ?? []).length >= 1, `${g.id} tem tópicos curriculares`);
    const related = getGameRelatedLessons(g.id, 2);
    assert.ok(related.length >= 1 && related.length <= 2, `${g.id} devolve 1–2 lições`);
    for (const loc of related) {
      assert.match(loc.level.id, /^n[1-5]$/);
      assert.ok(loc.module.id.length > 0 && loc.lesson.id.length > 0);
    }
  }
  // Exemplos pedagógicos concretos
  assert.deepEqual(getGameRelatedLessons('b3', 2).map((l) => l.lesson.code), ['2.2', '2.3']);
  assert.deepEqual(getGameRelatedLessons('b1', 2).map((l) => l.lesson.code), ['3.2', '3.1']);
  assert.deepEqual(getGameRelatedLessons('e1', 1).map((l) => l.lesson.code), ['5.5']);
});

test('Classificador morfológico distingue tempos verbais, particípios, declinações e fonética', () => {
  assert.equal(inferTopicsFromText('Operar → 2º Aoristo Ativo Indicativo 1ª sg.')[0], 'verbo-aor-fut');
  assert.equal(inferTopicsFromText('Operar → Perfeito Passivo Indicativo 3ª sg. («está escrito»)')[0], 'verbo-perf');
  assert.equal(inferTopicsFromText('Operar → Imperfeito Ativo Indicativo 3ª pl.')[0], 'verbo-pres-impf');
  assert.equal(
    inferTopicsFromText('Intruso (Particípio Aoristo Ativo, Nominativo Singular Masculino): λύσας')[0],
    'participios',
  );
  assert.equal(inferTopicsFromText('Dativo Singular da 3ª Declinação (desinência -ι)')[0], 'decl-3');
  assert.equal(inferTopicsFromText('Regra de Colwell e predicados anartros')[0], 'sintaxe-casos');
  assert.equal(inferTopicsFromText('Ditongo impróprio com iota subscrito')[0], 'ditongos');
  assert.equal(inferTopicsFromText('Lacuna Mc 16:9 — variante textual')[0], 'critica-textual');

  // Sem pistas no prompt → recua para o tópico principal do jogo
  assert.deepEqual(classifyMistake('a1', { prompt: 'Α ↔ α' })[0], 'unciais');
  // Tópico explícito tem prioridade
  assert.equal(
    classifyMistake('b3', { topic: 'decl-3', prompt: 'τὸ σῶμα: D plural → σώμασι(ν)' })[0],
    'decl-3',
  );
});

test('Progressão pedagógica: sugere base por estudar → aprofundamento se base concluída → revisão da mais fraca', () => {
  const surgeryMiss = {
    gameId: 'b1',
    mistakes: [{ prompt: 'γινώσκω: Operar → 2º Aoristo Ativo Indicativo 1ª sg. → ἔγνων', strongs: 'G1097' }],
  };

  // 1) Nada concluído → Lição 3.2 (Futuro e Aoristo)
  const [first] = recommendLessonsFromMistakes([surgeryMiss], {}, 1);
  assert.equal(first!.location.lesson.code, '3.2');
  assert.equal(first!.completed, false);
  assert.match(first!.path, /^\/curso\/n3\/.+\/exposicao$/);
  assert.deepEqual(first!.sourceGames, ['Cirurgia Verbal']);

  // 2) 3.2 concluída com 100% → avança para 3.5 (6 Partes Principais)
  const done32 = completedRecord(first!.location, 100);
  const [second] = recommendLessonsFromMistakes([surgeryMiss], { [done32.lessonId]: done32 }, 1);
  assert.equal(second!.location.lesson.code, '3.5');
  assert.equal(second!.completed, false);

  // 3) 3.2 (100%) e 3.5 (70%) concluídas → revisão da mais fraca (3.5)
  const done35 = completedRecord(second!.location, 70);
  const [third] = recommendLessonsFromMistakes(
    [surgeryMiss],
    { [done32.lessonId]: done32, [done35.lessonId]: done35 },
    1,
  );
  assert.equal(third!.location.lesson.code, '3.5');
  assert.equal(third!.completed, true);
  assert.equal(third!.bestQuizScore, 70);
  assert.match(third!.reason, /Já concluiu esta lição/);
});

test('Agregação entre jogos funde erros na mesma lição e prioriza lições por estudar sobre revisões', () => {
  // Concluir TODA a cadeia 1ª/2ª declinações (2.2 + 2.5) → 3 erros geram uma REVISÃO;
  // 2 erros de aoristo geram uma lição POR ESTUDAR (3.2), que deve vir primeiro apesar do menor peso.
  const loc22 = getLessonLocationByCode('2.2')!;
  const loc25 = getLessonLocationByCode('2.5')!;
  const done22 = completedRecord(loc22, 90);
  const done25 = completedRecord(loc25, 80);

  const recs = recommendLessonsFromMistakes(
    [
      {
        gameId: 'b3',
        mistakes: [
          { topic: 'decl-12', prompt: 'ὁ λόγος (2ª Declinação): G pl. → λόγων' },
          { topic: 'decl-12', prompt: 'τὸ ἔργον (2ª Declinação): G pl. → ἔργων' },
          { topic: 'decl-12', prompt: 'ἡ τιμή (1ª Declinação): G pl. → τιμῶν' },
        ],
      },
      { gameId: 'b1', mistakes: [{ prompt: 'Operar → Aoristo Passivo Indicativo 1ª sg. → ἐλύθην' }] },
      { gameId: 'word_search', mistakes: [{ prompt: 'ἔλυσα (Aoristo Ativo Indicativo 1ª sg. de λύω)' }] },
    ],
    { [done22.lessonId]: done22, [done25.lessonId]: done25 },
    3,
  );

  assert.ok(recs.length >= 2);
  // 1º: lição por estudar (3.2), agregando Cirurgia Verbal + Caça-Palavras
  assert.equal(recs[0]!.location.lesson.code, '3.2');
  assert.equal(recs[0]!.completed, false);
  assert.equal(recs[0]!.mistakeCount, 2);
  assert.deepEqual(new Set(recs[0]!.sourceGameIds), new Set(['b1', 'word_search']));
  // 2º: voz passiva do aoristo também aciona 3.4 (Vozes & Modos) — ainda POR ESTUDAR
  assert.equal(recs[1]!.completed, false);
  assert.equal(recs[1]!.location.lesson.code, '3.4');
  assert.equal(recs[1]!.mistakeCount, 1, 'Tópico secundário nunca fica com 0 erros');
  // 3º: revisão da mais fraca da cadeia (2.5, recorde 80%) fica DEPOIS de todas as por estudar,
  // apesar de concentrar 3 erros brutos (peso 3.0 > 2.0 da 3.2).
  const review = recs.find((r) => r.completed)!;
  assert.equal(review.location.lesson.code, '2.5');
  assert.equal(review.mistakeCount, 3);
  assert.equal(review.bestQuizScore, 80);
  assert.equal(recs.indexOf(review), recs.length - 1);
});

test('Desafio Diário converte respostas erradas em recomendações e getRecentRecommendations combina fontes', () => {
  const dateKey = '2026-12-06';
  const { seed, questions } = generateDailyChallenge(dateKey);
  const answers = questions.map((_, i) => i % 2 === 0); // metade errada
  const mistakes = dailyAnswersToMistakes(questions, answers);
  assert.equal(mistakes.length, answers.filter((a) => !a).length);
  assert.ok(mistakes.every((m) => Boolean(m.topic)));

  const dailySources = dailyChallengeMistakeSources({
    [dateKey]: {
      dateKey,
      seed,
      score: answers.filter(Boolean).length,
      totalItems: questions.length,
      xpAwarded: 40,
      completedAt: Date.parse('2026-12-06T12:00:00Z'),
      answers,
    },
  });
  assert.equal(dailySources.length, 1);
  assert.equal(dailySources[0]!.gameId, 'diario');

  const recs = getRecentRecommendations(
    {
      completedLessons: {},
      dailyChallenges: {
        [dateKey]: {
          dateKey,
          seed,
          score: answers.filter(Boolean).length,
          totalItems: questions.length,
          xpAwarded: 40,
          completedAt: 1,
          answers,
        },
      },
      recentMistakeRuns: [
        {
          gameId: 'b3',
          score: 50,
          xpAwarded: 12,
          playedAt: Date.parse('2026-12-06T13:00:00Z'),
          durationSec: 30,
          dateKey,
          mistakes: [{ topic: 'decl-3', prompt: 'τὸ σῶμα (3ª Declinação): D pl. → σώμασι(ν)' }],
        },
      ],
    },
    3,
  );
  assert.ok(recs.length >= 1 && recs.length <= 3);
  assert.equal(recs[0]!.location.lesson.code, '2.3');
  assert.ok(recs[0]!.samplePrompts[0]!.includes('σώμασι'));
});

test('v1.3: novas competências (preposições, pronomes, particípios e modos) progridem pelas lições 2.8, 2.9, 3.8 e 3.9', () => {
  assert.equal(classifyMistake('c4', { prompt: 'Regência preposicional: διὰ πίστεως vs. διὰ τὸν λόγον' })[0], 'preposicoes');
  assert.equal(classifyMistake('d1', { prompt: 'Pronome relativo ἐξ ἧς (antecedente Μαρίας)' })[0], 'pronomes');

  const [prep] = recommendLessonsFromMistakes([{ gameId: 'c4', mistakes: [{ topic: 'preposicoes', prompt: 'Regência preposicional: διά + acus.' }] }], {}, 1);
  assert.equal(prep!.location.lesson.code, '2.8');

  const done24 = completedRecord(getLessonLocationByCode('2.4')!, 100);
  const [pron] = recommendLessonsFromMistakes(
    [{ gameId: 'd1', mistakes: [{ topic: 'pronomes', prompt: 'Pronome intensivo αὐτός' }] }],
    { [done24.lessonId]: done24 },
    1,
  );
  assert.equal(pron!.location.lesson.code, '2.9');

  const [ptc] = recommendLessonsFromMistakes(
    [{ gameId: 'b2', mistakes: [{ prompt: 'Intruso (Particípio Presente Ativo, Acusativo Neutro Singular): καταβαῖνον' }] }],
    {},
    1,
  );
  assert.equal(ptc!.location.lesson.code, '3.8');

  const done34 = completedRecord(getLessonLocationByCode('3.4')!, 100);
  const [modo] = recommendLessonsFromMistakes(
    [{ gameId: 'b1', mistakes: [{ topic: 'verbo-voz-modo', prompt: 'Operar → Aoristo Ativo Subjuntivo 1ª pl. → ἁμαρτήσωμεν' }] }],
    { [done34.lessonId]: done34 },
    1,
  );
  assert.equal(modo!.location.lesson.code, '3.9');
});
