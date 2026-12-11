// Após npm run build e npm run preview: CHROMIUM_PATH=… node scripts/test-concordancia.mjs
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
      const models = page.locator('section[aria-labelledby="agreement-model-title"]');
      const syn = page.locator('section[aria-labelledby="syncretism-title"]');
      const context = page.locator('section[aria-labelledby="agreement-context-title"]');
      await models.waitFor();
      await models.locator('#agreement-answer').fill('ὁ');
      await models.getByRole('button', { name: 'Verificar forma' }).tap();
      await models.getByText('Correto! ὁ').waitFor();
      await models.getByRole('button', { name: 'Próxima forma' }).tap();
      await models.getByText('Produção · célula 2 de 8').waitFor();
      await models.getByRole('combobox', { name: 'Género do paradigma' }).selectOption('N');
      await models.getByText('Produção · célula 1 de 8').waitFor();
      await models.locator('#agreement-answer').fill('το');
      await models.getByRole('button', { name: 'Verificar forma' }).tap();
      await models.getByText(/Reveja acento/).waitFor();
      await models.getByRole('button', { name: 'Mostrar quadro de concordância' }).tap();
      const table = models.getByRole('table');
      await table.waitFor();
      const vocative = table.getByRole('row', { name: /Vocativo/ });
      assert.equal(await vocative.getByRole('cell').first().textContent(), '—');
      await models.getByRole('combobox', { name: 'Paradigma de concordância' }).selectOption('agathos');
      await models.getByText('Produção · célula 1 de 10').waitFor();
      await models.locator('#agreement-answer').fill('ἀγαθόν');
      await models.getByRole('button', { name: 'Verificar forma' }).tap();
      await models.getByText('Correto! ἀγαθόν').waitFor();
      await syn.getByRole('checkbox', { name: 'Genitivo · plural · masculino' }).check();
      await syn.getByRole('button', { name: 'Verificar análises' }).tap();
      await syn.getByText(/Reveja as possibilidades/).waitFor();
      await syn.getByRole('checkbox', { name: 'Genitivo · plural · feminino' }).check();
      await syn.getByRole('checkbox', { name: 'Genitivo · plural · neutro' }).check();
      await syn.getByRole('button', { name: 'Verificar análises' }).tap();
      await syn.getByText(/Correto!/).waitFor();
      await syn.getByRole('button', { name: 'Próxima análise' }).tap();
      assert.equal(await syn.getByRole('checkbox', { checked: true }).count(), 0);
      await context.getByRole('radio', { name: 'Acusativo singular masculino' }).check();
      await context.getByRole('button', { name: 'Verificar contexto' }).tap();
      await context.getByText(/Reveja: Dativo singular neutro/).waitFor();
      await context.getByRole('radio', { name: 'Dativo singular neutro' }).check();
      await context.getByRole('button', { name: 'Verificar contexto' }).tap();
      await context.getByText(/Correto!/).waitFor();
      const ref = context.getByRole('link', { name: /Abrir capítulo de Jo 1:33/ });
      assert.equal(await ref.getAttribute('href'), '#/leitura?verso=JHN.1.33');
      const dims = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: innerWidth }));
      assert.ok(dims.scroll <= width + 1, `${width}px overflow ${JSON.stringify(dims)}`);
      await ref.tap();
      await page.waitForURL('**/#/leitura?verso=JHN.1.33');
      await page.getByRole('heading', { name: 'Leitura Contínua' }).waitFor();
      assert.deepEqual(errors, []);
      console.log(`Concordância ${width}px: OK`);
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
