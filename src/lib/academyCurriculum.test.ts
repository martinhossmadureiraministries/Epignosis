import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import strongsJson from '../data/generated/strongsIndex.json';
import bookCatalog from '../data/generated/bookCatalog.json';
import {
  ACADEMY_LESSONS,
  GR101_U1_L1,
  GR101_U1_L3,
  GR102_U1_L1,
  GR102_U1_L2,
  GR102_U1_L3,
  GR102_U1_L4,
  GR102_U2_L1,
  GR102_U2_L2,
  GR102_U2_L3,
  GR102_U2_L4,
  GR102_U3_L1,
  GR102_U3_L2,
  GR102_U3_L3,
  GR102_U3_L4,
} from '../data/academy';
import { findLessonLocation } from '../data/curriculum';
import { CURATED_BY_STRONGS } from '../data/curatedLexicon';
import { hasReaderGlossPt } from '../data/readerGlossPt';
import { COMPETENCY_MAP, ACADEMY_COURSES } from './academy/competencies';
import {
  canCompleteAcademyLesson,
  gradePtToGr,
  mergeCompetencyMastery,
  rubricPct,
  scoreAssessment,
} from './academy/engine';
import { analyzeGreekWord } from './greekG2P';
import {
  countUniqueAcademyLemmas,
  getAcademyLessonsForChapter,
  getAcademyNextBlock,
  getAdjacentAcademyLesson,
  groupAcademyLessonsByUnit,
  selectAcademyCurrentLesson,
} from './academy/curriculumProgress';
import type { AcademyAssessmentItem, AcademyLesson } from './academy/types';

type CompactToken = [surface: string, strongsNum: number, morphCode: string];
type CompactVerse = [bookOrder: number, chapter: number, verse: number, greek: string, tokens: CompactToken[], sigla: 0 | 1];
interface StrongMeta { s: string; l: string; p: string; f: number; g: string; t: string; c?: string; m?: string }

const CORPUS = corpusJson as unknown as CompactVerse[];
const STRONGS = strongsJson as unknown as Record<string, StrongMeta>;
const BOOKS = bookCatalog as unknown as Array<{ order: number; code: string; abbr: string }>;
const BOOK_BY_ORDER = new Map(BOOKS.map((b) => [b.order, b]));

const VERSES_BY_ID = new Map<string, CompactVerse>();
const NT_FORMS = new Map<string, Array<{ strongs: string; morphCode: string; lemma: string; verseId: string; ref: string }>>();
for (const row of CORPUS) {
  const book = BOOK_BY_ORDER.get(row[0])!;
  const id = `${book.code}.${row[1]}.${row[2]}`;
  VERSES_BY_ID.set(id, row);
  for (const [sf, sn, mc] of row[4]) {
    const g = `G${sn}`;
    const key = sf.normalize('NFC');
    const list = NT_FORMS.get(key) ?? [];
    list.push({ strongs: g, morphCode: mc, lemma: STRONGS[g]!.l.normalize('NFC'), verseId: id, ref: `${book.abbr} ${row[1]}:${row[2]}` });
    NT_FORMS.set(key, list);
  }
}

function assertNfc(value: string, label: string): void {
  assert.equal(value, value.normalize('NFC'), `${label} deve estar em NFC`);
  assert.ok(!/[\u1F00-\u1FFF\u0370-\u03FF]/u.test(value.normalize('NFD')) || value === value.normalize('NFC'));
}

function checkCitedForm(f: { greek: string; sourceKind: 'nt' | 'paradigm'; ref?: string; verseId?: string; strongs?: string; morphCode?: string }, label: string): void {
  assertNfc(f.greek, `${label}.greek`);
  if (f.sourceKind === 'paradigm') return;
  assert.ok(f.ref, `${label}: forma NT precisa de referência`);
  if (/\s/.test(f.greek.trim())) {
    assert.ok(f.verseId, `${label}: trecho multi-palavra NT precisa de verseId`);
    const v = VERSES_BY_ID.get(f.verseId!);
    assert.ok(v, `${label}: ${f.verseId} existe`);
    assert.ok(v![3].normalize('NFC').includes(f.greek.trim()), `${label}: sequência exata em ${f.verseId}`);
    for (const w of f.greek.trim().split(/\s+/)) {
      const clean = w.replace(/[.,;·—]/g, '').normalize('NFC');
      assert.ok(NT_FORMS.has(clean) || /^[Ἐἁἀ]/.test(w), `${label}: token ${w} verificável`);
    }
    return;
  }
  const hits = NT_FORMS.get(f.greek);
  assert.ok(hits && hits.length > 0, `${label}: "${f.greek}" deve existir como superfície real no SBLGNT/MorphGNT`);
  if (f.strongs) {
    assert.ok(STRONGS[f.strongs], `${label}: Strong ${f.strongs} válido`);
    assert.ok(hits!.some((h) => h.strongs === f.strongs), `${label}: ${f.greek} deve ocorrer com ${f.strongs}`);
  }
  if (f.morphCode) {
    assert.ok(hits!.some((h) => h.morphCode === f.morphCode && (!f.strongs || h.strongs === f.strongs)), `${label}: ${f.greek} deve ocorrer com código ${f.morphCode}`);
  }
}

function checkCompetency(id: string, lesson: AcademyLesson, label: string): void {
  const def = COMPETENCY_MAP.get(id);
  assert.ok(def, `${label}: competência ${id} registada`);
  assert.equal(def!.courseId, lesson.courseId, `${label}: competência pertence a ${lesson.courseId}`);
}

test('Academia: mapa GR101–GR605 cobre 6 semestres com GR604 Tradução e GR605 Didática, sem IA', () => {
  assert.equal(ACADEMY_COURSES.length, 19);
  for (const sem of [1, 2, 3, 4, 5, 6] as const) {
    assert.ok(ACADEMY_COURSES.some((c) => c.semester === sem), `Semestre ${sem} presente`);
  }
  assert.ok(ACADEMY_COURSES.find((c) => c.id === 'GR604')!.title.includes('Tradução'));
  assert.ok(ACADEMY_COURSES.find((c) => c.id === 'GR605')!.title.includes('Didática'));
});

