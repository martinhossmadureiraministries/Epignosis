import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { markAppBooted } from './bootSplash';

const INDEX_HTML = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const MAIN_TSX = readFileSync(new URL('../../src/main.tsx', import.meta.url), 'utf8');

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

test('main.tsx está ligado a markAppBooted() (regressão: #boot-splash nunca pode ficar por dispensar)', () => {
  assert.match(MAIN_TSX, /import\s*\{\s*markAppBooted\s*\}\s*from\s*'\.\/lib\/bootSplash'/);
  assert.match(MAIN_TSX, /markAppBooted\(\)/);
  assert.match(INDEX_HTML, /id="boot-splash"/);
});

test('watchdog inline de index.html é ES5 puro (compatível com WebViews antigos)', () => {
  const match = INDEX_HTML.match(/<script id="ek-boot-watchdog">([\s\S]*?)<\/script>/);
  assert.ok(match, 'script #ek-boot-watchdog existe em index.html');
  const code = match[1];
  assert.doesNotMatch(code, /=>/, 'sem arrow functions');
  assert.doesNotMatch(code, /`/, 'sem template literals');
  assert.doesNotMatch(code, /\b(const|let)\s/, 'sem const/let');
  assert.doesNotMatch(code, /\?\.|\?\?/, 'sem optional chaining / nullish coalescing');
});

test('markAppBooted() esconde e remove #boot-splash do DOM sem disparar o watchdog de erro', async () => {
  const dom = new JSDOM(INDEX_HTML, { runScripts: 'dangerously', url: 'https://localhost/' });
  const g = globalThis as unknown as { window: unknown; document: unknown };
  const prevWindow = g.window;
  const prevDocument = g.document;
  g.window = dom.window;
  g.document = dom.window.document;

  try {
    const splash = dom.window.document.getElementById('boot-splash');
    assert.ok(splash, '#boot-splash começa presente antes do boot');

    markAppBooted();
    assert.equal((dom.window as unknown as { __EK_BOOTED__: boolean }).__EK_BOOTED__, true);
    assert.equal(splash.classList.contains('hidden'), true, 'recebe .hidden imediatamente');
    assert.equal(dom.window.getComputedStyle(splash).pointerEvents, 'none', 'não bloqueia toques');

    await sleep(360);
    assert.equal(dom.window.document.getElementById('boot-splash'), null, 'é removido do DOM após o fade');
    assert.equal(dom.window.document.getElementById('boot-retry'), null, 'sem ecrã de erro quando o boot é OK');
    dom.window.close();
  } finally {
    g.window = prevWindow;
    g.document = prevDocument;
  }
});

test('SyntaxError antes do boot mostra diagnóstico visível e botão "Tentar novamente" (nunca splash mudo)', () => {
  const dom = new JSDOM(INDEX_HTML, { runScripts: 'dangerously', url: 'https://localhost/' });
  try {
    const syntaxErr = new dom.window.SyntaxError('Unexpected token');
    const ev = new dom.window.ErrorEvent('error', {
      error: syntaxErr,
      message: 'Uncaught SyntaxError: Unexpected token',
      filename: 'https://localhost/assets/index-abc.js',
      lineno: 1,
    });
    dom.window.dispatchEvent(ev);

    const retry = dom.window.document.getElementById('boot-retry');
    const detail = dom.window.document.getElementById('boot-error-detail');
    assert.ok(retry, 'botão de retry visível imediatamente');
    assert.ok(detail, 'detalhe do erro visível');
    assert.match(detail.textContent ?? '', /SyntaxError/);
    assert.equal(dom.window.document.getElementById('boot-splash')?.classList.contains('hidden'), false);
    assert.equal(typeof (retry as HTMLElement & { onclick: unknown }).onclick, 'function');
  } finally {
    dom.window.close();
  }
});
