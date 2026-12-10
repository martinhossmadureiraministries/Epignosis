import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NT_BOOK_CATALOG } from '../data/ntBooks';
import { getEddyLanzChapterUrl } from './eddyLanzCatalog';

// Exemplos transcritos da página da fonte, cobrindo todos os 27 livros e nomes especiais.
test('ligações publicadas para os 27 livros e exceções do catálogo', () => {
  const firstPaths = [
    'ev/01-Mt-01', 'ev/02-Mark-01', 'ev/03-Luke-01', 'ev/04-John-01', 'acts/05-Acts-01',
    'cp/06-Rom-01', 'cp/07-1-Cor-01', 'cp/08-2-Cor-01', 'cp/09-Gal-01', 'cp/10-Eph-01',
    'cp/11-Phil-01', 'cp/12-Col-01', 'cp/13-1-Thess-01', 'cp/14-2-Thess-01', 'cp/15-1Tim-01',
    'cp/16-2Tim-01', 'cp/17-Tit-01', 'cp/18-Philemon-01', 'cp/19-Heb-01', 'cath-eps/20-James-1',
    'cath-eps/21-1-Peter-1', 'cath-eps/22-2-Peter-1', 'cath-eps/23-1-John-1', 'cath-eps/24-2-John',
    'cath-eps/25-3-John', 'cath-eps/26-Jude-1', 'rev/27-Revelation-01',
  ];
  for (const [i, path] of firstPaths.entries()) {
    assert.equal(getEddyLanzChapterUrl(40 + i, 1), `https://www.lanz.li/grnt/${path}.mp3`);
  }
  assert.equal(getEddyLanzChapterUrl(44, 21), 'https://www.lanz.li/grnt/acts/05-Acts-21a.mp3');
  assert.equal(getEddyLanzChapterUrl(66, 22), 'https://www.lanz.li/grnt/rev/27-Revelation-22.mp3');
});

test('o catálogo cobre os capítulos da app e rejeita referências inválidas', () => {
  const urls: string[] = [];
  for (const book of NT_BOOK_CATALOG) {
    assert.equal(getEddyLanzChapterUrl(book.order, 0), null);
    assert.equal(getEddyLanzChapterUrl(book.order, book.chapters + 1), null);
    for (let chapter = 1; chapter <= book.chapters; chapter++) {
      const url = getEddyLanzChapterUrl(book.order, chapter);
      assert.ok(url);
      urls.push(url);
    }
  }
  assert.equal(urls.length, 260);
  assert.equal(new Set(urls).size, 260);
  assert.equal(getEddyLanzChapterUrl(39, 1), null);
  assert.equal(getEddyLanzChapterUrl(43, 1.5), null);
  assert.equal(getEddyLanzChapterUrl(43, NaN), null);
});