test('AcademyLesson (todas): 8 blocos obrigatórios, mínimos didáticos, NFC e competências válidas', () => {
  assert.equal(new Set(ACADEMY_LESSONS.map((l) => l.id)).size, ACADEMY_LESSONS.length, 'IDs únicos');
  assert.equal(new Set(ACADEMY_LESSONS.map((l) => l.code)).size, ACADEMY_LESSONS.length, 'Códigos únicos');
  for (const l of ACADEMY_LESSONS) {
    assert.ok(ACADEMY_LESSONS.filter((x) => x.courseId === l.courseId && x.unitIndex === l.unitIndex && x.lessonIndex === l.lessonIndex).length === 1, `${l.id}: posição curricular única`);
  }
  for (const lesson of ACADEMY_LESSONS) {
    assert.equal(lesson.schema, 'academy.v1');
    assertNfc(lesson.title, `${lesson.id}.title`);
    assert.equal(new Set(lesson.competencies).size, lesson.competencies.length);
    for (const c of lesson.competencies) checkCompetency(c, lesson, lesson.id);

    const b = lesson.blocks;
    assert.deepEqual(Object.keys(b).sort(), ['analise', 'avaliacao', 'exposicao', 'leitura', 'lexico', 'objetivos', 'voz_alta', 'workbook'].sort());
    assert.ok(b.objetivos.outcomes.length >= 4);
    assert.equal(new Set(b.objetivos.strands).size, 4, '4 strands de Nation presentes');
    assert.ok(b.objetivos.companionRefs.length >= 2);

    assert.ok(b.exposicao.sections.length >= 4);
    assert.ok(b.exposicao.traps.length >= 4);
    const trapIds = new Set(b.exposicao.traps.map((t) => t.id));
    for (const s of b.exposicao.sections) {
      assert.ok(s.bodyPt.length > 200, `${s.id}: exposição substantiva original`);
      for (const ex of s.examples) checkCitedForm(ex, `${lesson.id}.${s.id}`);
    }
    for (const t of b.exposicao.traps) {
      checkCompetency(t.competencyId, lesson, `trap ${t.id}`);
      assert.ok(t.coachScript.length > 80, `trap ${t.id}: guião de correção explícito`);
    }

    assert.ok(b.voz_alta.items.length >= 5);
    for (const r of b.voz_alta.items) {
      checkCompetency(r.competencyId, lesson, `readAloud ${r.id}`);
      // Itens multi-palavra de contraste usam ' · '; validamos cada membro separadamente quando marcado NT
      if (r.sourceKind === 'nt') checkCitedForm({ greek: r.greek, sourceKind: 'nt', ref: r.ref, ...(r.verseId ? { verseId: r.verseId } : {}) }, `readAloud ${r.id}`);
      else for (const part of r.greek.split(' · ')) assertNfc(part, `readAloud ${r.id}`);
    }

    assert.ok(b.lexico.items.length >= 10 && b.lexico.items.length <= 18, '10–18 lemas por lição');
    for (const lem of b.lexico.items) {
      assertNfc(lem.lemma, `lemma ${lem.strongs}`);
      const meta = STRONGS[lem.strongs];
      assert.ok(meta, `Strong ${lem.strongs} existe`);
      assert.equal(meta!.l.normalize('NFC'), lem.lemma, `${lem.strongs}: lema coincide com strongsIndex`);
      assert.equal(meta!.f, lem.freqNT, `${lem.strongs} (${lem.lemma}): freqNT real ${meta!.f}`);
      assert.ok(lem.freqNT >= 35, `${lem.lemma}: faixa Ano 1 (≥35×)`);
      assert.ok(lem.glossPt.length >= 2 && !/\b(the|and|word|god|light|life)\b/i.test(lem.glossPt) || CURATED_BY_STRONGS.has(lem.strongs), `${lem.strongs}: glossa PT real`);
      checkCompetency(lem.competencyId, lesson, `lemma ${lem.strongs}`);
    }

    assert.ok(b.analise.items.length >= 10, '≥10 itens de parsing/análise decomposta');
    assert.ok(b.analise.items.filter((i) => i.kind === 'morphological').length >= 5, '≥5 itens morfológicos decompostos');
    for (const p of b.analise.items) {
      checkCitedForm({ greek: p.surface, sourceKind: p.sourceKind, ref: p.ref, ...(p.verseId ? { verseId: p.verseId } : {}), strongs: p.strongs, morphCode: p.morphCode }, `parsing ${p.id}`);
      assert.equal(p.segments.map((s) => s.text).join(''), p.surface, `${p.id}: segmentos recompõem a superfície sem perda`);
      assert.ok(p.options.length >= 3 && p.correctIndex >= 0 && p.correctIndex < p.options.length);
      checkCompetency(p.competencyId, lesson, `parsing ${p.id}`);
      if (p.trapId) assert.ok(trapIds.has(p.trapId), `${p.id}: trapId válido`);
    }

    assert.ok(b.workbook.grToPt.length >= 2);
    for (const ex of b.workbook.grToPt) {
      const v = VERSES_BY_ID.get(ex.verseId);
      assert.ok(v, `${ex.id}: versículo ${ex.verseId} existe`);
      assertNfc(ex.greek, `${ex.id}.greek`);
      assert.ok(v![3].normalize('NFC').includes(ex.greek), `${ex.id}: trecho contínuo exato do SBLGNT ${ex.verseId}`);
      assert.ok(ex.rubric.filter((r) => r.required).length >= 3, `${ex.id}: rubrica proposicional ≥3 critérios`);
      assert.equal(ex.hints.length, 2);
      assert.ok(ex.alternativesPt.length >= 1, `${ex.id}: alternativas legítimas comentadas`);
      checkCompetency(ex.competencyId, lesson, ex.id);
    }
    assert.ok(b.workbook.ptToGr.length >= 2);
    for (const ex of b.workbook.ptToGr) {
      assert.ok(ex.acceptedForms.length >= 2);
      for (const f of ex.acceptedForms) assertNfc(f, `${ex.id}.acceptedForms`);
      assert.ok(ex.acceptedForms.includes(ex.referenceGreek), `${ex.id}: referência incluída nas formas aceites`);
      checkCompetency(ex.competencyId, lesson, ex.id);
    }
    assert.ok(b.workbook.explainForm.length >= 1);
    for (const ex of b.workbook.explainForm) {
      assert.ok(ex.requiredNotions.filter((n) => n.required).length >= 3);
      assert.ok(ex.modelAnswerPt.length > 200);
      checkCompetency(ex.competencyId, lesson, ex.id);
      if (ex.trapId) assert.ok(trapIds.has(ex.trapId));
    }

    // Leitura guiada: sem lista fechada de 15; lição-modelo 1.1 inclui 1 Jo 1:5 (fora da antiga allowlist)
    const LEGACY_15 = ['MAT.5.3', 'MAT.6.9', 'JHN.1.1', 'JHN.1.14', 'JHN.3.16', 'ROM.1.16', 'ROM.8.1', '1CO.13.4', 'GAL.2.20', 'EPH.2.8', 'PHP.2.5', '2TI.3.16', 'HEB.1.3', '1JN.4.8', 'REV.1.8'];
    if (lesson.id === 'gr101-u1-l1') {
      assert.ok(b.leitura.verseIds.includes('1JN.1.5'));
      assert.ok(!LEGACY_15.includes('1JN.1.5'));
    }
    assert.ok(b.leitura.verseIds.length >= 4, `${lesson.id}: leitura guiada substancial (≥4 versículos)`);
    assert.ok(b.leitura.verseIds.some((vid) => !LEGACY_15.includes(vid)), `${lesson.id}: vai além da antiga lista de 15`);
    for (const vid of b.leitura.verseIds) {
      const v = VERSES_BY_ID.get(vid);
      assert.ok(v, `versículo ${vid} existe no corpus`);
      for (const [sf, sn] of v![4]) {
        const g = `G${sn}`;
        assert.ok(CURATED_BY_STRONGS.has(g) || hasReaderGlossPt(g), `${lesson.id} · ${vid} · ${sf} (${g}): sem glossa PT curada nem Reader PT`);
      }
    }
    for (const ex of b.workbook.grToPt) {
      for (const [sf, sn] of VERSES_BY_ID.get(ex.verseId)![4]) {
        const g = `G${sn}`;
        assert.ok(CURATED_BY_STRONGS.has(g) || hasReaderGlossPt(g), `${lesson.id} · ${ex.id} · ${sf} (${g}): glossa PT disponível ao tocar`);
      }
    }
    for (const ch of b.leitura.chunks) {
      assert.ok(b.leitura.verseIds.includes(ch.verseId), `${ch.id}: chunk pertence aos verseIds carregados`);
      const v = VERSES_BY_ID.get(ch.verseId)!;
      assertNfc(ch.greek, `${ch.id}.greek`);
      assert.ok(v[3].normalize('NFC').includes(ch.greek), `${ch.id}: trecho exato de ${ch.verseId}`);
      checkCompetency(ch.competencyId, lesson, ch.id);
    }
    for (const ob of b.leitura.observations) {
      assert.ok(b.leitura.verseIds.includes(ob.verseId), `${ob.id}: observação pertence aos verseIds carregados`);
      const v = VERSES_BY_ID.get(ob.verseId)!;
      const surfaces = v[4].map((t) => t[0].normalize('NFC'));
      assert.equal(new Set(ob.expectedTokens).size, ob.expectedTokens.length, `${ob.id}: expectedTokens sem duplicados (avaliado como Set)`);
      for (const tok of ob.expectedTokens) {
        assertNfc(tok, `${ob.id}.${tok}`);
        assert.ok(surfaces.includes(tok), `${ob.id}: token ${tok} presente em ${ob.verseId}`);
      }
      checkCompetency(ob.competencyId, lesson, ob.id);
    }
    for (const g of b.leitura.preStudyStrongs) assert.ok(STRONGS[g], `preStudy ${g} válido`);

    assert.ok(b.avaliacao.passPct >= 80);
    assert.ok(b.avaliacao.competencyMasteryPct >= 80);
    assert.ok(b.avaliacao.items.length >= 10);
    const checkItem = (it: AcademyAssessmentItem) => {
      assert.equal(new Set(it.options).size, it.options.length, `${it.id}: opções únicas`);
      assert.ok(it.correctIndex >= 0 && it.correctIndex < it.options.length);
      checkCompetency(it.competencyId, lesson, it.id);
      if (it.remediation.trapId) assert.ok(trapIds.has(it.remediation.trapId), `${it.id}: remediação aponta para armadilha real`);
      if (it.remediation.sectionId) assert.ok(b.exposicao.sections.some((s) => s.id === it.remediation.sectionId));
    };
    b.avaliacao.items.forEach(checkItem);
    b.avaliacao.remediationChecks.forEach(checkItem);
    // Toda competência avaliada tem check de remediação correspondente
    for (const cid of new Set(b.avaliacao.items.map((i) => i.competencyId))) {
      assert.ok(b.avaliacao.remediationChecks.some((r) => r.competencyId === cid), `check de remediação para ${cid}`);
    }

    if (lesson.legacyReviewLessonId) {
      assert.ok(findLessonLocation(undefined, undefined, lesson.legacyReviewLessonId), 'ponte com Revisão Rápida legada existe');
    }
  }
  assert.ok(ACADEMY_LESSONS.length >= 4, 'GR101 U1 (1.1–1.3) + abertura de GR102 U1 registadas');
});

