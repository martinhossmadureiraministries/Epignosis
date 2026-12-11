// Após npm run build e npm run preview: CHROMIUM_PATH=… node scripts/test-academia-integrada.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
try {
  for (const width of [320, 360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const errors = []; page.on('pageerror', (error) => errors.push(String(error)));
    const checkWidth = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `overflow em ${width}px: ${page.url()}`);
    try {
      await page.goto(`${base}/#/academia`);
      await page.getByRole('heading', { name: 'Estudo integrado à lição atual' }).waitFor();
      await checkWidth();
      await page.goto(`${base}/#/academia/gr102-u1-l1/lexico`);
      await page.getByText('Faixa curada:', { exact: false }).first().waitFor();
      const lessonText = await page.locator('main').innerText();
      const strongs = new Set(lessonText.match(/G\d+/g));
      await page.getByRole('button', { name: 'Enviar todos para SM-2' }).tap();
      await page.getByRole('status').filter({ hasText: /SM-2/ }).waitFor();
      await page.getByRole('link', { name: /Rever o vocabulário desta lição/ }).tap();
      await page.getByText(/Léxico da lição/).waitFor();
      await checkWidth();
      await page.getByRole('button', { name: /^Iniciar sessão \(/ }).tap();
      await page.getByText(/Cartão 1\//).waitFor();
      const sessionText = await page.locator('main').innerText();
      const activeStrong = sessionText.match(/G\d+/)?.[0];
      assert.ok(activeStrong && strongs.has(activeStrong), `Strong fora da lição: ${activeStrong}`);
      await page.getByRole('button', { name: /Revelar resposta/ }).tap();
      await page.getByRole('button', { name: /^Bom/ }).tap();
      await page.getByRole('link', { name: 'Voltar à lição', exact: true }).tap();
      await page.getByRole('link', { name: /Rever o vocabulário desta lição/ }).waitFor();
      await page.goto(`${base}/#/academia/gr102-u1-l1/exposicao`);
      await page.getByRole('link', { name: /Treinar δόξα na oficina/ }).tap();
      await page.locator('#decl-model').waitFor();
      assert.equal(await page.locator('#decl-model').inputValue(), 'doxa');
      await checkWidth();
      await page.getByRole('link', { name: 'Voltar ao bloco da lição' }).tap();
      await page.getByRole('link', { name: /Treinar δόξα na oficina/ }).waitFor();
      await page.goto(`${base}/#/academia/gr102-u1-l2/analise`);
      await page.getByRole('link', { name: /Treinar artigo e adjetivo/ }).tap();
      await page.getByRole('heading', { name: 'Artigo e adjetivo em três géneros' }).waitFor();
      await page.getByRole('link', { name: 'Voltar ao bloco da lição' }).tap();
      await page.goto(`${base}/#/academia/gr201-u1-l1/analise`);
      await page.getByText('Decompor antes de decorar').waitFor();
      assert.equal(await page.getByLabel('Prática complementar da lição').count(), 0);
      await page.goto(`${base}/#/academia/gr201-u1-l1/leitura`);
      const readerLink = page.getByRole('link', { name: /Abrir o capítulo do primeiro versículo da lição/ });
      await readerLink.waitFor({ timeout: 30000 });
      assert.match(await readerLink.getAttribute('href'), /verso=1JN\.1\.5/);
      await readerLink.tap();
      await page.waitForURL('**/#/leitura?verso=1JN.1.5');
      await checkWidth();
      await page.goto(`${base}/#/vocabulario/sm2?licao=inexistente`);
      await page.getByRole('alert').filter({ hasText: 'Filtro não reconhecido' }).waitFor();
      assert.deepEqual(errors, []);
      console.log(`Academia integrada ${width}px: OK`);
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
