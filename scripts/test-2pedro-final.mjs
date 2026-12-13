// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-2pedro-final.mjs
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
      await page.goto(`${base}/#/academia/cartas/2pedro/promessa`);
      await page.getByLabel('A sua tradução de 2 Pe 3:1–10').fill('Rascunho da promessa.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      await page.getByRole('link', { name: 'Continuar para 2 Pedro 3:11–18' }).tap();
      await page.getByRole('heading', { name: '2 Pedro 3:11–18 · Esperança e crescimento' }).waitFor();
      await page.getByText('Rascunho da promessa.', { exact: true }).waitFor();
      await page.getByRole('heading', { name: '7 · Rever 2 Pedro inteira' }).waitFor();
      const before = await snapshot(page);
      await context.setOffline(true);
      await page.getByRole('button', { name: 'αὐξάνετε', exact: true }).tap();
      await page.getByText('imperativo presente ativo, 2.ª plural · V-PAD-2P').waitFor();
      await page.getByText('Perguntas de exploração · 8 atividades').tap();
      await page.getByLabel('Imperativo presente ativo, 2.ª plural', { exact: true }).last().check();
      await page.getByRole('button', { name: 'Verificar questão 8' }).tap();
      await page.getByText(/Correto! αὐξάνετε é imperativo presente/).waitFor();
      await page.getByLabel('A sua tradução de 2 Pe 3:11–18').fill('Crescei na graça e no conhecimento.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      assert.deepEqual(await snapshot(page), before); await fit('final offline');
      await context.setOffline(false); await page.reload();
      await page.waitForFunction(() => document.querySelector('#two-peter-closing-draft')?.value === 'Crescei na graça e no conhecimento.');
      await page.getByRole('button', { name: 'Comparar propostas' }).tap();
      await page.getByText('Duas propostas em revisão, não uma resposta única:').waitFor();
      await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).first().tap();
      await page.getByRole('link', { name: /Voltar ao estudo de 2 Pedro 3:11–18/ }).tap();
      await page.waitForFunction(() => document.querySelector('#two-peter-closing-draft')?.value === 'Crescei na graça e no conhecimento.');
      await page.getByRole('link', { name: 'Rever 2 Pedro 3:1–10' }).tap();
      await page.waitForFunction(() => document.querySelector('#two-peter-promise-draft')?.value === 'Rascunho da promessa.');
      await page.goto(`${base}/#/academia/cartas/2pedro`);
      await page.getByRole('link', { name: 'Abrir 2 Pedro 3:11–18' }).waitFor(); await fit('mapa');
      await page.goto(`${base}/#/academia/gr201-u1-l8/workbook`);
      await page.locator('#w-2pe3-closing').waitFor(); await fit('exercício');
      assert.deepEqual(errors, []); console.log(`2 Pedro 3:11–18: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