test('Motor da Academia: G2P cobre todos os itens de voz alta/parsing; PT→GR aceita formas legítimas e distingue diacríticos', () => {
  const l = GR101_U1_L1;
  for (const lesson of ACADEMY_LESSONS) {
    const surfaces = [
      ...lesson.blocks.voz_alta.items.flatMap((r) => r.greek.split(' · ')),
      ...lesson.blocks.analise.items.map((p) => p.surface),
    ];
    for (const part of surfaces) {
      for (const w of part.split(/\s+/).filter(Boolean)) {
        for (const sys of ['erasmian', 'koine'] as const) {
          const a = analyzeGreekWord(w, sys);
          assert.ok(a.ipa.length > 0 && a.units.length > 0, `${lesson.id} G2P (${sys}) ${w}`);
        }
      }
    }
    for (const ex of lesson.blocks.workbook.ptToGr) {
      assert.equal(gradePtToGr(ex, ex.referenceGreek).status, 'exact', `${lesson.id}.${ex.id}: referência aceite`);
      assert.equal(gradePtToGr(ex, '').status, 'empty');
    }
  }
  assert.equal(analyzeGreekWord('ἀρχῇ', 'erasmian').syllables.length, 2);
  assert.equal(analyzeGreekWord('Γαΐῳ', 'erasmian').syllables.length, 3);

  const pg2 = l.blocks.workbook.ptToGr.find((x) => x.id === 'w-pg2')!;
  assert.equal(gradePtToGr(pg2, 'ὁ θεὸς φῶς ἐστιν.').status, 'exact');
  assert.equal(gradePtToGr(pg2, 'ὁ θεὸς φῶς ἐστι').status, 'exact');
  assert.equal(gradePtToGr(pg2, 'ο θεος φως εστιν').status, 'diacritics');
  assert.equal(gradePtToGr(pg2, '').status, 'empty');
  assert.equal(gradePtToGr(pg2, 'ὁ λόγος').status, 'incorrect');

  const rub = l.blocks.workbook.grToPt[0]!.rubric;
  assert.equal(rubricPct(['r1', 'r2', 'r3'], rub), 100);
  assert.equal(rubricPct(['r1', 'r2', 'r4'], rub), 67);
});

test('Motor da Academia: gate ≥80% global + remediação dirigida por competência e EWMA de domínio', () => {
  const items = GR101_U1_L1.blocks.avaliacao.items;
  const allRight: Record<string, number> = Object.fromEntries(items.map((i) => [i.id, i.correctIndex]));
  const perfect = scoreAssessment(GR101_U1_L1, allRight);
  assert.equal(perfect.pct, 100);
  assert.equal(perfect.passed, true);
  assert.equal(perfect.needsRemediation.length, 0);
  assert.equal(canCompleteAcademyLesson(perfect, new Set()), true);

  // 12/14 = 86% global (passa global), mas 1/2 numa competência = 50% → exige check dirigido antes do carimbo
  const oneMiss: Record<string, number> = { ...allRight, a3: (items.find((i) => i.id === 'a3')!.correctIndex + 1) % 4 };
  const r = scoreAssessment(GR101_U1_L1, oneMiss);
  assert.equal(r.correct, 13);
  assert.equal(r.pct, 93);
  assert.equal(r.passed, true);
  assert.equal(r.needsRemediation.length, 1);
  assert.equal(r.needsRemediation[0]!.competencyId, 'gr101.phon.gamma_nasal');
  assert.ok(r.needsRemediation[0]!.check);
  assert.equal(canCompleteAcademyLesson(r, new Set()), false);
  assert.equal(canCompleteAcademyLesson(r, new Set(['gr101.phon.gamma_nasal'])), true);

  // 4 erros = 10/14 = 71% < 80% → não conclui mesmo fazendo checks
  const fourMiss = { ...allRight };
  for (const id of ['a1', 'a3', 'a5', 'a7']) {
    const it = items.find((i) => i.id === id)!;
    fourMiss[id] = (it.correctIndex + 1) % it.options.length;
  }
  const low = scoreAssessment(GR101_U1_L1, fourMiss);
  assert.equal(low.pct, 71);
  assert.equal(low.passed, false);
  assert.equal(canCompleteAcademyLesson(low, new Set(low.needsRemediation.map((x) => x.competencyId))), false);

  const now = 1_800_000_000_000;
  const first = mergeCompetencyMastery(undefined, 'gr101.phon.gamma_nasal', GR101_U1_L1, 50, 2, 1, now);
  assert.equal(first.masteryPct, 50);
  assert.equal(first.lapses, 1);
  const second = mergeCompetencyMastery(first, 'gr101.phon.gamma_nasal', GR101_U1_L1, 100, 1, 1, now + 1000);
  assert.equal(second.masteryPct, 80);
  assert.equal(second.seen, 3);
  assert.equal(second.correct, 2);
});

test('Reader PT & aliases: 1 João inteiro e passagens-modelo da Bancada não exibem inglês cru', async () => {
  const { getAcademyLessonById } = await import('../data/academy');
  for (const alias of [GR101_U1_L1.id, GR101_U1_L1.code, 'GR101.1', 'GR101.1.1']) {
    assert.equal(getAcademyLessonById(alias)?.id, GR101_U1_L1.id, `alias ${alias}`);
  }
  const { getNativeChapter, getNativeVerseById } = await import('../db/nativeCorpusRepository');
  const { hasReaderGlossPt } = await import('../data/readerGlossPt');

  const ch1 = await getNativeChapter(62, 1);
  assert.equal(ch1.length, 10);
  assert.equal(ch1.at(-1)?.refLabel, '1 João 1:10');

  const verses = [];
  for (let c = 1; c <= 5; c++) verses.push(...(await getNativeChapter(62, c)));
  const modelAndAcademyIds = new Set([
    'JHN.1.1', 'JHN.1.4', 'JHN.1.10', 'JHN.1.13', 'JHN.1.18', 'JHN.8.12', '3JN.1.1',
    'MAT.8.9', 'LUK.3.16', 'MRK.1.41', 'TIT.2.13', 'HEB.2.9', 'EPH.1.3', 'EPH.1.14',
    'PHP.2.6', 'ROM.5.1', 'ROM.8.3', 'HEB.1.1', 'HEB.1.3',
    ...ACADEMY_LESSONS.flatMap((l) => l.blocks.leitura.verseIds),
    ...ACADEMY_LESSONS.flatMap((l) => l.blocks.workbook.grToPt.map((ex) => ex.verseId)),
  ]);
  for (const id of modelAndAcademyIds) {
    const v = await getNativeVerseById(id);
    assert.ok(v, `versículo ${id}`);
    if (!verses.some((x) => x.id === v.id)) verses.push(v);
  }
  const uncovered: string[] = [];
  for (const v of verses) {
    for (const t of v.tokens) {
      if (!t.strongs || t.strongs.startsWith('G0000')) continue;
      const pt = CURATED_BY_STRONGS.has(t.strongs) || hasReaderGlossPt(t.strongs) || !t.lexiconDef.startsWith('[Base EN]');
      if (!pt) uncovered.push(`${v.id} ${t.surface} ${t.strongs}: ${t.glossPt}`);
    }
  }
  assert.deepEqual(uncovered.slice(0, 10), [], `Tokens sem PT em 1Jo/modelo: ${uncovered.length}`);
  const v5 = ch1.find((v) => v.id === '1JN.1.5')!;
  assert.equal(v5.tokens.find((t) => t.strongs === 'G31')?.glossPt, 'mensagem, anúncio');
  assert.equal(v5.tokens.find((t) => t.strongs === 'G4653')?.glossPt, 'trevas, escuridão');
  const v118 = await getNativeVerseById('JHN.1.18');
  assert.match(v118?.tokens.find((t) => t.strongs === 'G2859')?.glossPt ?? '', /seio/);
  assert.equal(v118?.tokens.find((t) => t.strongs === 'G1834')?.glossPt, 'expor, explicar, dar a conhecer');
  const vMc23 = await getNativeVerseById('MRK.2.3');
  assert.equal(vMc23?.tokens.find((t) => t.strongs === 'G3885')?.glossPt, 'paralítico');
  const vMc29 = await getNativeVerseById('MRK.2.9');
  assert.match(vMc29?.tokens.find((t) => t.strongs === 'G2123')?.glossPt ?? '', /mais fácil/);
  const vMt1820 = await getNativeVerseById('MAT.18.20');
  assert.match(vMt1820?.tokens.find((t) => t.strongs === 'G3757')?.glossPt ?? '', /onde/);
});

