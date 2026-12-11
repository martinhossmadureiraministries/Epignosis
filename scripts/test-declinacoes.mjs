// Execute após npm run build e npm run preview. CHROMIUM_PATH aponta para Chrome/Chromium.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const executablePath = process.env.CHROMIUM_PATH;
if (!executablePath) throw new Error('Defina CHROMIUM_PATH.');
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
try {
  for (const width of [320, 360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    try {
      await page.goto(`${base}/#/treino`, { waitUntil: 'domcontentloaded' });
      await page.getByRole('link', { name: /Oficina de Declinações/ }).tap();
      await page.getByRole('heading', { name: 'Oficina de Declinações' }).waitFor();
      assert.equal(await page.locator('nav[aria-label="Navegação principal"]:visible').getByRole('link', { name: 'Treino', exact: true }).getAttribute('aria-current'), 'page');
      await page.locator('#decl-model').selectOption('logos');
      await page.locator('#decl-answer').fill('λογος');
      await page.getByRole('button', { name: 'Verificar', exact: true }).tap();
      await page.getByText(/A forma aproxima-se/).waitFor();
      await page.locator('#decl-answer').fill('λόγος');
      await page.getByRole('button', { name: 'Verificar', exact: true }).tap();
      await page.getByText(/Correto!/).waitFor();
      await page.getByRole('button', { name: 'Próxima célula' }).tap();
      await page.getByText('Célula 2 de 10', { exact: false }).waitFor();
      await page.getByRole('button', { name: 'Mostrar paradigma didático' }).tap();
      await page.getByRole('table').waitFor();
      const checkWidth = async (label) => {
        const d = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
        assert.ok(d.scroll <= width + 1, `${width}px ${label}: ${JSON.stringify(d)}`);
      };
      await checkWidth('paradigma');
      await page.locator('#decl-search').fill('λογου');
      await page.getByRole('button', { name: 'Pesquisar' }).tap();
      await page.getByRole('button', { name: /λόγος · G3056/ }).waitFor({ timeout: 30000 });
      await page.getByRole('button', { name: /λόγος · G3056/ }).tap();
      await page.getByRole('region', { name: 'Formas atestadas' }).getByText('N-GSM').first().waitFor();
      await page.getByText('Não atestado nesta pesquisa.').first().waitFor();
      await checkWidth('corpus');
      const ref = page.getByRole('link', { name: /Abrir capítulo de Mt 5:32/ });
      assert.equal(await ref.getAttribute('href'), '#/leitura?verso=MAT.5.32');
      await ref.tap();
      await page.waitForURL('**/#/leitura?verso=MAT.5.32');
      await page.getByRole('heading', { name: 'Leitura Contínua' }).waitFor();
      assert.deepEqual(errors, []);
      console.log(`Oficina de Declinações ${width}px: OK`);
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
