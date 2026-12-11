// Após npm run build e npm run preview: CHROMIUM_PATH=… node scripts/test-percurso-grego.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const executablePath = process.env.CHROMIUM_PATH;
if (!executablePath) throw new Error('Defina CHROMIUM_PATH.');
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
try {
  for (const width of [320, 360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const errors = []; page.on('pageerror', (error) => errors.push(String(error)));
    try {
      await page.goto(`${base}/#/treino`, { waitUntil: 'domcontentloaded' });
      await page.getByRole('link', { name: /Percurso de Grego/ }).tap();
      await page.getByRole('heading', { name: 'Percurso de Grego' }).waitFor();
      assert.equal(await page.locator('nav[aria-label="Navegação principal"]:visible').getByRole('link', { name: 'Treino', exact: true }).getAttribute('aria-current'), 'page');
      const band = page.locator('#study-band');
      assert.equal(await band.inputValue(), '50plus');
      await page.getByText('309', { exact: true }).first().waitFor();
      await page.getByText('G3588', { exact: false }).first().waitFor();
      await page.getByRole('button', { name: 'Próxima página' }).tap();
      await page.getByText('Página 2 de 31').waitFor();
      await band.selectOption('26a49');
      await page.getByText('Página 1 de 22').waitFor();
      await page.getByText('216', { exact: true }).first().waitFor();
      await page.getByRole('link', { name: 'Iniciar revisão desta faixa' }).tap();
      await page.getByText(/Sessão filtrada:/).waitFor();
      const start = page.getByRole('button', { name: /^Iniciar sessão \(/ });
      await start.tap();
      await page.getByText(/Cartão 1\/10/).waitFor();
      await page.getByText('G686', { exact: false }).first().waitFor();
      await page.getByRole('button', { name: /Revelar resposta/ }).tap();
      await page.getByRole('button', { name: /^Bom/ }).tap();
      await page.getByText(/Cartão 2\/10/).waitFor();
      await page.getByRole('button', { name: 'Terminar sessão' }).tap();
      await page.goto(`${base}/#/treino/percurso`);
      await page.locator('#study-band').selectOption('26a49');
      const word = page.locator('li').filter({ hasText: 'G686' });
      await word.getByText('Revisão agendada', { exact: false }).waitFor();
      await word.getByRole('link', { name: 'Pesquisar formas no NT' }).tap();
      await page.waitForURL('**/#/treino/declinacoes?strongs=G686');
      await page.locator('#decl-search').waitFor();
      assert.equal(await page.locator('#decl-search').inputValue(), 'G686');
      await page.getByRole('button', { name: 'Pesquisar', exact: true }).tap();
      await page.getByRole('button', { name: /ἄρα · G686/ }).waitFor({ timeout: 30000 });
      await page.getByRole('button', { name: /ἄρα · G686/ }).tap();
      await page.getByText(/Nenhuma forma nominal reconhecida/).waitFor();
      const dims = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
      assert.ok(dims.scroll <= width + 1, `${width}px: overflow ${JSON.stringify(dims)}`);
      assert.deepEqual(errors, []);
      console.log(`Percurso de Grego ${width}px: OK`);
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