test('Trilho GR101 U1 + GR102 U1–U3 completas: progressão determinística, revisão espiral, ligações por capítulo e gate nas 15 lições', () => {
  const SEMESTER_ONE_LESSONS = ACADEMY_LESSONS.filter((lesson) => lesson.semester === 1);
  assert.deepEqual(
    SEMESTER_ONE_LESSONS.map((l) => l.id),
    [
      'gr101-u1-l1', 'gr101-u1-l2', 'gr101-u1-l3',
      'gr102-u1-l1', 'gr102-u1-l2', 'gr102-u1-l3', 'gr102-u1-l4',
      'gr102-u2-l1', 'gr102-u2-l2', 'gr102-u2-l3', 'gr102-u2-l4',
      'gr102-u3-l1', 'gr102-u3-l2', 'gr102-u3-l3', 'gr102-u3-l4',
    ],
  );
  assert.ok(SEMESTER_ONE_LESSONS.every((l) => l.status === 'published' && l.schema === 'academy.v1' && l.semester === 1));
  assert.equal(new Set(SEMESTER_ONE_LESSONS.map((l) => l.id)).size, 15);
  assert.equal(SEMESTER_ONE_LESSONS.filter((l) => l.summaryWatchPt && l.anchorLabel && l.readingTrackHint).length, 15);

  // GR101 U1 fechada (3) + GR102 U1 (4) + GR102 U2 (4) + GR102 U3 fechada (4); resumo de unidade derivado de dados
  const groups = groupAcademyLessonsByUnit(SEMESTER_ONE_LESSONS);
  assert.deepEqual(
    groups.map((g) => [g.courseId, g.unitIndex, g.lessons.length]),
    [['GR101', 1, 3], ['GR102', 1, 4], ['GR102', 2, 4], ['GR102', 3, 4]],
  );
  for (const g of groups) assert.ok(g.lessons[0]?.unitSummaryPt && g.lessons[0].unitSummaryPt.length > 40, `resumo de ${g.key}`);
  assert.match(GR102_U2_L1.unitSummaryPt ?? '', /3\.ª decl|Terceira decl/i);
  assert.match(GR102_U3_L1.unitSummaryPt ?? '', /numerais|reflexos/i);

  // SM-2 idempotente por Strong entre as 15 lições
  const uniqueStrongs = countUniqueAcademyLemmas(SEMESTER_ONE_LESSONS);
  const allItems = SEMESTER_ONE_LESSONS.flatMap((l) => l.blocks.lexico.items);
  assert.equal(uniqueStrongs, new Set(allItems.map((i) => i.strongs)).size);
  assert.ok(uniqueStrongs >= 80 && uniqueStrongs < allItems.length, `SM-2 deduplica lemas partilhados (${uniqueStrongs} de ${allItems.length})`);

  // Revisão espiral explícita: GR101 · 1.3 e cada nova lição de GR102 avaliam competências anteriores
  const assessed = (l: typeof GR102_U1_L1) => new Set(l.blocks.avaliacao.items.map((i) => i.competencyId));
  const l3Assessed = assessed(GR101_U1_L3);
  for (const id of ['gr101.phon.gamma_nasal', 'gr101.phon.breathings_accents', 'gr101.phon.vowels', 'gr101.phon.syllabification', 'gr101.phon.clitics']) {
    assert.ok(l3Assessed.has(id), `revisão espiral em GR101 · 1.3 avalia ${id}`);
  }
  const spiralExpectations: Array<[typeof GR102_U1_L1, string[]]> = [
    [GR102_U1_L2, ['gr102.morph.adjectives', 'gr102.syntax.attr_pred', 'gr102.morph.article', 'gr102.morph.decl1', 'gr102.morph.decl2', 'gr102.clause.core']],
    [GR102_U1_L3, ['gr102.morph.pronouns', 'gr102.syntax.attr_pred', 'gr102.clause.core', 'gr102.syntax.prep_case', 'gr102.morph.article']],
    [GR102_U1_L4, ['gr102.syntax.prep_system', 'gr102.syntax.prep_case', 'gr102.clause.core', 'gr102.morph.article', 'gr102.morph.pronouns', 'gr102.syntax.attr_pred']],
    [GR102_U2_L1, ['gr102.morph.decl3', 'gr102.morph.article', 'gr102.morph.adjectives', 'gr102.morph.pronouns', 'gr102.clause.core']],
    [GR102_U2_L2, ['gr102.morph.decl3_extended', 'gr102.morph.decl3', 'gr102.morph.pronouns', 'gr102.syntax.attr_pred', 'gr102.clause.core', 'gr102.lex.fellowship_kingdom']],
    [GR102_U2_L3, ['gr102.morph.comparison', 'gr102.morph.adjectives', 'gr102.syntax.attr_pred', 'gr102.morph.pronouns', 'gr102.clause.core', 'gr102.lex.fellowship_kingdom']],
    [GR102_U2_L4, ['gr102.syntax.nominal_groups', 'gr102.syntax.attr_pred', 'gr102.morph.pronouns', 'gr102.morph.decl3_extended', 'gr102.clause.core', 'gr102.lex.fellowship_kingdom']],
    [GR102_U3_L1, ['gr102.morph.numerals', 'gr102.morph.reflexive_reciprocal', 'gr102.morph.decl3_extended', 'gr102.syntax.nominal_groups', 'gr102.clause.core', 'gr102.lex.fellowship_kingdom']],
    [GR102_U3_L2, ['gr102.morph.other_possessive', 'gr102.morph.pronouns', 'gr102.syntax.attr_pred', 'gr102.syntax.nominal_groups', 'gr102.clause.core', 'gr102.lex.fellowship_kingdom']],
    [GR102_U3_L3, ['gr102.syntax.correlatives_article', 'gr102.morph.article', 'gr102.morph.comparison', 'gr102.syntax.nominal_groups', 'gr102.clause.core', 'gr102.lex.fellowship_kingdom']],
    [GR102_U3_L4, ['gr102.syntax.nominal_synthesis', 'gr102.syntax.nominal_groups', 'gr102.syntax.correlatives_article', 'gr102.morph.pronouns', 'gr102.syntax.attr_pred', 'gr102.clause.core', 'gr102.lex.fellowship_kingdom']],
  ];
  for (const [lesson, ids] of spiralExpectations) {
    const set = assessed(lesson);
    for (const id of ids) assert.ok(set.has(id as never), `${lesson.code} avalia ${id}`);
  }
  // Pontes com as 41 lições legadas preservadas (m2-l1..m2-l4 reativadas conforme o tópico de cada lição)
  assert.equal(GR102_U1_L1.legacyReviewLessonId, 'm2-l1');
  assert.equal(GR102_U1_L4.legacyReviewLessonId, 'm2-l2');
  assert.equal(GR102_U2_L1.legacyReviewLessonId, 'm2-l3');
  assert.equal(GR102_U1_L2.legacyReviewLessonId, 'm2-l4');
  assert.equal(GR102_U1_L3.legacyReviewLessonId, 'm2-l4');
  assert.equal(GR102_U2_L2.legacyReviewLessonId, 'm2-l3');
  assert.equal(GR102_U2_L3.legacyReviewLessonId, 'm2-l4');
  assert.equal(GR102_U2_L4.legacyReviewLessonId, 'm2-l2');
  assert.equal(GR102_U3_L1.legacyReviewLessonId, 'm2-l4');
  assert.equal(GR102_U3_L2.legacyReviewLessonId, 'm2-l1');
  assert.equal(GR102_U3_L3.legacyReviewLessonId, 'm2-l2');
  assert.equal(GR102_U3_L4.legacyReviewLessonId, 'm2-l3');

  // Índice capítulo → lições da Academia (sem hardcodes na Leitura Contínua)
  const jo1 = getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 43, 1);
  assert.deepEqual(jo1.map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr101-u1-l1', 'Jo 1:1–4'],
    ['gr101-u1-l2', 'Jo 1:5–11'],
    ['gr102-u1-l1', 'Jo 1:12–14, 16–18'],
    ['gr102-u1-l2', 'Jo 1:19–28'],
    ['gr102-u1-l3', 'Jo 1:9, 29–42'],
    ['gr102-u1-l4', 'Jo 1:43–51'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 62, 1).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr101-u1-l1', '1Jo 1:5'],
    ['gr101-u1-l3', '1Jo 1:6–10'],
    ['gr102-u2-l4', '1Jo 1:1–4'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 62, 2).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u1-l4', '1Jo 2:1–6'],
    ['gr102-u2-l1', '1Jo 2:15–17'],
    ['gr102-u2-l2', '1Jo 2:7–14'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 62, 4).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u2-l3', '1Jo 4:1–6'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 43, 4).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u2-l2', 'Jo 4:19–24'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 43, 15).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u2-l3', 'Jo 15:13'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 41, 1).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u2-l4', 'Mc 1:1–8'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 41, 4).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u2-l3', 'Mc 4:30–32'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 40, 6).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u2-l1', 'Mt 6:9–13'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 41, 2).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u3-l1', 'Mc 2:3–11'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 62, 5).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u3-l1', '1Jo 5:6–9'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 43, 14).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u3-l2', 'Jo 14:15–21'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 41, 3).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u3-l2', 'Mc 3:31–35'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 41, 12).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u3-l3', 'Mc 12:28–34'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 40, 16).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u3-l3', 'Mt 16:13–17'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 62, 3).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u3-l4', '1Jo 3:1–10'],
  ]);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 41, 10).map((x) => [x.lesson.id, x.spanLabel]), [
    ['gr102-u1-l2', 'Mc 10:18'],
    ['gr102-u3-l4', 'Mc 10:42–45'],
  ]);
  // grToPt (1 Jo 4:7; Mt 18:20; Rm 8:9) alimenta cobertura Reader PT, não o índice de leitura contínua
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 40, 18), []);
  assert.deepEqual(getAcademyLessonsForChapter(SEMESTER_ONE_LESSONS, 45, 1), []);

  // Gate global + por competência (direto ou rc-*) em todas as 15 lições + distribuição da chave
  for (const lesson of SEMESTER_ONE_LESSONS) {
    const items = lesson.blocks.avaliacao.items;
    const keyPositions = new Set(items.map((i) => i.correctIndex));
    assert.ok(keyPositions.size >= 2, `${lesson.id}: chave não está toda numa só posição`);
    const allRight: Record<string, number> = Object.fromEntries(items.map((i) => [i.id, i.correctIndex]));
    const perfect = scoreAssessment(lesson, allRight);
    assert.equal(perfect.pct, 100, `${lesson.id}: chave perfeita dá 100%`);
    assert.equal(canCompleteAcademyLesson(perfect, new Set()), true, `${lesson.id}: 100% conclui sem remediação`);

    // Derrubar uma competência abaixo de 80% (1 erro se tem 2–3 itens; 2 erros se tem 6) mantém global ≥80%,
    // mas bloqueia a conclusão até o respetivo rc-* passar
    const byComp = new Map<string, typeof items>();
    for (const it of items) byComp.set(it.competencyId, [...(byComp.get(it.competencyId) ?? []), it]);
    const compItems = [...byComp.values()].filter((list) => list.length >= 2).sort((a, b) => a.length - b.length)[0]!;
    const targetComp = compItems[0]!.competencyId;
    let missCount = 1;
    while (Math.round(((compItems.length - missCount) / compItems.length) * 100) >= lesson.blocks.avaliacao.competencyMasteryPct) missCount++;
    const compMiss = { ...allRight };
    for (const it of compItems.slice(0, missCount)) compMiss[it.id] = (it.correctIndex + 1) % it.options.length;
    const r = scoreAssessment(lesson, compMiss);
    assert.ok(r.pct >= lesson.blocks.avaliacao.passPct, `${lesson.id}: ${missCount} erro(s) mantém global ≥${lesson.blocks.avaliacao.passPct}% (${r.pct}%)`);
    assert.equal(canCompleteAcademyLesson(r, new Set()), false, `${lesson.id}: competência ${targetComp} <80% bloqueia`);
    assert.ok(r.needsRemediation.some((x) => x.competencyId === targetComp && x.check), `${lesson.id}: check dirigido para ${targetComp}`);
    assert.equal(canCompleteAcademyLesson(r, new Set([targetComp])), true, `${lesson.id}: desbloqueia após check`);

    // Derrubar metade dos itens → global <80% nunca conclui, mesmo com todos os checks
    const halfMiss = { ...allRight };
    for (const it of items.slice(0, Math.ceil(items.length / 2))) halfMiss[it.id] = (it.correctIndex + 1) % it.options.length;
    const low = scoreAssessment(lesson, halfMiss);
    assert.equal(low.passed, false);
    assert.equal(canCompleteAcademyLesson(low, new Set(low.needsRemediation.map((x) => x.competencyId))), false);
  }

  // Seletor Hoje/Academia: vazio → GR101 · 1.1; parcial → bloco seguinte; nunca salta lacunas; fecha U1 → abre U2; todas → última p/ revisão
  const rec = (id: string, blocks: string[], completed = false) => ({ lessonId: id, completedBlocks: blocks as never[], completed, bestOverallPct: completed ? 93 : 0 });
  const doneUpTo = (lastId: string) => {
    const out: Record<string, ReturnType<typeof rec>> = {};
    for (const l of SEMESTER_ONE_LESSONS) {
      out[l.id] = rec(l.id, [], true);
      if (l.id === lastId) break;
    }
    return out;
  };

  const c0 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, {});
  assert.equal(c0.lesson?.id, 'gr101-u1-l1');
  assert.equal(c0.nextBlock, 'objetivos');
  assert.equal(c0.isFresh, true);
  assert.equal(c0.totalCount, 15);

  const c1 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, { 'gr101-u1-l1': rec('gr101-u1-l1', ['objetivos', 'exposicao']) });
  assert.equal(c1.lesson?.id, 'gr101-u1-l1');
  assert.equal(c1.nextBlock, 'voz_alta');
  assert.equal(getAcademyNextBlock(rec('gr101-u1-l1', ['objetivos'], true)), 'objetivos');

  const c2 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, {
    ...doneUpTo('gr102-u1-l4'),
    'gr101-u1-l2': undefined as never, // lacuna em GR101 · 1.2 impede saltar mesmo com GR102 concluída
  });
  assert.equal(c2.lesson?.id, 'gr101-u1-l2');
  assert.equal(c2.completedCount, 6);

  const c3 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, doneUpTo('gr101-u1-l3'));
  assert.equal(c3.lesson?.id, 'gr102-u1-l1');
  assert.equal(c3.allCompleted, false);

  const c4 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, doneUpTo('gr102-u1-l1'));
  assert.equal(c4.lesson?.id, 'gr102-u1-l2');
  assert.equal(c4.completedCount, 4);

  const c7 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, doneUpTo('gr102-u1-l4'));
  assert.equal(c7.lesson?.id, 'gr102-u2-l1');
  assert.equal(c7.completedCount, 7);
  assert.equal(c7.allCompleted, false);

  const c8 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, doneUpTo('gr102-u2-l1'));
  assert.equal(c8.lesson?.id, 'gr102-u2-l2');
  assert.equal(c8.completedCount, 8);
  assert.equal(c8.allCompleted, false);

  const c9 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, doneUpTo('gr102-u2-l2'));
  assert.equal(c9.lesson?.id, 'gr102-u2-l3');
  assert.equal(c9.completedCount, 9);
  assert.equal(c9.allCompleted, false);

  const c10 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, doneUpTo('gr102-u2-l3'));
  assert.equal(c10.lesson?.id, 'gr102-u2-l4');
  assert.equal(c10.completedCount, 10);
  assert.equal(c10.allCompleted, false);

  const c11 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, doneUpTo('gr102-u2-l4'));
  assert.equal(c11.allCompleted, false);
  assert.equal(c11.completedCount, 11);
  assert.equal(c11.lesson?.id, 'gr102-u3-l1');
  assert.equal(c11.nextBlock, 'objetivos');

  const c12 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, doneUpTo('gr102-u3-l1'));
  assert.equal(c12.allCompleted, false);
  assert.equal(c12.completedCount, 12);
  assert.equal(c12.lesson?.id, 'gr102-u3-l2');
  assert.equal(c12.nextBlock, 'objetivos');

  const c13 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, doneUpTo('gr102-u3-l2'));
  assert.equal(c13.allCompleted, false);
  assert.equal(c13.completedCount, 13);
  assert.equal(c13.lesson?.id, 'gr102-u3-l3');
  assert.equal(c13.nextBlock, 'objetivos');

  const c14 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, doneUpTo('gr102-u3-l3'));
  assert.equal(c14.allCompleted, false);
  assert.equal(c14.completedCount, 14);
  assert.equal(c14.lesson?.id, 'gr102-u3-l4');
  assert.equal(c14.nextBlock, 'objetivos');

  const c15 = selectAcademyCurrentLesson(SEMESTER_ONE_LESSONS, doneUpTo('gr102-u3-l4'));
  assert.equal(c15.allCompleted, true);
  assert.equal(c15.completedCount, 15);
  assert.equal(c15.lesson?.id, 'gr102-u3-l4');
  assert.equal(c15.nextBlock, 'objetivos');

  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr101-u1-l3', 1)?.id, 'gr102-u1-l1');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u1-l1', 1)?.id, 'gr102-u1-l2');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u1-l4', 1)?.id, 'gr102-u2-l1');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u2-l1', 1)?.id, 'gr102-u2-l2');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u2-l1', -1)?.id, 'gr102-u1-l4');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u2-l2', 1)?.id, 'gr102-u2-l3');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u2-l3', 1)?.id, 'gr102-u2-l4');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u2-l4', 1)?.id, 'gr102-u3-l1');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u2-l4', -1)?.id, 'gr102-u2-l3');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u3-l1', 1)?.id, 'gr102-u3-l2');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u3-l1', -1)?.id, 'gr102-u2-l4');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u3-l2', 1)?.id, 'gr102-u3-l3');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u3-l2', -1)?.id, 'gr102-u3-l1');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u3-l3', 1)?.id, 'gr102-u3-l4');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u3-l3', -1)?.id, 'gr102-u3-l2');
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u3-l4', 1), undefined);
  assert.equal(getAdjacentAcademyLesson(SEMESTER_ONE_LESSONS, 'gr102-u3-l4', -1)?.id, 'gr102-u3-l3');
});

