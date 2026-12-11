// Depois de npm run build e npm run preview: CHROMIUM_PATH=… node scripts/test-conjugador-piloto.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const readProgress = (page) => page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => { const request = indexedDB.open('KoineStudioOfflineDB'); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
  const data = {};
  for (const name of ['srsCards', 'userStats', 'academyProgress', 'competencyMastery', 'xpLedger']) data[name] = await new Promise((resolve, reject) => { const req = db.transaction(name).objectStore(name).getAll(); req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });
  db.close(); return data;
});
try {
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = []; page.on('pageerror', (error) => errors.push(String(error)));
    const checkWidth = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `overflow ${width}px: ${page.url()}`);
    try {
      await page.goto(`${base}/#/academia/gr201-u1-l5/analise`);
      await page.getByText('Aplicação orientada', { exact: false }).waitFor();
      const before = await readProgress(page);
      await page.getByRole('link', { name: 'Abrir oficina de verbos' }).tap();
      await page.getByRole('heading', { name: 'Conjugador piloto · 11 verbos' }).waitFor();
      assert.equal(await page.locator('#pilot-verb').inputValue(), 'G2983');
      assert.equal(await page.locator('#pilot-group').inputValue(), 'AAI');
      await context.setOffline(true);
      await page.locator('#pilot-answer').fill('ἔλαβον');
      await page.getByRole('button', { name: 'Verificar no modelo' }).tap();
      await page.getByText('Coincide com o modelo em revisão.').waitFor();
      await page.getByRole('button', { name: 'Mostrar quadro do modelo' }).tap();
      const pilot = page.locator('#conjugador-piloto');
      assert.ok(await pilot.getByText('ἔλαβον', { exact: true }).count() >= 2);
      await checkWidth();
      await context.setOffline(false);
      await page.getByRole('button', { name: 'Comparar grafias com o NT' }).tap();
      await pilot.getByText('grafia e etiqueta no corpus').first().waitFor({ timeout: 30000 });
      assert.deepEqual(await readProgress(page), before, 'protótipo não deve gravar progresso ou XP');
      await pilot.getByRole('link', { name: 'Jo 10:18' }).first().tap();
      await page.waitForURL('**/#/leitura?verso=JHN.10.18');
      await page.goto(`${base}/#/treino/verbos`);
      await page.getByRole('heading', { name: 'Conjugador piloto · 11 verbos' }).waitFor();
      await page.locator('#pilot-verb').selectOption('G2064');
      assert.equal(await page.locator('#pilot-group').inputValue(), 'PMI');
      assert.equal(await page.locator('#pilot-group option[value="PAI"]').count(), 0);
      await page.locator('#pilot-verb').selectOption('G1510');
      await page.getByRole('button', { name: 'Mostrar quadro do modelo' }).tap();
      await page.locator('#conjugador-piloto').getByText('exceção lexical do motor').first().waitFor();
      await page.locator('#pilot-verb').selectOption('G25');
      assert.equal(await page.locator('#pilot-group').inputValue(), 'PAI');
      assert.equal(await page.getByRole('button', { name: 'Ocultar quadro do modelo' }).count(), 0);
      await page.locator('#pilot-answer').fill('αγαπω');
      await page.getByRole('button', { name: 'Verificar no modelo' }).tap();
      await page.getByText('Grafia próxima; reveja diacríticos.', { exact: false }).waitFor();
      await page.locator('#pilot-verb').selectOption('G2192');
      await page.locator('#pilot-group').selectOption('IAI');
      await page.locator('#pilot-answer').fill('εἶχον');
      await page.getByRole('button', { name: 'Verificar no modelo' }).tap();
      await page.getByText('Coincide com o modelo em revisão.').waitFor();
      await page.getByRole('button', { name: 'Mostrar quadro do modelo' }).tap();
      assert.ok(await page.locator('#conjugador-piloto').getByText('εἶχον', { exact: true }).count() >= 2);
      await page.locator('#pilot-verb').selectOption('G4100');
      await page.locator('#pilot-group').selectOption('AAI');
      await page.locator('#pilot-answer').fill('ἐπίστευσα');
      await page.getByRole('button', { name: 'Verificar no modelo' }).tap();
      await page.getByText('Coincide com o modelo em revisão.').waitFor();
      await page.locator('#pilot-verb').selectOption('G4160');
      await page.locator('#pilot-answer').fill('ποιῶ');
      await page.getByRole('button', { name: 'Verificar no modelo' }).tap();
      await page.getByText('Coincide com o modelo em revisão.').waitFor();
      await page.evaluate(() => { window.location.hash = '#/treino/verbos?strongs=G4100&grupo=AAI'; });
      await page.waitForURL('**/#/treino/verbos?strongs=G4100&grupo=AAI');
      await page.waitForFunction(() => document.querySelector('#pilot-verb')?.value === 'G4100');
      assert.equal(await page.locator('#pilot-group').inputValue(), 'AAI');
      assert.equal(await page.locator('#verb-corpus-search').inputValue(), 'G4100');
      await page.evaluate(() => { window.location.hash = '#/treino/verbos?strongs=G999999&grupo=AAI'; });
      await page.waitForURL('**/#/treino/verbos?strongs=G999999&grupo=AAI');
      await page.waitForFunction(() => document.querySelector('#pilot-verb')?.value === 'G3089');
      assert.equal(await page.locator('#pilot-group').inputValue(), 'PAI');
      await checkWidth();
      assert.deepEqual(errors, []);
      console.log(`Conjugador piloto ${width}px: OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
