import assert from 'node:assert/strict';
import { test } from 'node:test';
import corpusJson from '../data/generated/ntCompactCorpus.json';
import { TWO_JOHN_FIRST_VERSE as p, TWO_JOHN_TRANSLATIONS } from '../data/letters/twoJohn';
import { getBookByOrder } from '../data/ntBooks';
import { getAcademyLessonById } from '../data/academy';
import type { CompactVerse } from './declension';

test('texto integral e cada análise do piloto correspondem ao corpus SBLGNT/MorphGNT', () => {
  const row = (corpusJson as unknown as CompactVerse[]).find((r) => r[0] === p.bookOrder && r[1] === p.chapter && r[2] === p.verse);
  assert.ok(row); assert.equal(row[3], p.text);
  assert.equal(p.verseId, `${getBookByOrder(p.bookOrder)?.code}.${p.chapter}.${p.verse}`);
  for (const word of p.words) assert.ok(row[4].some(([surface, strongs, code]) => word.surface === surface && word.strongs === strongs && word.morph === code), word.surface);
  assert.ok(row[4].some(([surface, strongs, code]) => surface === 'ἐγνωκότες' && strongs === 1097 && code === 'V-XAP-NPM'));
});

test('percurso por texto referencia lições existentes sem as duplicar', () => {
  assert.equal(new Set(p.relatedLessons.map((item) => item.id)).size, p.relatedLessons.length);
  for (const item of p.relatedLessons) assert.ok(getAcademyLessonById(item.id), item.id);
  const lesson = getAcademyLessonById('gr201-u1-l1')!;
  const section = lesson.blocks.exposicao.sections.find((item) => item.id === 's5-carta');
  assert.ok(section?.examples.some((item) => item.verseId === p.verseId && p.text.includes(item.greek)));
  assert.equal(TWO_JOHN_TRANSLATIONS.length, 2);
});