test('GR201 · 1.1: modelo abre após GR102, mantém ligações e gate por competência', () => {
  const lesson = ACADEMY_LESSONS.find((l) => l.id === 'gr201-u1-l1')!;
  assert.equal(lesson.status, 'model_for_review');
  assert.equal(lesson.semester, 2);
  assert.equal(ACADEMY_LESSONS.length, 24);
  assert.equal(getAdjacentAcademyLesson(ACADEMY_LESSONS, 'gr102-u3-l4', 1)?.id, lesson.id);
  const completed = Object.fromEntries(ACADEMY_LESSONS.slice(0, 15).map((l) => [l.id, { lessonId: l.id, completed: true, completedBlocks: [], bestOverallPct: 100 }]));
  const next = selectAcademyCurrentLesson(ACADEMY_LESSONS, completed);
  assert.equal(next.lesson?.id, lesson.id);
  assert.equal(next.allCompleted, false);
  assert.ok(getAcademyLessonsForChapter(ACADEMY_LESSONS, 62, 1).some((link) => link.lesson.id === lesson.id && link.spanLabel === '1Jo 1:5–8'));
  const items = lesson.blocks.avaliacao.items;
  const answers = Object.fromEntries(items.map((i) => [i.id, i.correctIndex]));
  const result = scoreAssessment(lesson, answers);
  assert.equal(canCompleteAcademyLesson(result, new Set()), true);
  const bad = { ...answers };
  const first = items.find((i) => i.competencyId === 'gr201.verb.eimi')!;
  bad[first.id] = (first.correctIndex + 1) % first.options.length;
  const partial = scoreAssessment(lesson, bad);
  assert.equal(partial.passed, true);
  assert.ok(partial.needsRemediation.some((x) => x.competencyId === 'gr201.verb.eimi'));
  assert.equal(canCompleteAcademyLesson(partial, new Set()), false);
  assert.equal(canCompleteAcademyLesson(partial, new Set(['gr201.verb.eimi'])), true);
});

