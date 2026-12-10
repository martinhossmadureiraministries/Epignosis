// Regressão visual/interativa: inicie `npm run build && npm run preview` antes de executar.
// Forneça CHROMIUM_PATH para um executável Chromium/Chrome local.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const executablePath = process.env.CHROMIUM_PATH;
if (!executablePath) throw new Error('Defina CHROMIUM_PATH para o executável Chromium/Chrome.');
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
try {
  for (const width of [320, 360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    try {
      const errors = [];
      page.on('pageerror', (error) => errors.push(String(error)));
      await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
      const nav = page.locator('nav[aria-label="Navegação principal"]:visible');
      for (const [name, route, title] of [
        ['Academia', 'academia', 'Academia de Grego Koiné'],
        ['Bancada', 'bancada', 'Bancada'],
        ['Academia', 'academia', 'Academia de Grego Koiné'],
        ['Leitura', 'leitura', 'Leitura Contínua'],
        ['Treino', 'treino', 'Treino'],
        ['Hoje', '', 'Bem-vindo'],
      ]) {
        const link = nav.getByRole('link', { name, exact: true });
        await link.tap({ timeout: 10000 });
        await page.waitForURL(`**/#/${route}`, { timeout: 15000 });
        await page.locator('main').getByText(title, { exact: false }).first().waitFor();
        await nav.locator('a[aria-current="page"]').filter({ hasText: name }).waitFor({ timeout: 15000 });
        assert.equal(await link.getAttribute('aria-current'), 'page', `${width}px: aba ativa ${name}`);
        const dims = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: window.innerWidth }));
        assert.ok(dims.scroll <= width + 1 && dims.inner <= width + 1, `${width}px / ${route}: overflow ${JSON.stringify(dims)}`);
      }
      await nav.getByRole('link', { name: 'Academia', exact: true }).tap();
      await page.getByTestId('academy-lesson-card-gr201-u1-l7').waitFor();
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await nav.getByRole('link', { name: 'Bancada', exact: true }).tap({ timeout: 10000 });
      await page.waitForURL('**/#/bancada');
      if (width === 320 || width === 390) {
        for (const [lesson, title] of [['gr201-u1-l7', 'Imperfeito médio-passivo em narrativa'], ['gr201-u1-l8', 'Aoristo passivo: forma e participantes'], ['gr201-u1-l9', 'Aoristo médio: formas e relações']]) {
          for (const block of ['objetivos', 'exposicao', 'voz_alta', 'lexico', 'analise', 'workbook', 'leitura', 'avaliacao']) {
            await page.goto(`${base}/#/academia/${lesson}/${block}`, { waitUntil: 'domcontentloaded' });
            await page.getByRole('heading', { name: title }).waitFor();
            const dims = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: window.innerWidth }));
            assert.ok(dims.scroll <= width + 1 && dims.inner <= width + 1, `${width}px / ${lesson} / ${block}: overflow ${JSON.stringify(dims)}`);
            await nav.getByRole('link', { name: 'Bancada', exact: true }).tap({ timeout: 10000 });
            await page.waitForURL('**/#/bancada');
          }
        }
      }
      assert.deepEqual(errors, [], `${width}px: erros de JavaScript`);
      console.log(`Navegação móvel ${width}px: OK`);
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
