// Após build e preview: CHROMIUM_PATH=… node scripts/test-consulta-verbos.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const readProgress = (page) => page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => { const request = indexedDB.open('KoineStudioOfflineDB'); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
  const data = {};
  for (const name of ['srsCards', 'userStats', 'academyProgress', 'competencyMastery', 'xpLedger']) data[name] = await new Promise((resolve, reject) => { const request = db.transaction(name).objectStore(name).getAll(); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
  db.close(); return data;
});
try {
  for (const width of [320, 360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const errors = []; page.on('pageerror', (error) => errors.push(String(error)));
    const checkWidth = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `overflow ${width}px: ${page.url()}`);
    try {
      await page.goto(`${base}/#/treino/verbos?strongs=G2983`);
      await page.getByRole('heading', { name: 'Consultar e praticar verbos do NT' }).waitFor();
      assert.equal(await page.locator('#verb-corpus-search').inputValue(), 'G2983');
      const before = await readProgress(page);
      await page.getByRole('button', { name: 'Pesquisar verbo' }).tap();
      await page.getByRole('button', { name: /λαμβάνω · G2983/ }).tap({ timeout: 30000 });
      await page.getByText(/258 ocorrências verbais etiquetadas/).waitFor();
      await page.locator('#verb-corpus-group').selectOption('AAI');
      await page.getByRole('heading', { name: 'Praticar formas encontradas' }).waitFor();
      await page.getByRole('button', { name: 'Verificar no corpus' }).tap();
      await page.getByText('Escreva uma forma antes de verificar.').waitFor();
      await page.locator('#verb-corpus-answer').fill('ἔλαβον');
      await page.getByRole('button', { name: 'Verificar no corpus' }).tap();
      await page.getByText('Forma encontrada nesta etiqueta do corpus.').waitFor();
      await page.locator('#verb-corpus-answer').fill('λυω');
      await page.getByRole('button', { name: 'Verificar no corpus' }).tap();
      await page.getByText(/isso não prova que seja incorreta/).waitFor();
      await page.getByRole('button', { name: 'Mostrar formas atestadas' }).tap();
      const result = page.getByLabel('Formas do verbo selecionado');
      await result.getByText('V-AAI-1S').first().waitFor();
      await result.getByText('V-AAI-3P').first().waitFor();
      await checkWidth();
      await page.locator('#verb-corpus-group').selectOption('AAP');
      assert.equal(await page.getByRole('heading', { name: 'Praticar formas encontradas' }).count(), 0);
      await page.getByRole('button', { name: 'Mostrar formas atestadas' }).tap();
      await result.locator('ul').getByText(/Particípio/).first().waitFor();
      await checkWidth();
      const after = await readProgress(page);
      assert.deepEqual(after, before, 'consulta não deve alterar progresso, cartões nem XP');
      await page.locator('#verb-corpus-search').fill('G3056');
      await page.getByRole('button', { name: 'Pesquisar verbo' }).tap();
      await page.getByText('0 verbos encontrados', { exact: false }).waitFor();
      assert.equal(await page.getByLabel('Formas do verbo selecionado').count(), 0);
      await page.locator('#verb-corpus-search').fill('ἔλαβον');
      await page.getByRole('button', { name: 'Pesquisar verbo' }).tap();
      await page.getByRole('button', { name: /λαμβάνω · G2983/ }).tap();
      await page.locator('#verb-corpus-group').selectOption('AAI');
      await page.getByRole('button', { name: 'Mostrar formas atestadas' }).tap();
      const reference = page.getByRole('link', { name: 'Abrir capítulo de Jo 10:18' });
      await reference.tap();
      await page.waitForURL('**/#/leitura?verso=JHN.10.18');
      assert.deepEqual(errors, []);
      console.log(`Consulta de verbos ${width}px: OK`);
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