test('GR201 · 1.2: espiral, citações lexicais e gate do imperfeito', () => {
  const lesson = ACADEMY_LESSONS.find((l) => l.id === 'gr201-u1-l2')!;
  assert.equal(lesson.status, 'model_for_review');
  assert.equal(getAdjacentAcademyLesson(ACADEMY_LESSONS, 'gr201-u1-l1', 1)?.id, lesson.id);
  const done = Object.fromEntries(ACADEMY_LESSONS.slice(0, 16).map((l) => [l.id, { lessonId: l.id, completed: true, completedBlocks: [], bestOverallPct: 100 }]));
  assert.equal(selectAcademyCurrentLesson(ACADEMY_LESSONS, done).lesson?.id, lesson.id);
  assert.ok(getAcademyLessonsForChapter(ACADEMY_LESSONS, 62, 1).some((l) => l.lesson.id === lesson.id && l.spanLabel === '1Jo 1:1–4'));
  const ids = ['1JN.1.1','1JN.1.2','1JN.1.1','1JN.1.2','1JN.1.7','MRK.1.37','1JN.2.3','1JN.1.4','MRK.1.21','MRK.1.32'];
  for (const [i, item] of lesson.blocks.lexico.items.entries()) {
    const verse = VERSES_BY_ID.get(ids[i]!)!;
    assert.ok(verse[3].normalize('NFC').includes(item.exampleGreek), `${item.strongs}: exemplo citado em ${ids[i]}`);
    assert.ok(verse[4].some(([, strongs]) => `G${strongs}` === item.strongs), `${item.strongs}: Strong na referência`);
  }
  const items = lesson.blocks.avaliacao.items;
  const perfect = Object.fromEntries(items.map((i) => [i.id, i.correctIndex]));
  assert.equal(canCompleteAcademyLesson(scoreAssessment(lesson, perfect), new Set()), true);
  const target = items.find((i) => i.competencyId === 'gr201.verb.imperfect_active')!;
  const wrong = { ...perfect, [target.id]: (target.correctIndex + 1) % target.options.length };
  const result = scoreAssessment(lesson, wrong);
  assert.equal(result.passed, true);
  assert.equal(canCompleteAcademyLesson(result, new Set()), false);
  assert.equal(canCompleteAcademyLesson(result, new Set(['gr201.verb.imperfect_active'])), true);
});

test('GR201 · 1.3: futuro, corpus, progressão e remediação', () => {
  const lesson = ACADEMY_LESSONS.find((l) => l.id === 'gr201-u1-l3')!;
  assert.equal(lesson.status, 'model_for_review');
  assert.equal(getAdjacentAcademyLesson(ACADEMY_LESSONS, 'gr201-u1-l2', 1)?.id, lesson.id);
  const done = Object.fromEntries(ACADEMY_LESSONS.slice(0, 17).map((l) => [l.id, { lessonId: l.id, completed: true, completedBlocks: [], bestOverallPct: 100 }]));
  assert.equal(selectAcademyCurrentLesson(ACADEMY_LESSONS, done).lesson?.id, lesson.id);
  assert.ok(getAcademyLessonsForChapter(ACADEMY_LESSONS, 62, 3).some((l) => l.lesson.id === lesson.id && l.spanLabel === '1Jo 3:1–4'));
  const ids = ['1JN.3.2','1JN.3.2','JHN.14.21','JHN.14.15','JHN.14.16','JHN.14.16','JHN.14.17','1JN.3.2','JHN.14.16','1JN.3.2'];
  for (const [i, item] of lesson.blocks.lexico.items.entries()) {
    const verse = VERSES_BY_ID.get(ids[i]!)!;
    assert.ok(verse[3].normalize('NFC').includes(item.exampleGreek), `${item.strongs}: exemplo em ${ids[i]}`);
    assert.ok(verse[4].some(([, strongs]) => `G${strongs}` === item.strongs));
  }
  for (const [id, word, strongs, morph] of [
    ['JHN.14.15','τηρήσετε',5083,'V-FAI-2P'], ['JHN.14.16','ἐρωτήσω',2065,'V-FAI-1S'],
    ['JHN.14.16','δώσει',1325,'V-FAI-3S'], ['JHN.14.17','ἔσται',1510,'V-FMI-3S'],
    ['1JN.3.2','ἐσόμεθα',1510,'V-FMI-1P'], ['1JN.3.2','ὀψόμεθα',3708,'V-FMI-1P'],
  ] as const) assert.ok(VERSES_BY_ID.get(id)![4].some(([sf, s, m]) => sf === word && s === strongs && m === morph), `${id}: ${word}`);
  const items = lesson.blocks.avaliacao.items;
  const perfect = Object.fromEntries(items.map((i) => [i.id, i.correctIndex]));
  assert.equal(canCompleteAcademyLesson(scoreAssessment(lesson, perfect), new Set()), true);
  for (const competency of lesson.competencies) {
    const target = items.find((i) => i.competencyId === competency)!;
    const result = scoreAssessment(lesson, { ...perfect, [target.id]: (target.correctIndex + 1) % target.options.length });
    assert.equal(result.passed, true);
    assert.equal(canCompleteAcademyLesson(result, new Set()), false);
    assert.equal(canCompleteAcademyLesson(result, new Set([competency])), true);
    assert.ok(lesson.blocks.avaliacao.remediationChecks.some((q) => q.competencyId === competency));
  }
});

test('GR201 · 1.4: aoristo no corpus, progressão e remediação por competência', () => {
  const lesson = ACADEMY_LESSONS.find((l) => l.id === 'gr201-u1-l4')!;
  assert.equal(lesson.status, 'model_for_review');
  assert.equal(getAdjacentAcademyLesson(ACADEMY_LESSONS, 'gr201-u1-l3', 1)?.id, lesson.id);
  const done = Object.fromEntries(ACADEMY_LESSONS.slice(0, 18).map((l) => [l.id, { lessonId: l.id, completed: true, completedBlocks: [], bestOverallPct: 100 }]));
  assert.equal(selectAcademyCurrentLesson(ACADEMY_LESSONS, done).lesson?.id, lesson.id);
  assert.ok(getAcademyLessonsForChapter(ACADEMY_LESSONS, 62, 4).some((l) => l.lesson.id === lesson.id && l.spanLabel === '1Jo 4:8–11'));
  const ids = ['1JN.4.10', '1JN.4.10', '1JN.4.10', '1JN.4.10', '1JN.4.10', '1JN.4.10', 'MRK.1.18', 'MRK.1.20', 'MRK.1.21', 'MRK.1.17', 'MRK.1.19', '1JN.4.10'];
  for (const [i, item] of lesson.blocks.lexico.items.entries()) {
    const verse = VERSES_BY_ID.get(ids[i]!)!;
    assert.ok(verse[3].normalize('NFC').includes(item.exampleGreek), `${item.strongs}: exemplo em ${ids[i]}`);
    assert.ok(verse[4].some(([, strongs]) => `G${strongs}` === item.strongs));
  }
  for (const [id, word, strongs, morph] of [
    ['1JN.4.10', 'ἠγάπησεν', 25, 'V-AAI-3S'], ['1JN.4.10', 'ἀπέστειλεν', 649, 'V-AAI-3S'],
    ['1JN.4.9', 'ἀπέσταλκεν', 649, 'V-XAI-3S'], ['MRK.1.18', 'ἠκολούθησαν', 190, 'V-AAI-3P'],
    ['MRK.1.20', 'ἐκάλεσεν', 2564, 'V-AAI-3S'], ['MRK.1.21', 'ἐδίδασκεν', 1321, 'V-IAI-3S'],
    ['JHN.14.21', 'ἀγαπήσω', 25, 'V-FAI-1S'],
  ] as const) assert.ok(VERSES_BY_ID.get(id)![4].some(([sf, s, m]) => sf === word && s === strongs && m === morph), `${id}: ${word}`);
  const items = lesson.blocks.avaliacao.items;
  const perfect = Object.fromEntries(items.map((i) => [i.id, i.correctIndex]));
  assert.equal(canCompleteAcademyLesson(scoreAssessment(lesson, perfect), new Set()), true);
  for (const competency of lesson.competencies) {
    const target = items.find((i) => i.competencyId === competency)!;
    const result = scoreAssessment(lesson, { ...perfect, [target.id]: (target.correctIndex + 1) % target.options.length });
    assert.equal(result.passed, true);
    assert.equal(canCompleteAcademyLesson(result, new Set()), false);
    assert.equal(canCompleteAcademyLesson(result, new Set([competency])), true);
    assert.ok(lesson.blocks.avaliacao.remediationChecks.some((q) => q.competencyId === competency));
  }
});

