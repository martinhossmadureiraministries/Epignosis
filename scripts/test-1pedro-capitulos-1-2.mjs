// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-1pedro-capitulos-1-2.mjs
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
      await page.goto(`${base}/#/academia/cartas/1pedro/santidade`); await save('1 Pe 1:13–21', 'Esperança anterior.');
      const before = await snapshot(page);
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 1:22–25' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 1:22–25 · Amor e palavra permanente' }).waitFor();
      await page.getByText('Esperança anterior.', { exact: true }).waitFor();
      await context.setOffline(true);
      await page.getByText('Perguntas de exploração · 4 atividades').tap();
      await page.getByLabel('ἀγαπήσατε', { exact: true }).check(); await page.getByRole('button', { name: 'Verificar questão 1' }).tap();
      await page.getByText(/Correto! ἀγαπήσατε é imperativo/).waitFor(); await save('1 Pe 1:22–25', 'Amor fraterno.'); await fit('amor');
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 2:1–10' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 2:1–10 · Crescimento e pedras vivas' }).waitFor();
      await page.getByRole('button', { name: 'οἰκοδομεῖσθε', exact: true }).tap(); await page.getByText('presente passivo do indicativo, 2.ª plural · V-PPI-2P').waitFor();
      await save('1 Pe 2:1–10', 'Pedras vivas.'); await fit('pedras');
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 2:11–17' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 2:11–17 · Conduta, liberdade e respeito' }).waitFor();
      await save('1 Pe 2:11–17', 'Liberdade e respeito.'); await fit('liberdade');
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 2:18–25' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 2:18–25 · Sofrimento injusto e contexto' }).waitFor();
      await page.getByText(/Não legitima a escravidão nem deve ser usada/).waitFor();
      await page.getByText('Perguntas de exploração · 8 atividades').tap();
      await page.getByLabel('Injusto', { exact: true }).check(); await page.getByRole('button', { name: 'Verificar questão 2' }).tap();
      await page.getByText(/Correto! ἀδίκως significa injustamente/).waitFor();
      await save('1 Pe 2:18–25', 'Sofrimento injusto.'); await fit('sofrimento');
      assert.deepEqual(await snapshot(page), before);
      await context.setOffline(false); await page.reload();
      await page.waitForFunction(() => document.querySelector('#first-peter-suffering-draft')?.value === 'Sofrimento injusto.');
      await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).nth(2).tap();
      await page.getByRole('link', { name: /Voltar ao estudo de 1 Pedro 2:18–25/ }).tap();
      await page.waitForFunction(() => document.querySelector('#first-peter-suffering-draft')?.value === 'Sofrimento injusto.');
      await page.getByRole('link', { name: 'Rever 1 Pedro 2:11–17' }).tap();
      await page.waitForFunction(() => document.querySelector('#first-peter-freedom-draft')?.value === 'Liberdade e respeito.');
      await page.getByRole('link', { name: 'Rever 1 Pedro 2:1–10' }).tap();
      await page.waitForFunction(() => document.querySelector('#first-peter-stones-draft')?.value === 'Pedras vivas.');
      await page.getByRole('link', { name: 'Rever 1 Pedro 1:22–25' }).tap();
      await page.waitForFunction(() => document.querySelector('#first-peter-love-draft')?.value === 'Amor fraterno.');
      await page.goto(`${base}/#/academia/cartas/1pedro`);
      await page.getByRole('link', { name: 'Abrir 1 Pedro 2:18–25' }).waitFor(); await fit('mapa');
      await page.goto(`${base}/#/academia/gr201-u1-l4/workbook`); await page.locator('#w-1pe-love').waitFor(); await fit('exercício');
      assert.deepEqual(errors, []); console.log(`1 Pedro 1:22–2:25: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
