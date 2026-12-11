// npm run build && npm run preview; CHROMIUM_PATH=… node scripts/test-familias-declinacao.mjs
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
      await page.goto(`${base}/#/treino/declinacoes`, { waitUntil: 'domcontentloaded' });
      const clues = page.locator('section[aria-labelledby="clues-title"]');
      const diag = page.locator('section[aria-labelledby="diagnostic-title"]');
      await clues.waitFor();
      await clues.getByRole('button', { name: 'Investigar pistas' }).tap();
      await clues.getByText('Indique as duas formas antes de investigar.').waitFor();
      await clues.getByLabel('Nominativo singular').fill('ὄρος');
      await clues.getByLabel('Genitivo singular').fill('ὄρους');
      await clues.getByRole('button', { name: 'Investigar pistas' }).tap();
      await clues.getByText(/Pista: 3.ª declinação/).waitFor();
      await clues.getByLabel('Nominativo singular').fill('Ἀβραάμ');
      await clues.getByLabel('Genitivo singular').fill('Ἀβραάμ');
      await clues.getByRole('button', { name: 'Investigar pistas' }).tap();
      await clues.getByText(/Sem identificação segura/).waitFor();
      await diag.getByRole('radio', { name: '3.ª declinação' }).check();
      await diag.getByRole('button', { name: 'Verificar declinação' }).tap();
      await diag.getByText(/Reveja: 2.ª declinação/).waitFor();
      await diag.getByRole('radio', { name: '2.ª declinação' }).check();
      await diag.getByRole('button', { name: 'Verificar declinação' }).tap();
      await diag.getByText(/Correto!/).waitFor();
      assert.equal(await diag.getByRole('link', { name: 'Mt 5:37' }).getAttribute('href'), '#/leitura?verso=MAT.5.37');
      await diag.getByRole('button', { name: 'Próxima palavra' }).tap();
      assert.equal(await diag.getByRole('radio', { checked: true }).count(), 0);
      await page.locator('summary').filter({ hasText: 'Abrir mapa de famílias e exceções' }).tap();
      await page.getByRole('button', { name: 'Treinar πόλις' }).tap();
      const select = page.locator('#decl-model');
      assert.equal(await select.inputValue(), 'polis');
      await page.locator('#decl-answer').fill('πόλις');
      await page.getByRole('button', { name: 'Verificar', exact: true }).tap();
      await page.getByText('Correto! πόλις').waitFor();
      await page.getByRole('button', { name: 'Próxima célula' }).tap();
      await page.locator('#decl-answer').fill('πόλεις');
      await page.getByRole('button', { name: 'Verificar', exact: true }).tap();
      await page.getByText('Correto! πόλεις').waitFor();
      await select.selectOption('oros');
      await page.locator('#decl-answer').fill('ὄρος');
      await page.getByRole('button', { name: 'Verificar', exact: true }).tap();
      await page.getByText('Correto! ὄρος').waitFor();
      const dims = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
      assert.ok(dims.scroll <= width + 1, `${width}px: overflow ${JSON.stringify(dims)}`);
      assert.deepEqual(errors, []);
      console.log(`Famílias de declinação ${width}px: OK`);
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