test('GR201 · 1.5: segundo aoristo no corpus, progressão e remediação', () => {
  const lesson = ACADEMY_LESSONS.find((l) => l.id === 'gr201-u1-l5')!;
  assert.equal(lesson.status, 'model_for_review');
  assert.equal(lesson.blocks.leitura.track, 'john');
  assert.equal(getAdjacentAcademyLesson(ACADEMY_LESSONS, 'gr201-u1-l4', 1)?.id, lesson.id);
  const done = Object.fromEntries(ACADEMY_LESSONS.slice(0, 19).map((l) => [l.id, { lessonId: l.id, completed: true, completedBlocks: [], bestOverallPct: 100 }]));
  assert.equal(selectAcademyCurrentLesson(ACADEMY_LESSONS, done).lesson?.id, lesson.id);
  assert.ok(getAcademyLessonsForChapter(ACADEMY_LESSONS, 43, 1).some((l) => l.lesson.id === lesson.id && l.spanLabel === 'Jo 1:9–12'));
  const ids = ['JHN.1.12', 'JHN.1.11', 'MRK.1.16', 'JHN.1.11', 'JHN.1.10', 'JHN.1.10', 'JHN.1.10', 'JHN.1.9', 'JHN.1.12', 'JHN.1.12', 'JHN.1.12', 'MRK.1.20'];
  for (const [i, item] of lesson.blocks.lexico.items.entries()) {
    const verse = VERSES_BY_ID.get(ids[i]!)!;
    assert.ok(verse[3].normalize('NFC').includes(item.exampleGreek), `${item.strongs}: exemplo em ${ids[i]}`);
    assert.ok(verse[4].some(([, strongs]) => `G${strongs}` === item.strongs));
  }
  for (const [id, word, strongs, morph] of [
    ['JHN.1.12', 'ἔλαβον', 2983, 'V-AAI-3P'], ['JHN.1.16', 'ἐλάβομεν', 2983, 'V-AAI-1P'],
    ['JHN.1.11', 'παρέλαβον', 3880, 'V-AAI-3P'], ['JHN.1.11', 'ἦλθεν', 2064, 'V-AAI-3S'],
    ['MRK.1.16', 'εἶδεν', 3708, 'V-AAI-3S'], ['JHN.1.10', 'ἐγένετο', 1096, 'V-AMI-3S'],
    ['JHN.1.15', 'εἶπον', 3004, 'V-AAI-1S'], ['JHN.1.39', 'ἦλθαν', 2064, 'V-AAI-3P'],
  ] as const) assert.ok(VERSES_BY_ID.get(id)![4].some(([sf, s, m]) => sf === word && s === strongs && m === morph), `${id}: ${word}`);
  const items = lesson.blocks.avaliacao.items;
  const perfect = Object.fromEntries(items.map((i) => [i.id, i.correctIndex]));
  assert.equal(canCompleteAcademyLesson(scoreAssessment(lesson, perfect), new Set()), true);
  for (const competency of lesson.competencies) {
    const target = items.find((i) => i.competencyId === competency)!;
    const result = scoreAssessment(lesson, { ...perfect, [target.id]: (target.correctIndex + 1) % target.options.length });
    assert.equal(result.passed, true);
    assert.equal(canCompleteAcademyLesson(result, new Set()), false);
    assert.equal(canCompleteAcademyLesson(result, new Set([competency])), true);
    assert.ok(lesson.blocks.avaliacao.remediationChecks.some((q) => q.competencyId === competency));
  }
});

test('GR201 · 1.6: presente médio-passivo no corpus, progressão e gates', () => {
  const lesson = ACADEMY_LESSONS.find((l) => l.id === 'gr201-u1-l6')!;
  assert.equal(lesson.status, 'model_for_review');
  assert.equal(lesson.blocks.leitura.track, 'mark');
  assert.equal(getAdjacentAcademyLesson(ACADEMY_LESSONS, 'gr201-u1-l5', 1)?.id, lesson.id);
  const done = Object.fromEntries(ACADEMY_LESSONS.slice(0, 20).map((l) => [l.id, { lessonId: l.id, completed: true, completedBlocks: [], bestOverallPct: 100 }]));
  assert.equal(selectAcademyCurrentLesson(ACADEMY_LESSONS, done).lesson?.id, lesson.id);
  assert.ok(getAcademyLessonsForChapter(ACADEMY_LESSONS, 41, 2).some((l) => l.lesson.id === lesson.id && l.spanLabel === 'Mc 2:3–8'));
  const ids = ['MRK.2.3', 'MRK.2.5', 'MRK.2.5', 'MRK.2.5', 'MRK.2.8', 'MRK.2.7', 'MRK.2.5', 'MRK.2.10', 'MRK.2.7', 'JHN.1.12', 'MRK.1.16', '1JN.4.10'];
  for (const [i, item] of lesson.blocks.lexico.items.entries()) {
    const verse = VERSES_BY_ID.get(ids[i]!)!;
    assert.ok(verse[3].normalize('NFC').includes(item.exampleGreek), `${item.strongs}: exemplo em ${ids[i]}`);
    assert.ok(verse[4].some(([sf, strongs]) => `G${strongs}` === item.strongs && sf === item.exampleGreek), `${item.strongs}: forma no verso`);
  }
  for (const [id, word, strongs, morph] of [
    ['MRK.2.3', 'ἔρχονται', 2064, 'V-PMI-3P'], ['MRK.2.5', 'ἀφίενταί', 863, 'V-PPI-3P'],
    ['MRK.2.8', 'διαλογίζεσθε', 1260, 'V-PMI-2P'], ['MRK.2.8', 'διαλογίζονται', 1260, 'V-PMI-3P'],
    ['JHN.1.38', 'λέγεται', 3004, 'V-PPI-3S'], ['JHN.1.11', 'ἦλθεν', 2064, 'V-AAI-3S'],
    ['1JN.4.10', 'ἠγάπησεν', 25, 'V-AAI-3S'],
  ] as const) assert.ok(VERSES_BY_ID.get(id)![4].some(([sf, s, m]) => sf === word && s === strongs && m === morph), `${id}: ${word}`);
  const items = lesson.blocks.avaliacao.items;
  const perfect = Object.fromEntries(items.map((i) => [i.id, i.correctIndex]));
  assert.equal(canCompleteAcademyLesson(scoreAssessment(lesson, perfect), new Set()), true);
  for (const competency of lesson.competencies) {
    const target = items.find((i) => i.competencyId === competency)!;
    const result = scoreAssessment(lesson, { ...perfect, [target.id]: (target.correctIndex + 1) % target.options.length });
    assert.equal(result.passed, true);
    assert.equal(canCompleteAcademyLesson(result, new Set()), false);
    assert.equal(canCompleteAcademyLesson(result, new Set([competency])), true);
    assert.ok(lesson.blocks.avaliacao.remediationChecks.some((q) => q.competencyId === competency));
  }
});

