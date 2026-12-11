// Após build e preview: CHROMIUM_PATH=… node scripts/test-oficina-verbos.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const readProgress = (page) => page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => { const request = indexedDB.open('KoineStudioOfflineDB'); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
  const result = {};
  for (const store of ['srsCards', 'userStats', 'academyProgress', 'competencyMastery', 'xpLedger']) {
    result[store] = await new Promise((resolve, reject) => { const request = db.transaction(store).objectStore(store).getAll(); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
  }
  db.close(); return result;
});
try {
  for (const width of [320, 360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const errors = []; page.on('pageerror', (error) => errors.push(String(error)));
    const checkWidth = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `overflow ${width}px: ${page.url()}`);
    try {
      await page.goto(`${base}/#/treino`);
      await page.getByRole('link', { name: /Oficina de Verbos/ }).tap();
      await page.getByRole('heading', { name: 'Oficina de Verbos' }).waitFor();
      await checkWidth();
      await page.locator('#verb-answer').fill('λυω');
      await page.getByRole('button', { name: 'Verificar forma' }).tap();
      await page.getByText('Reveja os acentos ou espíritos:', { exact: false }).waitFor();
      await page.locator('#verb-answer').fill('λύω');
      await page.getByRole('button', { name: 'Verificar forma' }).tap();
      await page.getByText('Correto! λύω').waitFor();
      await page.getByRole('button', { name: 'Próxima pessoa', exact: true }).tap();
      assert.equal(await page.locator('#verb-answer').inputValue(), '');
      await page.getByRole('button', { name: 'Mostrar paradigma' }).tap();
      await page.getByRole('table').waitFor(); await checkWidth();
      await page.locator('#verb-model').selectOption('segundo-aoristo');
      assert.equal(await page.getByRole('table').count(), 0);
      await page.getByText('Forma 1 de 6', { exact: false }).first().waitFor();
      const recognition = page.locator('fieldset').filter({ hasText: 'Selecione todas as pessoas possíveis' });
      await recognition.getByLabel('1.ª singular').check();
      await page.getByRole('button', { name: 'Verificar pessoas' }).tap();
      await page.getByText('Reveja as possibilidades.').waitFor();
      await recognition.getByLabel('3.ª plural').check();
      await page.getByRole('button', { name: 'Verificar pessoas' }).tap();
      await page.getByText(/Neste modelo: 1.ª singular e 3.ª plural/).waitFor();
      assert.equal(await page.getByText('V-AAI-3P').count(), 0);
      await page.getByLabel('ὅσοι, sujeito plural').check();
      await page.getByRole('button', { name: 'Verificar contexto' }).tap();
      await page.getByText(/Etiqueta do corpus:/).waitFor();
      await page.getByRole('link', { name: 'Abrir capítulo em Jo 1:12' }).tap();
      await page.waitForURL('**/#/leitura?verso=JHN.1.12');
      await page.goto(`${base}/#/academia/gr201-u1-l5/analise`);
      await page.getByRole('link', { name: /Abrir oficina de verbos/ }).waitFor();
      const before = await readProgress(page);
      await page.getByRole('link', { name: /Abrir oficina de verbos/ }).tap();
      await page.locator('#verb-model').waitFor();
      assert.equal(await page.locator('#verb-model').inputValue(), 'segundo-aoristo');
      await page.locator('#verb-answer').fill('ἔλαβον');
      await page.getByRole('button', { name: 'Verificar forma' }).tap();
      await page.getByText('Correto! ἔλαβον').waitFor();
      const after = await readProgress(page);
      assert.deepEqual(after, before, 'prática não deve alterar cartões, progresso, XP nem competências');
      await page.getByRole('link', { name: 'Voltar ao bloco da lição' }).tap();
      await page.waitForURL('**/#/academia/gr201-u1-l5/analise');
      await page.goto(`${base}/#/academia/gr102-u1-l1/analise`);
      await page.getByRole('link', { name: /Treinar δόξα na oficina/ }).waitFor();
      assert.equal(await page.getByLabel('Prática verbal complementar da lição').count(), 0);
      assert.deepEqual(errors, []);
      console.log(`Oficina de Verbos ${width}px: OK`);
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