test('saudação de 2 João 1:2–3 e as análises referem o corpus e lições existentes', async () => {
  const { TWO_JOHN_GREETING: greeting } = await import('../data/letters/twoJohn');
  const rows = corpusJson as unknown as CompactVerse[];
  for (const verse of greeting.verses) {
    const row = rows.find((r) => r[0] === verse.bookOrder && r[1] === verse.chapter && r[2] === verse.verse);
    assert.ok(row); assert.equal(row[3], verse.text);
    assert.equal(verse.verseId, `${getBookByOrder(verse.bookOrder)?.code}.${verse.chapter}.${verse.verse}`);
  }
  for (const word of greeting.words) {
    const row = rows.find((r) => r[0] === 63 && r[1] === 1 && r[2] === word.verse)!;
    assert.ok(row[4].some(([surface, strongs, code]) => surface === word.surface && strongs === word.strongs && code === word.morph), word.surface);
  }
  for (const ref of greeting.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  const section = getAcademyLessonById('gr201-u1-l3')!.blocks.exposicao.sections.find((item) => item.id === 's6');
  assert.ok(section);
  for (const example of section.examples) {
    const verse = greeting.verses.find((v) => v.verseId === example.verseId);
    assert.ok(verse?.text.includes(example.greek));
  }
  assert.equal(greeting.translations.length, 2);
});

test('2 João 1:4–6 mantém citações e análises do corpus e lições partilhadas', async () => {
  const { TWO_JOHN_WALKING: walking } = await import('../data/letters/twoJohn');
  const rows = corpusJson as unknown as CompactVerse[];
  for (const verse of walking.verses) {
    const row = rows.find((r) => r[0] === verse.bookOrder && r[1] === verse.chapter && r[2] === verse.verse);
    assert.ok(row); assert.equal(row[3], verse.text);
    assert.equal(verse.verseId, `${getBookByOrder(verse.bookOrder)?.code}.${verse.chapter}.${verse.verse}`);
  }
  for (const word of walking.words) {
    const row = rows.find((r) => r[0] === 63 && r[1] === 1 && r[2] === word.verse)!;
    assert.ok(row[4].some(([surface, strongs, code]) => surface === word.surface && strongs === word.strongs && code === word.morph), word.surface);
  }
  for (const ref of walking.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  const section = getAcademyLessonById('gr201-u1-l1')!.blocks.exposicao.sections.find((item) => item.id === 's6-carta');
  assert.ok(section);
  for (const example of section.examples) assert.ok(walking.verses.find((v) => v.verseId === example.verseId)?.text.includes(example.greek));
  assert.equal(walking.translations.length, 2);
});

test('retorno das lições aceita apenas os trechos de carta conhecidos', async () => {
  const { resolveLetterReturn } = await import('./letterRoutes');
  assert.equal(resolveLetterReturn('/academia/cartas/1joao/inicio')?.label, '1 João 1:1–4');
  assert.equal(resolveLetterReturn('/academia/cartas/1joao/luz')?.label, '1 João 1:5–7');
  assert.equal(resolveLetterReturn('/academia/cartas/1joao/confissao')?.label, '1 João 1:8–10');
  assert.equal(resolveLetterReturn('/academia/cartas/2joao/despedida')?.label, '2 João 1:10–13');
  assert.equal(resolveLetterReturn('/academia/cartas/2joao/advertencia')?.label, '2 João 1:7–9');
  assert.equal(resolveLetterReturn('/academia/cartas/2joao/verdade')?.label, '2 João 1:4–6');
  assert.equal(resolveLetterReturn('/academia/cartas/2joao/saudacao')?.label, '2 João 1:2–3');
  for (const value of [null, 'https://example.com', '//example.com', '/academia/cartas/2joao/verdade?x=1', 'toString', '__proto__']) assert.equal(resolveLetterReturn(value), null);
});

test('2 João 1:7–9 identifica a edição e compara todas as formas propostas com o corpus', async () => {
  const { TWO_JOHN_WARNING: section } = await import('../data/letters/twoJohn');
  const rows = corpusJson as unknown as CompactVerse[];
  for (const verse of section.verses) {
    const row = rows.find((r) => r[0] === verse.bookOrder && r[1] === verse.chapter && r[2] === verse.verse);
    assert.ok(row); assert.equal(row[3], verse.text);
    assert.equal(verse.verseId, `${getBookByOrder(verse.bookOrder)?.code}.${verse.chapter}.${verse.verse}`);
  }
  for (const word of section.words) {
    const row = rows.find((r) => r[0] === 63 && r[1] === 1 && r[2] === word.verse)!;
    assert.ok(row[4].some(([surface, strongs, code]) => surface === word.surface && strongs === word.strongs && code === word.morph), word.surface);
  }
  for (const ref of section.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  for (const [id, sectionId] of [['gr201-u1-l1', 's7-carta'], ['gr201-u1-l9', 's6']]) {
    const exposition = getAcademyLessonById(id)!.blocks.exposicao.sections.find((item) => item.id === sectionId);
    assert.ok(exposition);
    for (const example of exposition.examples) assert.ok(section.verses.find((verse) => verse.verseId === example.verseId)?.text.includes(example.greek));
  }
  assert.equal(section.translations.length, 2);
});

test('fecho 1:10–13 corresponde ao corpus e completa os treze versículos sem lacunas', async () => {
  const { TWO_JOHN_CLOSING: section, TWO_JOHN_GREETING, TWO_JOHN_WALKING, TWO_JOHN_WARNING } = await import('../data/letters/twoJohn');
  const rows = corpusJson as unknown as CompactVerse[];
  const allVerses = [p.verse, ...TWO_JOHN_GREETING.verses.map(v => v.verse), ...TWO_JOHN_WALKING.verses.map(v => v.verse), ...TWO_JOHN_WARNING.verses.map(v => v.verse), ...section.verses.map(v => v.verse)];
  assert.deepEqual(allVerses, Array.from({ length: 13 }, (_, i) => i + 1));
  for (const verse of section.verses) {
    const row = rows.find(r => r[0] === verse.bookOrder && r[1] === verse.chapter && r[2] === verse.verse);
    assert.ok(row); assert.equal(row[3], verse.text);
    assert.equal(verse.verseId, `${getBookByOrder(verse.bookOrder)?.code}.${verse.chapter}.${verse.verse}`);
  }
  for (const word of section.words) {
    const row = rows.find(r => r[0] === 63 && r[1] === 1 && r[2] === word.verse)!;
    assert.ok(row[4].some(([surface, strongs, code]) => surface === word.surface && strongs === word.strongs && code === word.morph), word.surface);
  }
  assert.equal(new Set(section.relatedLessons.map(ref => ref.id)).size, section.relatedLessons.length);
  for (const ref of section.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  for (const [id, sectionId] of [['gr201-u1-l1', 's8-carta'], ['gr201-u1-l6', 's7-carta'], ['gr201-u1-l9', 's7-carta']]) {
    const exposition = getAcademyLessonById(id)!.blocks.exposicao.sections.find(item => item.id === sectionId);
    assert.ok(exposition);
    for (const example of exposition.examples) assert.ok(section.verses.find(verse => verse.verseId === example.verseId)?.text.includes(example.greek));
  }
  assert.equal(section.translations.length, 2);
});

test('1 João 1:1–10 reproduz o corpus e liga exemplos às mesmas lições', async () => {
  const { ONE_JOHN_PROLOGUE, ONE_JOHN_LIGHT, ONE_JOHN_CONFESSION } = await import('../data/letters/oneJohn');
  const sections = [ONE_JOHN_PROLOGUE, ONE_JOHN_LIGHT, ONE_JOHN_CONFESSION];
  const rows = corpusJson as unknown as CompactVerse[];
  assert.deepEqual(sections.flatMap(section => section.verses.map(verse => verse.verse)), Array.from({ length: 10 }, (_, i) => i + 1));
  for (const section of sections) {
    for (const verse of section.verses) {
      const row = rows.find(r => r[0] === verse.bookOrder && r[1] === verse.chapter && r[2] === verse.verse);
      assert.ok(row); assert.equal(row[3], verse.text);
      assert.equal(verse.verseId, `${getBookByOrder(verse.bookOrder)?.code}.${verse.chapter}.${verse.verse}`);
    }
    for (const word of section.words) {
      const row = rows.find(r => r[0] === 62 && r[1] === 1 && r[2] === word.verse)!;
      assert.ok(row[4].some(([surface, strongs, code]) => surface === word.surface && strongs === word.strongs && code === word.morph), word.surface);
    }
    assert.equal(new Set(section.relatedLessons.map(ref => ref.id)).size, section.relatedLessons.length);
    for (const ref of section.relatedLessons) assert.ok(getAcademyLessonById(ref.id), ref.id);
    assert.equal(section.translations.length, 2);
  }
  for (const [id, sectionId] of [['gr201-u1-l1', 's9-1joao'], ['gr201-u1-l1', 's10-1joao'], ['gr201-u1-l2', 's5-1joao'], ['gr201-u1-l6', 's8-1joao']]) {
    const exposition = getAcademyLessonById(id)!.blocks.exposicao.sections.find(item => item.id === sectionId);
    assert.ok(exposition);
    for (const example of exposition.examples) assert.ok([...ONE_JOHN_PROLOGUE.verses, ...ONE_JOHN_LIGHT.verses, ...ONE_JOHN_CONFESSION.verses].find(verse => verse.verseId === example.verseId)?.text.includes(example.greek));
  }
});

test('1 João 2:1–11 e as lições partilhadas mantêm texto e etiquetas do corpus', async () => {
  const { ONE_JOHN_ADVOCATE, ONE_JOHN_COMMANDMENT } = await import('../data/letters/oneJohn');
  const sections = [ONE_JOHN_ADVOCATE, ONE_JOHN_COMMANDMENT];
  const verses = [...ONE_JOHN_ADVOCATE.verses, ...ONE_JOHN_COMMANDMENT.verses];
  const rows = corpusJson as unknown as CompactVerse[];
  assert.deepEqual(verses.map(verse => verse.verse), Array.from({ length: 11 }, (_, i) => i + 1));
  for (const section of sections) {
    for (const verse of section.verses) {
      const row = rows.find(r => r[0] === verse.bookOrder && r[1] === verse.chapter && r[2] === verse.verse);
      assert.ok(row); assert.equal(row[3], verse.text);
      assert.equal(verse.verseId, `${getBookByOrder(verse.bookOrder)?.code}.${verse.chapter}.${verse.verse}`);
    }
    for (const word of section.words) {
      const row = rows.find(r => r[0] === 62 && r[1] === 2 && r[2] === word.verse)!;
      assert.ok(row[4].some(([surface, strongs, morph]) => surface === word.surface && strongs === word.strongs && morph === word.morph), word.surface);
    }
    assert.equal(new Set(section.relatedLessons.map(ref => ref.id)).size, section.relatedLessons.length);
    for (const ref of section.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
    assert.equal(section.translations.length, 2);
  }
  for (const [id, sectionId] of [['gr201-u1-l1', 's11-1joao'], ['gr201-u1-l1', 's12-1joao'], ['gr201-u1-l2', 's6-1joao'], ['gr201-u1-l4', 's5-1joao'], ['gr201-u1-l6', 's9-1joao']]) {
    const exposition = getAcademyLessonById(id)!.blocks.exposicao.sections.find(item => item.id === sectionId);
    assert.ok(exposition);
    for (const example of exposition.examples) assert.ok(verses.find(verse => verse.verseId === example.verseId)?.text.includes(example.greek), example.greek);
  }
});

test('jogo de revisão usa citações e respostas válidas, com retorno local seguro', async () => {
  const { ONE_JOHN_REVIEW } = await import('../data/letters/oneJohnReview');
  const { resolveLetterReturn } = await import('./letterRoutes');
  const rows = corpusJson as unknown as CompactVerse[];
  assert.equal(ONE_JOHN_REVIEW.length, 6);
  assert.equal(new Set(ONE_JOHN_REVIEW.map(q => q.id)).size, ONE_JOHN_REVIEW.length);
  const forms: Record<string, [string, number, string]> = {
    r1: ['ἦν', 1510, 'V-IAI-3S'], r2: ['ἔχητε', 2192, 'V-PAS-2P'],
    r3: ['φῶς', 5457, 'N-NSN'], r4: ['περιπατῶμεν', 4043, 'V-PAS-1P'],
    r5: ['πλανῶμεν', 4105, 'V-PAI-1P'], r6: ['ὁμολογῶμεν', 3670, 'V-PAS-1P'],
  };
  for (const item of ONE_JOHN_REVIEW) {
    const verse = Number(item.verseId.split('.')[2]);
    const row = rows.find(r => r[0] === 62 && r[1] === 1 && r[2] === verse);
    assert.ok(row); assert.ok(row[3].includes(item.greek), item.greek);
    const [surface, strongs, morph] = forms[item.id]!;
    assert.ok(row[4].some(([token, strong, code]) => token === surface && strong === strongs && code === morph), surface);
    assert.ok(item.correct >= 0 && item.correct < item.options.length);
    assert.equal(new Set(item.options).size, item.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/1joao/revisao1')?.label, 'revisão de 1 João 1');
  assert.equal(resolveLetterReturn('/academia/cartas/1joao/conhecer')?.label, '1 João 2:1–6');
  assert.equal(resolveLetterReturn('/academia/cartas/1joao/mandamento')?.label, '1 João 2:7–11');
  assert.equal(resolveLetterReturn('/academia/cartas/1joao/revisao1?retomar=https://example.com'), null);
});

test('1 João 2 completo até 2:29 conserva versículos, etiquetas e exemplos das lições', async () => {
  const { ONE_JOHN_ADVOCATE, ONE_JOHN_COMMANDMENT, ONE_JOHN_WORLD, ONE_JOHN_TRUTH, ONE_JOHN_ABIDE } = await import('../data/letters/oneJohn');
  const sections = [ONE_JOHN_WORLD, ONE_JOHN_TRUTH, ONE_JOHN_ABIDE];
  const verses = [...ONE_JOHN_WORLD.verses, ...ONE_JOHN_TRUTH.verses, ...ONE_JOHN_ABIDE.verses];
  const all = [...ONE_JOHN_ADVOCATE.verses, ...ONE_JOHN_COMMANDMENT.verses, ...verses];
  const rows = corpusJson as unknown as CompactVerse[];
  assert.deepEqual(all.map(v => v.verse), Array.from({ length: 29 }, (_, i) => i + 1));
  for (const section of sections) {
    for (const verse of section.verses) {
      const row = rows.find(r => r[0] === verse.bookOrder && r[1] === verse.chapter && r[2] === verse.verse);
      assert.ok(row); assert.equal(row[3], verse.text);
      assert.equal(verse.verseId, `${getBookByOrder(verse.bookOrder)?.code}.${verse.chapter}.${verse.verse}`);
    }
    for (const word of section.words) {
      const row = rows.find(r => r[0] === 62 && r[1] === 2 && r[2] === word.verse)!;
      assert.ok(row[4].some(([surface, strongs, morph]) => surface === word.surface && strongs === word.strongs && morph === word.morph), `${word.verse} ${word.surface}`);
    }
    assert.equal(new Set(section.relatedLessons.map(ref => ref.id)).size, section.relatedLessons.length);
    for (const ref of section.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
    assert.equal(section.translations.length, 2);
  }
  for (const [id, sectionId] of [['gr201-u1-l1', 's13-1joao'], ['gr201-u1-l2', 's7-1joao'], ['gr201-u1-l3', 's7-1joao'], ['gr201-u1-l4', 's6-1joao'], ['gr201-u1-l6', 's10-1joao'], ['gr201-u1-l9', 's8-1joao']]) {
    const exposition = getAcademyLessonById(id)!.blocks.exposicao.sections.find(item => item.id === sectionId);
    assert.ok(exposition);
    for (const example of exposition.examples) assert.ok(verses.find(v => v.verseId === example.verseId)?.text.includes(example.greek), example.greek);
  }
  assert.equal(ONE_JOHN_ABIDE.words.find(word => word.surface === 'μένετε' && word.verse === 27)?.morph, 'V-PAI-2P');
  assert.equal(ONE_JOHN_ABIDE.words.find(word => word.surface === 'μένετε' && word.verse === 28)?.morph, 'V-PAD-2P');
});

test('desafio da primeira metade de 1 João 2 usa citações e formas do corpus', async () => {
  const { ONE_JOHN_REVIEW_2 } = await import('../data/letters/oneJohnReview');
  const { resolveLetterReturn } = await import('./letterRoutes');
  const rows = corpusJson as unknown as CompactVerse[];
  const forms: Record<string, [string, number, string]> = {
    c2r1: ['ἁμάρτητε', 264, 'V-AAS-2P'], c2r2: ['ἐγνώκαμεν', 1097, 'V-XAI-1P'],
    c2r3: ['περιεπάτησεν', 4043, 'V-AAI-3S'], c2r4: ['εἴχετε', 2192, 'V-IAI-2P'],
    c2r5: ['παράγεται', 3855, 'V-PPI-3S'], c2r6: ['μένει', 3306, 'V-PAI-3S'],
  };
  assert.equal(ONE_JOHN_REVIEW_2.length, 6);
  assert.equal(new Set(ONE_JOHN_REVIEW_2.map(q => q.id)).size, 6);
  for (const item of ONE_JOHN_REVIEW_2) {
    const verse = Number(item.verseId.split('.')[2]);
    const row = rows.find(r => r[0] === 62 && r[1] === 2 && r[2] === verse);
    assert.ok(row); assert.ok(row[3].includes(item.greek), item.greek);
    const [surface, strongs, morph] = forms[item.id]!;
    assert.ok(row[4].some(([token, strong, code]) => token === surface && strong === strongs && code === morph), surface);
    assert.ok(item.correct >= 0 && item.correct < item.options.length);
    assert.equal(new Set(item.options).size, item.options.length);
  }
  for (const [path, label] of [['revisao2', 'revisão de 1 João 2:1–11'], ['mundo', '1 João 2:12–17'], ['testemunho', '1 João 2:18–23'], ['permanecer', '1 João 2:24–29']]) {
    assert.equal(resolveLetterReturn(`/academia/cartas/1joao/${path}`)?.label, label);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/1joao/permanecer?retomar=//example.com'), null);
});

test('1 João 3 cobre o capítulo, com formas e lições conferidas no corpus', async () => {
  const { ONE_JOHN_CHILDREN, ONE_JOHN_RIGHTEOUSNESS, ONE_JOHN_LOVE, ONE_JOHN_ASSURANCE } = await import('../data/letters/oneJohn');
  const { ONE_JOHN_REVIEW_3 } = await import('../data/letters/oneJohnReview');
  const { resolveLetterReturn } = await import('./letterRoutes');
  const rows = corpusJson as unknown as CompactVerse[];
  const sections = [ONE_JOHN_CHILDREN, ONE_JOHN_RIGHTEOUSNESS, ONE_JOHN_LOVE, ONE_JOHN_ASSURANCE];
  const verses = sections.flatMap(s => [...s.verses]);
  assert.deepEqual(verses.map(v => v.verse), Array.from({ length: 24 }, (_, i) => i + 1));
  for (const section of sections) {
    for (const v of section.verses) {
      const row = rows.find(r => r[0] === 62 && r[1] === 3 && r[2] === v.verse);
      assert.ok(row); assert.equal(v.text, row[3]); assert.equal(v.verseId, `1JN.3.${v.verse}`);
    }
    for (const word of section.words) {
      const row = rows.find(r => r[0] === 62 && r[1] === 3 && r[2] === word.verse)!;
      assert.ok(row[4].some(([surface, strongs, morph]) => surface === word.surface && strongs === word.strongs && morph === word.morph), `${word.verse} ${word.surface} ${word.morph}`);
    }
    assert.equal(section.translations.length, 2);
    assert.equal(new Set(section.relatedLessons.map(r => r.id)).size, section.relatedLessons.length);
    for (const r of section.relatedLessons) assert.ok(getAcademyLessonById(r.id));
  }
  for (const [id, sectionId] of [['gr201-u1-l1', 's14-1joao'], ['gr201-u1-l3', 's8-1joao'], ['gr201-u1-l4', 's7-1joao'], ['gr201-u1-l6', 's11-1joao'], ['gr201-u1-l8', 's5-1joao']]) {
    const exposition = getAcademyLessonById(id)!.blocks.exposicao.sections.find(s => s.id === sectionId);
    assert.ok(exposition);
    for (const example of exposition.examples) assert.ok(verses.find(v => v.verseId === example.verseId)?.text.includes(example.greek), `${example.ref}: ${example.greek}`);
  }
  const forms: Record<string, [string, number, string]> = {
    c2b1: ['ἀφέωνται', 863, 'V-XPI-3P'], c2b2: ['ἀγαπᾶτε', 25, 'V-PAD-2P'], c2b3: ['μεμενήκεισαν', 3306, 'V-YAI-3P'],
    c2b4: ['ἔχει', 2192, 'V-PAI-3S'], c2b5: ['μενεῖτε', 3306, 'V-FAI-2P'], c2b6: ['μένετε', 3306, 'V-PAD-2P'],
  };
  assert.equal(ONE_JOHN_REVIEW_3.length, 6);
  for (const q of ONE_JOHN_REVIEW_3) {
    const row = rows.find(r => r[0] === 62 && r[1] === 2 && r[2] === Number(q.verseId.split('.')[2]));
    assert.ok(row); assert.ok(row[3].includes(q.greek), q.greek);
    const [surface, strongs, morph] = forms[q.id]!;
    assert.ok(row[4].some(([s, st, m]) => s === surface && st === strongs && m === morph), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  for (const path of ['revisao3', 'filhos', 'justica', 'amor', 'confianca']) assert.ok(resolveLetterReturn(`/academia/cartas/1joao/${path}`));
});

test('1 João 4 e revisão do capítulo 3 usam corpus e lições partilhadas', async () => {
  const { ONE_JOHN_SPIRITS, ONE_JOHN_GOD_LOVE, ONE_JOHN_LOVE_CONFIDENCE } = await import('../data/letters/oneJohn');
  const { ONE_JOHN_REVIEW_4 } = await import('../data/letters/oneJohnReview');
  const { resolveLetterReturn } = await import('./letterRoutes');
  const rows = corpusJson as unknown as CompactVerse[];
  const sections = [ONE_JOHN_SPIRITS, ONE_JOHN_GOD_LOVE, ONE_JOHN_LOVE_CONFIDENCE];
  const verses = sections.flatMap(s => [...s.verses]);
  assert.deepEqual(verses.map(v => v.verse), Array.from({ length: 21 }, (_, i) => i + 1));
  for (const section of sections) {
    for (const v of section.verses) {
      const row = rows.find(r => r[0] === 62 && r[1] === 4 && r[2] === v.verse);
      assert.ok(row); assert.equal(row[3], v.text); assert.equal(v.verseId, `1JN.4.${v.verse}`);
    }
    for (const word of section.words) {
      const row = rows.find(r => r[0] === 62 && r[1] === 4 && r[2] === word.verse)!;
      assert.ok(row[4].some(([s, st, m]) => s === word.surface && st === word.strongs && m === word.morph), `${word.verse} ${word.surface} ${word.morph}`);
    }
    assert.equal(section.translations.length, 2);
    assert.equal(new Set(section.relatedLessons.map(r => r.id)).size, section.relatedLessons.length);
    for (const ref of section.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  }
  for (const [id, sectionId] of [['gr201-u1-l1', 's15-1joao'], ['gr201-u1-l2', 's8-1joao'], ['gr201-u1-l4', 's8-1joao'], ['gr201-u1-l6', 's12-1joao'], ['gr201-u1-l8', 's6-1joao']]) {
    const section = getAcademyLessonById(id)!.blocks.exposicao.sections.find(s => s.id === sectionId);
    assert.ok(section);
    for (const example of section.examples) assert.ok(verses.find(v => v.verseId === example.verseId)?.text.includes(example.greek), `${example.ref}: ${example.greek}`);
  }
  const forms: Record<string, [string, number, string]> = {
    c3r1: ['ἐσμεν', 1510, 'V-PAI-1P'], c3r2: ['ἄρῃ', 142, 'V-AAS-3S'], c3r3: ['γεγεννημένος', 1080, 'V-XPP-NSM'],
    c3r4: ['ἀγαπῶμεν', 25, 'V-PAI-1P'], c3r5: ['θεῖναι', 5087, 'V-AAN'], c3r6: ['πιστεύσωμεν', 4100, 'V-AAS-1P'],
  };
  assert.equal(ONE_JOHN_REVIEW_4.length, 6);
  assert.equal(new Set(ONE_JOHN_REVIEW_4.map(q => q.id)).size, 6);
  for (const q of ONE_JOHN_REVIEW_4) {
    const row = rows.find(r => r[0] === 62 && r[1] === 3 && r[2] === Number(q.verseId.split('.')[2]));
    assert.ok(row); assert.ok(row[3].includes(q.greek), q.greek);
    const [surface, strongs, morph] = forms[q.id]!;
    assert.ok(row[4].some(([s, st, m]) => s === surface && st === strongs && m === morph), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  for (const path of ['revisao4', 'espiritos', 'deus-amor', 'permanecer-amor']) assert.ok(resolveLetterReturn(`/academia/cartas/1joao/${path}`));
  assert.equal(resolveLetterReturn('/academia/cartas/1joao/espiritos?retomar=//example.com'), null);
});

test('1 João 5 completa a carta em revisão com corpus, lições e pausa partilhada', async () => {
  const { ONE_JOHN_FAITH, ONE_JOHN_WITNESS, ONE_JOHN_CLOSING } = await import('../data/letters/oneJohn');
  const { ONE_JOHN_REVIEW_5 } = await import('../data/letters/oneJohnReview');
  const { resolveLetterReturn } = await import('./letterRoutes');
  const rows = corpusJson as unknown as CompactVerse[];
  const sections = [ONE_JOHN_FAITH, ONE_JOHN_WITNESS, ONE_JOHN_CLOSING];
  const verses = sections.flatMap(s => [...s.verses]);
  assert.deepEqual(verses.map(v => v.verse), Array.from({ length: 21 }, (_, i) => i + 1));
  for (const section of sections) {
    for (const v of section.verses) {
      const row = rows.find(r => r[0] === 62 && r[1] === 5 && r[2] === v.verse);
      assert.ok(row); assert.equal(row[3], v.text); assert.equal(v.verseId, `1JN.5.${v.verse}`);
    }
    const keys = section.words.map(w => `${w.verse}-${w.surface}-${w.morph}`);
    assert.equal(new Set(keys).size, keys.length);
    for (const word of section.words) {
      const row = rows.find(r => r[0] === 62 && r[1] === 5 && r[2] === word.verse)!;
      assert.ok(row[4].some(([s, st, m]) => s === word.surface && st === word.strongs && m === word.morph), `${word.verse} ${word.surface} ${word.morph}`);
    }
    assert.equal(section.translations.length, 2);
    assert.equal(new Set(section.relatedLessons.map(r => r.id)).size, section.relatedLessons.length);
    for (const ref of section.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  }
  assert.deepEqual(ONE_JOHN_FAITH.words.filter(w => w.verse === 2 && w.surface === 'ἀγαπῶμεν').map(w => w.morph), ['V-PAI-1P', 'V-PAS-1P']);
  for (const [id, sectionId] of [['gr201-u1-l1', 's16-1joao'], ['gr201-u1-l2', 's9-1joao'], ['gr201-u1-l3', 's9-1joao'], ['gr201-u1-l4', 's9-1joao'], ['gr201-u1-l6', 's13-1joao'], ['gr201-u1-l8', 's7-1joao']]) {
    const section = getAcademyLessonById(id)!.blocks.exposicao.sections.find(s => s.id === sectionId);
    assert.ok(section);
    for (const example of section.examples) assert.ok(verses.find(v => v.verseId === example.verseId)?.text.includes(example.greek), `${example.ref}: ${example.greek}`);
  }
  const forms: Record<string, [string, number, string]> = {
    c4r1: ['δοκιμάζετε', 1381, 'V-PAD-2P'], c4r2: ['ἐληλυθότα', 2064, 'V-XAP-ASM'], c4r3: ['ἀγαπῶμεν', 25, 'V-PAS-1P'],
    c4r4: ['ἠγάπησεν', 25, 'V-AAI-3S'], c4r5: ['τεθεάμεθα', 2300, 'V-XMI-1P'], c4r6: ['φοβούμενος', 5399, 'V-PMP-NSM'],
  };
  assert.equal(ONE_JOHN_REVIEW_5.length, 6);
  assert.equal(new Set(ONE_JOHN_REVIEW_5.map(q => q.id)).size, 6);
  for (const q of ONE_JOHN_REVIEW_5) {
    const row = rows.find(r => r[0] === 62 && r[1] === 4 && r[2] === Number(q.verseId.split('.')[2]));
    assert.ok(row); assert.ok(row[3].includes(q.greek), q.greek);
    const [surface, strongs, morph] = forms[q.id]!;
    assert.ok(row[4].some(([s, st, m]) => s === surface && st === strongs && m === morph), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  for (const path of ['revisao5', 'fe', 'vida', 'final']) assert.ok(resolveLetterReturn(`/academia/cartas/1joao/${path}`));
  assert.equal(resolveLetterReturn('/academia/cartas/1joao/final?retomar=//example.com'), null);
});

test('3 João inteira e revisão de 1 João 5 usam texto e etiquetas do corpus', async () => {
  const { THREE_JOHN_GREETING, THREE_JOHN_HOSPITALITY, THREE_JOHN_CLOSING } = await import('../data/letters/threeJohn');
  const { ONE_JOHN_REVIEW_6 } = await import('../data/letters/oneJohnReview');
  const { resolveLetterReturn } = await import('./letterRoutes');
  const rows = corpusJson as unknown as CompactVerse[];
  const sections = [THREE_JOHN_GREETING, THREE_JOHN_HOSPITALITY, THREE_JOHN_CLOSING];
  const verses = sections.flatMap(s => [...s.verses]);
  assert.deepEqual(verses.map(v => v.verse), Array.from({ length: 15 }, (_, i) => i + 1));
  for (const section of sections) {
    for (const v of section.verses) {
      const row = rows.find(r => r[0] === 64 && r[1] === 1 && r[2] === v.verse);
      assert.ok(row); assert.equal(row[3], v.text); assert.equal(v.verseId, `${getBookByOrder(64)?.code}.1.${v.verse}`);
    }
    const keys = section.words.map(w => `${w.verse}-${w.surface}-${w.morph}`);
    assert.equal(new Set(keys).size, keys.length);
    for (const word of section.words) {
      const row = rows.find(r => r[0] === 64 && r[1] === 1 && r[2] === word.verse)!;
      assert.ok(row[4].some(([s, st, m]) => s === word.surface && st === word.strongs && m === word.morph), `${word.verse} ${word.surface} ${word.morph}`);
    }
    assert.equal(section.translations.length, 2);
    assert.equal(new Set(section.relatedLessons.map(r => r.id)).size, section.relatedLessons.length);
    for (const ref of section.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  }
  for (const [id, sectionId] of [['gr201-u1-l1', 's17-3joao'], ['gr201-u1-l2', 's10-3joao'], ['gr201-u1-l3', 's10-3joao'], ['gr201-u1-l4', 's10-3joao'], ['gr201-u1-l6', 's14-3joao'], ['gr201-u1-l8', 's8-3joao']]) {
    const section = getAcademyLessonById(id)!.blocks.exposicao.sections.find(s => s.id === sectionId);
    assert.ok(section);
    for (const example of section.examples) assert.ok(verses.find(v => v.verseId === example.verseId)?.text.includes(example.greek), `${example.ref}: ${example.greek}`);
  }
  const forms: Record<string, [string, number, string]> = {
    c5r1: ['ἀγαπῶμεν', 25, 'V-PAS-1P'], c5r2: ['νικήσασα', 3528, 'V-AAP-NSF'], c5r3: ['ἔχει', 2192, 'V-PAI-3S'],
    c5r4: ['εἰδῆτε', 1492, 'V-XAS-2P'], c5r5: ['αἰτώμεθα', 154, 'V-PMS-1P'], c5r6: ['φυλάξατε', 5442, 'V-AAD-2P'],
  };
  assert.equal(ONE_JOHN_REVIEW_6.length, 6);
  assert.equal(new Set(ONE_JOHN_REVIEW_6.map(q => q.id)).size, 6);
  for (const q of ONE_JOHN_REVIEW_6) {
    const row = rows.find(r => r[0] === 62 && r[1] === 5 && r[2] === Number(q.verseId.split('.')[2]));
    assert.ok(row); assert.ok(row[3].includes(q.greek), q.greek);
    const [surface, strongs, morph] = forms[q.id]!;
    assert.ok(row[4].some(([s, st, m]) => s === surface && st === strongs && m === morph), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  assert.ok(resolveLetterReturn('/academia/cartas/1joao/revisao6'));
  for (const path of ['inicio', 'hospitalidade', 'despedida']) assert.ok(resolveLetterReturn(`/academia/cartas/3joao/${path}`));
  assert.equal(resolveLetterReturn('/academia/cartas/3joao/inicio?retomar=//example.com'), null);
});

test('Filemom integral e revisão de 3 João ligam teoria e prática ao corpus', async () => {
  const { PHILEMON_GREETING, PHILEMON_APPEAL, PHILEMON_CLOSING } = await import('../data/letters/philemon');
  const { THREE_JOHN_REVIEW } = await import('../data/letters/threeJohnReview');
  const { resolveLetterReturn } = await import('./letterRoutes');
  const rows = corpusJson as unknown as CompactVerse[];
  const sections = [PHILEMON_GREETING, PHILEMON_APPEAL, PHILEMON_CLOSING];
  const verses = sections.flatMap(s => [...s.verses]);
  assert.deepEqual(verses.map(v => v.verse), Array.from({ length: 25 }, (_, i) => i + 1));
  for (const section of sections) {
    for (const verse of section.verses) {
      const row = rows.find(r => r[0] === 57 && r[1] === 1 && r[2] === verse.verse);
      assert.ok(row); assert.equal(row[3], verse.text); assert.equal(verse.verseId, `${getBookByOrder(57)?.code}.1.${verse.verse}`);
    }
    const keys = section.words.map(w => `${w.verse}-${w.surface}-${w.morph}`);
    assert.equal(new Set(keys).size, keys.length);
    for (const word of section.words) {
      const row = rows.find(r => r[0] === 57 && r[1] === 1 && r[2] === word.verse)!;
      assert.ok(row[4].some(([surface, strongs, morph]) => surface === word.surface && strongs === word.strongs && morph === word.morph), `${word.verse} ${word.surface} ${word.morph}`);
    }
    assert.equal(section.translations.length, 2);
    assert.equal(new Set(section.relatedLessons.map(r => r.id)).size, section.relatedLessons.length);
    for (const ref of section.relatedLessons) assert.ok(getAcademyLessonById(ref.id));
  }
  for (const [id, sectionId] of [['gr201-u1-l1', 's18-filemom'], ['gr201-u1-l2', 's11-filemom'], ['gr201-u1-l3', 's11-filemom'], ['gr201-u1-l4', 's11-filemom'], ['gr201-u1-l6', 's15-filemom'], ['gr201-u1-l8', 's9-filemom']]) {
    const section = getAcademyLessonById(id)!.blocks.exposicao.sections.find(s => s.id === sectionId);
    assert.ok(section);
    for (const example of section.examples) assert.ok(verses.find(v => v.verseId === example.verseId)?.text.includes(example.greek), `${example.ref}: ${example.greek}`);
  }
  const forms: Record<string, [string, number, string]> = {
    '3jr1': ['ἀγαπῶ', 25, 'V-PAI-1S'], '3jr2': ['ἐχάρην', 5463, 'V-API-1S'], '3jr3': ['ποιήσεις', 4160, 'V-FAI-2S'],
    '3jr4': ['γινώμεθα', 1096, 'V-PMS-1P'], '3jr5': ['μιμοῦ', 3401, 'V-PMD-2S'], '3jr6': ['ἀσπάζου', 782, 'V-PMD-2S'],
  };
  assert.equal(THREE_JOHN_REVIEW.length, 6);
  assert.equal(new Set(THREE_JOHN_REVIEW.map(q => q.id)).size, 6);
  for (const q of THREE_JOHN_REVIEW) {
    const row = rows.find(r => r[0] === 64 && r[1] === 1 && r[2] === Number(q.verseId.split('.')[2]));
    assert.ok(row); assert.ok(row[3].includes(q.greek), q.greek);
    const [surface, strongs, morph] = forms[q.id]!;
    assert.ok(row[4].some(([s, st, m]) => s === surface && st === strongs && m === morph), q.id);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  assert.ok(resolveLetterReturn('/academia/cartas/3joao/revisao'));
  for (const path of ['inicio', 'apelo', 'despedida']) assert.ok(resolveLetterReturn(`/academia/cartas/filemom/${path}`));
  assert.equal(resolveLetterReturn('/academia/cartas/filemom/inicio?retomar=//example.com'), null);
});

test('Judas 1:1–13 e revisão de Filemom correspondem ao corpus e às lições partilhadas', async () => {
  const { JUDE_GREETING, JUDE_REMINDER, JUDE_CONTRAST, JUDE_IMAGES } = await import('../data/letters/jude');
  const { PHILEMON_REVIEW } = await import('../data/letters/philemonReview');
  const { resolveLetterReturn } = await import('./letterRoutes');
  const rows = corpusJson as unknown as CompactVerse[];
  assert.deepEqual([...JUDE_GREETING.verses, ...JUDE_REMINDER.verses, ...JUDE_CONTRAST.verses, ...JUDE_IMAGES.verses].map(v => v.verse), Array.from({ length: 13 }, (_, i) => i + 1));
  for (const section of [JUDE_GREETING, JUDE_REMINDER, JUDE_CONTRAST, JUDE_IMAGES]) {
    for (const verse of section.verses) {
      const row = rows.find(r => r[0] === 65 && r[1] === 1 && r[2] === verse.verse);
      assert.ok(row); assert.equal(verse.text, row[3]); assert.equal(verse.verseId, `JUD.1.${verse.verse}`);
    }
    for (const word of section.words) {
      const row = rows.find(r => r[0] === 65 && r[1] === 1 && r[2] === word.verse)!;
      assert.ok(row[4].some(([surface, strong, morph]) => surface === word.surface && strong === word.strongs && morph === word.morph), word.surface);
    }
    assert.equal(section.translations.length, 2);
    assert.equal(new Set(section.relatedLessons.map(x => x.id)).size, section.relatedLessons.length);
    for (const ref of section.relatedLessons) assert.ok(getAcademyLessonById(ref.id), ref.id);
  }
  for (const id of ['gr102-u1-l2', 'gr201-u1-l1', 'gr201-u1-l2', 'gr201-u1-l4', 'gr201-u1-l6', 'gr201-u1-l8']) {
    const section = getAcademyLessonById(id)!.blocks.exposicao.sections.find(x => x.id === 's-jude');
    assert.ok(section, id);
    for (const example of section.examples) assert.ok(rows.find(r => r[0] === 65 && `JUD.${r[1]}.${r[2]}` === example.verseId)?.[3].includes(example.greek), example.greek);
  }
  assert.equal(PHILEMON_REVIEW.length, 6);
  assert.equal(new Set(PHILEMON_REVIEW.map(q => q.id)).size, 6);
  const reviewForms: Record<string, [string, number, string]> = {
    fmr1: ['Φιλήμονι', 5371, 'N-DSM'], fmr2: ['γένηται', 1096, 'V-AMS-3S'],
    fmr3: ['ἐβουλόμην', 1014, 'V-IMI-1S'], fmr4: ['ἐχωρίσθη', 5563, 'V-API-3S'],
    fmr5: ['προσλαβοῦ', 4355, 'V-AMD-2S'], fmr6: ['ὀναίμην', 3685, 'V-AMO-1S'],
  };
  for (const q of PHILEMON_REVIEW) {
    const row = rows.find(r => r[0] === 57 && `PHM.${r[1]}.${r[2]}` === q.verseId);
    assert.ok(row); assert.ok(row[3].includes(q.greek), q.greek);
    const [surface, strong, morph] = reviewForms[q.id]!;
    assert.ok(row[4].some(([s, n, m]) => s === surface && n === strong && m === morph), surface);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  assert.equal(resolveLetterReturn('/academia/cartas/judas/inicio')?.label, 'Judas 1:1–4');
  assert.equal(resolveLetterReturn('/academia/cartas/judas/lembrete')?.label, 'Judas 1:5–7');
  assert.equal(resolveLetterReturn('/academia/cartas/judas/contraste')?.label, 'Judas 1:8–10');
  assert.equal(resolveLetterReturn('/academia/cartas/judas/imagens')?.label, 'Judas 1:11–13');
  assert.equal(resolveLetterReturn('/academia/cartas/filemom/revisao')?.label, 'revisão de Filemom');
  for (const unsafe of ['/academia/cartas/judas/inicio?x=1', '//example.com', '__proto__']) assert.equal(resolveLetterReturn(unsafe), null);
});


test('perguntas de exploração e novos exemplos de Judas citam o corpus com opções válidas', async () => {
  const { JUDE_GUIDED, JUDE_FURTHER_READING } = await import('../data/letters/judeGuided');
  const rows = corpusJson as unknown as CompactVerse[];
  const questions = Object.values(JUDE_GUIDED).flat();
  assert.equal(questions.length, 24);
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
  for (const q of questions) {
    const row = rows.find(r => r[0] === 65 && `JUD.${r[1]}.${r[2]}` === q.verseId);
    assert.ok(row?.[3].includes(q.greek), q.greek);
    assert.ok(q.correct >= 0 && q.correct < q.options.length);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  for (const id of ['gr102-u1-l2', 'gr201-u1-l1', 'gr201-u1-l2', 'gr201-u1-l6', 'gr201-u1-l8']) {
    const section = getAcademyLessonById(id)!.blocks.exposicao.sections.find(x => x.id === 's-jude-more');
    assert.ok(section, id);
    for (const example of section.examples) assert.ok(rows.find(r => r[0] === 65 && `JUD.${r[1]}.${r[2]}` === example.verseId)?.[3].includes(example.greek), example.greek);
  }
  for (const item of Object.values(JUDE_FURTHER_READING).flat()) {
    const row = rows.find(r => r[0] === 61 && `2PE.${r[1]}.${r[2]}` === item.verseId);
    assert.ok(row?.[3].includes(item.greek), item.verseId);
  }
});


test('Judas 1:14–25 completa o texto e relaciona formas e aulas existentes', async () => {
  const { JUDE_PROPHECY, JUDE_APOSTLES, JUDE_MERCY, JUDE_DOXOLOGY } = await import('../data/letters/jude');
  const { resolveLetterReturn } = await import('./letterRoutes');
  const rows = corpusJson as unknown as CompactVerse[];
  const sections = [JUDE_PROPHECY, JUDE_APOSTLES, JUDE_MERCY, JUDE_DOXOLOGY];
  assert.deepEqual(sections.flatMap(s => s.verses.map(v => v.verse)), Array.from({ length: 12 }, (_, i) => i + 14));
  for (const section of sections) {
    for (const verse of section.verses) {
      const row = rows.find(r => r[0] === 65 && r[1] === 1 && r[2] === verse.verse);
      assert.ok(row); assert.equal(verse.text, row[3]); assert.equal(verse.verseId, `JUD.1.${verse.verse}`);
    }
    for (const word of section.words) {
      const row = rows.find(r => r[0] === 65 && r[1] === 1 && r[2] === word.verse);
      assert.ok(row?.[4].some(([surface, strong, morph]) => surface === word.surface && strong === word.strongs && morph === word.morph), word.surface);
    }
    assert.equal(section.translations.length, 2);
    assert.equal(new Set(section.relatedLessons.map(x => x.id)).size, section.relatedLessons.length);
    for (const ref of section.relatedLessons) assert.ok(getAcademyLessonById(ref.id), ref.id);
  }
  for (const id of ['gr102-u1-l2', 'gr201-u1-l1', 'gr201-u1-l2', 'gr201-u1-l3', 'gr201-u1-l4', 'gr201-u1-l6']) {
    const section = getAcademyLessonById(id)!.blocks.exposicao.sections.find(x => x.id === 's-jude-final');
    assert.ok(section, id);
    for (const example of section.examples) assert.ok(rows.find(r => r[0] === 65 && `JUD.${r[1]}.${r[2]}` === example.verseId)?.[3].includes(example.greek), example.greek);
  }
  for (const path of ['profecia', 'apostolos', 'misericordia', 'louvor']) assert.ok(resolveLetterReturn(`/academia/cartas/judas/${path}`));
  for (const unsafe of ['/academia/cartas/judas/louvor?x=1', '//example.com', '__proto__']) assert.equal(resolveLetterReturn(unsafe), null);
});
