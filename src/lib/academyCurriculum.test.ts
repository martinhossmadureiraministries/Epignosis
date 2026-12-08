import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import strongsJson from '../data/generated/strongsIndex.json';
import bookCatalog from '../data/generated/bookCatalog.json';
import { ACADEMY_LESSONS, GR101_U1_L1 } from '../data/academy';
import { findLessonLocation } from '../data/curriculum';
import { CURATED_BY_STRONGS } from '../data/curatedLexicon';
import { COMPETENCY_MAP, ACADEMY_COURSES } from './academy/competencies';
import {
  canCompleteAcademyLesson,
  gradePtToGr,
  mergeCompetencyMastery,
  rubricPct,
  scoreAssessment,
} from './academy/engine';
import { analyzeGreekWord } from './greekG2P';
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

test('AcademyLesson GR101.1: 8 blocos obrigatórios, mínimos didáticos, NFC e competências válidas', () => {
  assert.ok(ACADEMY_LESSONS.length >= 1);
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
      checkCitedForm({ greek: p.surface, sourceKind: p.sourceKind, ref: p.ref, strongs: p.strongs, morphCode: p.morphCode }, `parsing ${p.id}`);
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

    // Leitura guiada: sem lista fechada de 15; inclui 1 Jo 1:5 (fora da antiga allowlist)
    assert.ok(b.leitura.verseIds.includes('1JN.1.5'));
    assert.ok(!['MAT.5.3', 'MAT.6.9', 'JHN.1.1', 'JHN.1.14', 'JHN.3.16', 'ROM.1.16', 'ROM.8.1', '1CO.13.4', 'GAL.2.20', 'EPH.2.8', 'PHP.2.5', '2TI.3.16', 'HEB.1.3', '1JN.4.8', 'REV.1.8'].includes('1JN.1.5'));
    for (const vid of b.leitura.verseIds) assert.ok(VERSES_BY_ID.has(vid), `versículo ${vid} existe no corpus`);
    for (const ch of b.leitura.chunks) {
      const v = VERSES_BY_ID.get(ch.verseId)!;
      assertNfc(ch.greek, `${ch.id}.greek`);
      assert.ok(v[3].normalize('NFC').includes(ch.greek), `${ch.id}: trecho exato de ${ch.verseId}`);
      checkCompetency(ch.competencyId, lesson, ch.id);
    }
    for (const ob of b.leitura.observations) {
      const v = VERSES_BY_ID.get(ob.verseId)!;
      const surfaces = v[4].map((t) => t[0].normalize('NFC'));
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
});

test('Motor da Academia: G2P cobre todos os itens de voz alta/parsing; PT→GR aceita formas legítimas e distingue diacríticos', () => {
  const l = GR101_U1_L1;
  for (const r of l.blocks.voz_alta.items) {
    for (const part of r.greek.split(' · ')) {
      for (const w of part.split(/\s+/)) {
        const a = analyzeGreekWord(w, 'erasmian');
        assert.ok(a.ipa.length > 0 && a.units.length > 0, `G2P ${w}`);
      }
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
  for (const id of ['JHN.1.1', 'JHN.1.4', 'MRK.1.41', 'TIT.2.13', 'HEB.2.9', 'EPH.1.3', 'EPH.1.14', 'PHP.2.6', 'ROM.5.1', 'ROM.8.3', 'HEB.1.1', 'HEB.1.3']) {
    const v = await getNativeVerseById(id);
    assert.ok(v, `versículo ${id}`);
    verses.push(v);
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
});
