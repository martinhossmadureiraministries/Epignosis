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