test('GR201 · 1.7: imperfeito médio-passivo, corpus, progressão e remediação', () => {
  const lesson = ACADEMY_LESSONS.find((l) => l.id === 'gr201-u1-l7')!;
  assert.equal(lesson.status, 'model_for_review');
  assert.equal(getAdjacentAcademyLesson(ACADEMY_LESSONS, 'gr201-u1-l6', 1)?.id, lesson.id);
  const done = Object.fromEntries(ACADEMY_LESSONS.slice(0, 21).map((l) => [l.id, { lessonId: l.id, completed: true, completedBlocks: [], bestOverallPct: 100 }]));
  assert.equal(selectAcademyCurrentLesson(ACADEMY_LESSONS, done).lesson?.id, lesson.id);
  assert.ok(getAcademyLessonsForChapter(ACADEMY_LESSONS, 41, 1).some((l) => l.lesson.id === lesson.id && l.spanLabel === 'Mc 1:35–38'));
  const ids = ['MRK.1.35', 'MRK.1.35', 'MRK.1.35', 'MRK.1.35', 'MRK.1.35', 'MRK.1.37', 'MRK.1.37', 'MRK.1.37', 'MRK.1.38', 'MRK.1.38', 'MRK.1.38', 'MRK.1.35'];
  for (const [i, item] of lesson.blocks.lexico.items.entries()) {
    const verse = VERSES_BY_ID.get(ids[i]!)!;
    assert.ok(verse[4].some(([sf, strongs]) => `G${strongs}` === item.strongs && sf === item.exampleGreek), `${item.strongs}: forma no verso`);
  }
  for (const [id, word, strongs, morph] of [
    ['MRK.1.35', 'προσηύχετο', 4336, 'V-IMI-3S'], ['MRK.1.35', 'ἐξῆλθεν', 1831, 'V-AAI-3S'],
    ['MRK.1.35', 'ἀπῆλθεν', 565, 'V-AAI-3S'], ['MRK.1.22', 'ἐξεπλήσσοντο', 1605, 'V-IPI-3P'],
    ['MRK.1.37', 'εὗρον', 2147, 'V-AAI-3P'], ['MRK.1.37', 'λέγουσιν', 3004, 'V-PAI-3P'],
  ] as const) assert.ok(VERSES_BY_ID.get(id)![4].some(([sf, s, m]) => sf === word && s === strongs && m === morph), `${id}: ${word}`);
  const items = lesson.blocks.avaliacao.items;
  const perfect = Object.fromEntries(items.map((i) => [i.id, i.correctIndex]));
  assert.equal(canCompleteAcademyLesson(scoreAssessment(lesson, perfect), new Set()), true);
  for (const competency of lesson.competencies) {
    const target = items.find((i) => i.competencyId === competency)!;
    const result = scoreAssessment(lesson, { ...perfect, [target.id]: (target.correctIndex + 1) % target.options.length });
    assert.equal(result.passed, true);
    assert.equal(canCompleteAcademyLesson(result, new Set()), false);
    assert.equal(canCompleteAcademyLesson(result, new Set([competency])), true);
    assert.ok(lesson.blocks.avaliacao.remediationChecks.some((item) => item.competencyId === competency));
  }
});

test('GR201 · 1.8: aoristo passivo, participantes, corpus e remediação', () => {
  const lesson = ACADEMY_LESSONS.find((l) => l.id === 'gr201-u1-l8')!;
  assert.equal(lesson.status, 'model_for_review');
  assert.equal(getAdjacentAcademyLesson(ACADEMY_LESSONS, 'gr201-u1-l7', 1)?.id, lesson.id);
  const done = Object.fromEntries(ACADEMY_LESSONS.slice(0, 22).map((l) => [l.id, { lessonId: l.id, completed: true, completedBlocks: [], bestOverallPct: 100 }]));
  assert.equal(selectAcademyCurrentLesson(ACADEMY_LESSONS, done).lesson?.id, lesson.id);
  assert.ok(getAcademyLessonsForChapter(ACADEMY_LESSONS, 41, 1).some((l) => l.lesson.id === lesson.id && l.spanLabel === 'Mc 1:9–13'));
  const ids = ['MRK.1.9', 'MRK.1.9', 'MRK.1.11', 'MRK.1.9', 'MRK.1.9', 'MRK.1.10', 'MRK.1.10', 'MRK.1.10', 'MRK.1.11', 'MRK.1.11', 'MRK.4.41', 'MRK.1.35'];
  for (const [i, item] of lesson.blocks.lexico.items.entries()) {
    const verse = VERSES_BY_ID.get(ids[i]!)!;
    assert.ok(verse[4].some(([sf, strongs]) => `G${strongs}` === item.strongs && sf === item.exampleGreek), `${item.strongs}: forma no verso`);
  }
  for (const [id, word, strongs, morph] of [
    ['MRK.1.9', 'ἐβαπτίσθη', 907, 'V-API-3S'], ['MRK.1.9', 'Ἰησοῦς', 2424, 'N-NSM'],
    ['MRK.1.9', 'ὑπὸ', 5259, 'P'], ['MRK.1.9', 'Ἰωάννου', 2491, 'N-GSM'],
    ['MRK.4.41', 'ἐφοβήθησαν', 5399, 'V-API-3P'], ['MRK.7.35', 'ἠνοίγησαν', 455, 'V-API-3P'],
    ['MRK.1.9', 'ἦλθεν', 2064, 'V-AAI-3S'],
    ['MRK.1.11', 'ἐγένετο', 1096, 'V-AMI-3S'], ['MRK.1.35', 'προσηύχετο', 4336, 'V-IMI-3S'],
  ] as const) assert.ok(VERSES_BY_ID.get(id)![4].some(([sf, s, m]) => sf === word && s === strongs && m === morph), `${id}: ${word}`);
  const items = lesson.blocks.avaliacao.items;
  const perfect = Object.fromEntries(items.map((i) => [i.id, i.correctIndex]));
  assert.equal(canCompleteAcademyLesson(scoreAssessment(lesson, perfect), new Set()), true);
  for (const competency of lesson.competencies) {
    const target = items.find((i) => i.competencyId === competency)!;
    const result = scoreAssessment(lesson, { ...perfect, [target.id]: (target.correctIndex + 1) % target.options.length });
    assert.equal(result.passed, true);
    assert.equal(canCompleteAcademyLesson(result, new Set()), false);
    assert.equal(canCompleteAcademyLesson(result, new Set([competency])), true);
    assert.ok(lesson.blocks.avaliacao.remediationChecks.some((item) => item.competencyId === competency));
  }
});

test('GR201 · 1.9: aoristo médio, participantes, corpus e gates', () => {
  const lesson = ACADEMY_LESSONS.find((l) => l.id === 'gr201-u1-l9')!;
  assert.equal(lesson.status, 'model_for_review');
  assert.equal(getAdjacentAcademyLesson(ACADEMY_LESSONS, 'gr201-u1-l8', 1)?.id, lesson.id);
  const done = Object.fromEntries(ACADEMY_LESSONS.slice(0, 23).map((l) => [l.id, { lessonId: l.id, completed: true, completedBlocks: [], bestOverallPct: 100 }]));
  assert.equal(selectAcademyCurrentLesson(ACADEMY_LESSONS, done).lesson?.id, lesson.id);
  assert.ok(getAcademyLessonsForChapter(ACADEMY_LESSONS, 43, 15).some((l) => l.lesson.id === lesson.id && l.spanLabel === 'Jo 15:14–17'));
  const ids = ['JHN.15.16', 'JHN.15.16', 'JHN.15.16', 'JHN.15.16', 'JHN.15.16', 'JHN.15.16', 'JHN.15.16', 'JHN.15.16', 'JHN.15.16', 'JHN.15.14', 'MRK.14.39', 'MRK.1.9'];
  for (const [i, item] of lesson.blocks.lexico.items.entries()) {
    const verse = VERSES_BY_ID.get(ids[i]!)!;
    assert.ok(verse[4].some(([sf, strongs]) => `G${strongs}` === item.strongs && sf === item.exampleGreek), `${item.strongs}: forma no verso`);
  }
  for (const [id, word, strongs, morph] of [
    ['JHN.15.16', 'ἐξελέξασθε', 1586, 'V-AMI-2P'], ['JHN.15.16', 'ἐξελεξάμην', 1586, 'V-AMI-1S'],
    ['JHN.15.16', 'ὑμεῖς', 4771, 'RP-NP'], ['JHN.15.16', 'με', 1473, 'RP-AS'],
    ['JHN.15.16', 'ἐγὼ', 1473, 'RP-NS'], ['JHN.15.16', 'ὑμᾶς', 4771, 'RP-AP'],
    ['JHN.15.16', 'αἰτήσητε', 154, 'V-AAS-2P'], ['MRK.14.39', 'προσηύξατο', 4336, 'V-AMI-3S'],
    ['MRK.1.35', 'προσηύχετο', 4336, 'V-IMI-3S'], ['MRK.1.9', 'ἐβαπτίσθη', 907, 'V-API-3S'],
  ] as const) assert.ok(VERSES_BY_ID.get(id)![4].some(([sf, s, m]) => sf === word && s === strongs && m === morph), `${id}: ${word}`);
  const items = lesson.blocks.avaliacao.items;
  const perfect = Object.fromEntries(items.map((i) => [i.id, i.correctIndex]));
  assert.equal(canCompleteAcademyLesson(scoreAssessment(lesson, perfect), new Set()), true);
  for (const competency of lesson.competencies) {
    const target = items.find((i) => i.competencyId === competency)!;
    const result = scoreAssessment(lesson, { ...perfect, [target.id]: (target.correctIndex + 1) % target.options.length });
    assert.equal(result.passed, true);
    assert.equal(canCompleteAcademyLesson(result, new Set()), false);
    assert.equal(canCompleteAcademyLesson(result, new Set([competency])), true);
    assert.ok(lesson.blocks.avaliacao.remediationChecks.some((item) => item.competencyId === competency));
  }
});
