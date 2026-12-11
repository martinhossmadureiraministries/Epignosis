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
