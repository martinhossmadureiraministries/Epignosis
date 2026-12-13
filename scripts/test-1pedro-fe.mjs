// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-1pedro-fe.mjs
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
    try {
      await page.goto(`${base}/#/academia/cartas/1pedro/inicio`);
      await page.getByLabel('A sua tradução de 1 Pe 1:1–5').fill('Uma esperança viva.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap(); await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 1:6–12' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 1:6–12 · Fé, alegria e anúncio' }).waitFor();
      await page.getByText('Uma esperança viva.', { exact: true }).waitFor();
      const before = await snapshot(page);
      await context.setOffline(true);
      await page.getByRole('button', { name: 'ἐδήλου', exact: true }).tap();
      await page.getByText('imperfeito ativo do indicativo, 3.ª singular · V-IAI-3S').waitFor();
      await page.getByText('Perguntas de exploração · 7 atividades').tap();
      await page.getByLabel('χρυσίου', { exact: true }).check();
      await page.getByRole('button', { name: 'Verificar questão 2' }).tap();
      await page.getByText(/Correto! ἀπολλυμένου e δοκιμαζομένου/).waitFor();
      await page.getByLabel('A sua tradução de 1 Pe 1:6–12').fill('A fé e a alegria.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      assert.deepEqual(await snapshot(page), before); await fit('estudo offline');
      await context.setOffline(false); await page.reload();
      await page.waitForFunction(() => document.querySelector('#first-peter-faith-draft')?.value === 'A fé e a alegria.');
      await page.getByRole('button', { name: 'Comparar propostas' }).tap();
      await page.getByText('Duas propostas em revisão, não uma resposta única:').waitFor();
      await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).nth(2).tap();
      await page.getByRole('link', { name: /Voltar ao estudo de 1 Pedro 1:6–12/ }).tap();
      await page.waitForFunction(() => document.querySelector('#first-peter-faith-draft')?.value === 'A fé e a alegria.');
      await page.getByRole('link', { name: 'Rever 1 Pedro 1:1–5' }).tap();
      await page.waitForFunction(() => document.querySelector('#first-peter-opening-draft')?.value === 'Uma esperança viva.');
      await page.goto(`${base}/#/academia/cartas/1pedro`);
      await page.getByRole('link', { name: 'Abrir 1 Pedro 1:6–12' }).waitFor(); await fit('mapa');
      await page.goto(`${base}/#/academia/gr201-u1-l4/workbook`); await page.locator('#w-1pe-prophets').waitFor(); await fit('exercício');
      assert.deepEqual(errors, []); console.log(`1 Pedro 1:6–12: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
