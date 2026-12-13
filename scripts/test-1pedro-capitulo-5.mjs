// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-1pedro-capitulo-5.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const snapshot = page => page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => { const r = indexedDB.open('KoineStudioOfflineDB'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  const result = {};
  for (const name of ['srsCards', 'userStats', 'academyProgress', 'competencyMastery', 'xpLedger', 'dailyChallenges', 'gameRuns', 'gameStats']) result[name] = await new Promise((resolve, reject) => { const r = db.transaction(name).objectStore(name).getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  db.close(); return result;
});
try {
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
    const fit = async label => { const d = await page.evaluate(() => ({ inner: innerWidth, scroll: document.documentElement.scrollWidth })); assert.ok(d.inner <= width + 1 && d.scroll <= width + 1, `${label} ${width}px ${JSON.stringify(d)}`); };
    const save = async (ref, value) => { await page.getByLabel(`A sua tradução de ${ref}`).fill(value); await page.getByRole('button', { name: 'Guardar rascunho' }).tap(); await page.getByText('Rascunho guardado neste dispositivo.').waitFor(); };
    try {
      await page.goto(`${base}/#/academia/cartas/1pedro/provas`); await save('1 Pe 4:12–19', 'Anterior preservado.');
      const before = await snapshot(page);
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 5:1–7' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 5:1–7 · Cuidado e humildade' }).waitFor();
      await page.getByText('Anterior preservado.', { exact: true }).waitFor();
      await context.setOffline(true);
      await page.getByText(/A imagem pastoral não autoriza controlo/).waitFor();
      await page.getByText('Perguntas de exploração · 5 atividades').tap();
      await page.getByLabel('1.ª singular', { exact: true }).check();
      await page.getByRole('button', { name: 'Verificar questão 1' }).tap();
      await page.getByText(/Correto! παρακαλῶ é presente ativo/).waitFor();
      await save('1 Pe 5:1–7', 'Cuidado e humildade.'); await fit('pastoreio');
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 5:8–14' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 5:8–14 · Vigilância e despedida' }).waitFor();
      await page.getByText('Cuidado e humildade.', { exact: true }).waitFor();
      await page.getByText(/o papel exato de Silvano/).waitFor();
      await page.getByRole('heading', { name: '7 · Rever 1 Pedro inteira' }).waitFor();
      await save('1 Pe 5:8–14', 'Vigilância e paz.'); await fit('final e revisão');
      assert.deepEqual(await snapshot(page), before);
      await context.setOffline(false); await page.reload();
      await page.waitForFunction(() => document.querySelector('#first-peter-ending-draft')?.value === 'Vigilância e paz.');
      await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).nth(2).tap();
      await page.getByRole('link', { name: /Voltar ao estudo de 1 Pedro 5:8–14/ }).tap();
      await page.waitForFunction(() => document.querySelector('#first-peter-ending-draft')?.value === 'Vigilância e paz.');
      await page.getByRole('link', { name: 'Rever 1 Pedro 5:1–7' }).tap();
      await page.waitForFunction(() => document.querySelector('#first-peter-shepherds-draft')?.value === 'Cuidado e humildade.');
      await page.getByRole('link', { name: 'Rever 1 Pedro 4:12–19' }).tap();
      await page.waitForFunction(() => document.querySelector('#first-peter-trial-draft')?.value === 'Anterior preservado.');
      await page.goto(`${base}/#/academia/cartas/1pedro`); await page.getByRole('link', { name: 'Abrir 1 Pedro 5:8–14' }).waitFor(); await fit('mapa');
      await page.goto(`${base}/#/academia/gr201-u1-l4/workbook`); await page.locator('#w-1pe5-watch').waitFor(); await fit('exercício');
      assert.deepEqual(errors, []); console.log(`1 Pedro capítulo 5: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
