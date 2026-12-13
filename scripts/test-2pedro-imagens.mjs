// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-2pedro-imagens.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const snapshot = page => page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => { const r = indexedDB.open('KoineStudioOfflineDB'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  const result = {};
  for (const name of ['srsCards', 'userStats', 'academyProgress', 'competencyMastery', 'xpLedger', 'dailyChallenges', 'gameRuns', 'gameStats', 'academyDrafts']) result[name] = await new Promise((resolve, reject) => { const r = db.transaction(name).objectStore(name).getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  db.close(); return result;
});
try {
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
    const fit = async label => { const d = await page.evaluate(() => ({ inner: innerWidth, scroll: document.documentElement.scrollWidth })); assert.ok(d.inner <= width + 1 && d.scroll <= width + 1, `${label} ${width}px ${JSON.stringify(d)}`); };
    try {
      await page.goto(`${base}/#/academia/cartas/2pedro/advertencia`);
      await page.getByLabel('A sua tradução de 2 Pe 2:1–10').fill('Rascunho da advertência.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      await page.getByRole('link', { name: 'Continuar para 2 Pedro 2:11–22' }).tap();
      await page.getByRole('heading', { name: '2 Pedro 2:11–22 · Imagens e advertência' }).waitFor();
      await page.getByText('Rascunho da advertência.', { exact: true }).waitFor();
      const before = await snapshot(page);
      await context.setOffline(true);
      await page.getByRole('button', { name: 'τετήρηται', exact: true }).tap();
      await page.getByText('perfeito passivo do indicativo, 3.ª singular · V-XPI-3S').waitFor();
      await page.getByText('τετήρηται · 2 Pe 2:17 · G5083').waitFor();
      await page.getByText('Perguntas de exploração · 12 atividades').tap();
      await page.getByLabel('ὁμίχλαι e ἐλαυνόμεναι', { exact: true }).check();
      await page.getByRole('button', { name: 'Verificar questão 7' }).tap();
      await page.getByText(/Correto! ὁμίχλαι e ἐλαυνόμεναι concordam/).waitFor();
      await page.getByLabel('A sua tradução de 2 Pe 2:11–22').fill('A escuridão das trevas está reservada.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      const saved = await snapshot(page);
      assert.equal(saved.academyDrafts.length, before.academyDrafts.length + 1);
      for (const k of Object.keys(before).filter(k => k !== 'academyDrafts')) assert.deepEqual(saved[k], before[k], k);
      await fit('imagens');
      await context.setOffline(false);
      await page.reload(); await page.waitForFunction(() => document.querySelector('#two-peter-images-draft')?.value === 'A escuridão das trevas está reservada.');
      await page.getByRole('button', { name: 'Comparar propostas' }).tap();
      await page.getByText('Duas propostas em revisão, não uma resposta única:').waitFor();
      await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).nth(2).tap();
      await page.getByRole('link', { name: /Voltar ao estudo de 2 Pedro 2:11–22/ }).tap();
      await page.waitForFunction(() => document.querySelector('#two-peter-images-draft')?.value === 'A escuridão das trevas está reservada.');
      await page.getByRole('link', { name: 'Rever 2 Pedro 2:1–10' }).tap();
      await page.waitForFunction(() => document.querySelector('#two-peter-warning-draft')?.value === 'Rascunho da advertência.');
      await page.goto(`${base}/#/academia/gr201-u1-l2/workbook`);
      await page.locator('#w-2pe2-reserved').waitFor(); await fit('exercício');
      assert.deepEqual(errors, []); console.log(`2 Pedro 2:11–22: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
