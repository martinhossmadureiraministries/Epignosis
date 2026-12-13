// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-2pedro-crescimento.mjs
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
      await page.goto(`${base}/#/academia/cartas/2pedro/inicio`);
      await page.getByLabel('A sua tradução de 2 Pe 1:1–4').fill('Primeiro trecho independente.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      await page.getByRole('link', { name: 'Continuar para 2 Pedro 1:5–11' }).tap();
      await page.getByRole('heading', { name: '2 Pedro 1:5–11 · Fé, virtudes e perseverança' }).waitFor();
      const before = await snapshot(page);
      await context.setOffline(true);
      await page.getByRole('button', { name: 'ἐπιχορηγηθήσεται', exact: true }).tap();
      await page.getByText('futuro passivo do indicativo, 3.ª singular · V-FPI-3S').waitFor();
      await page.getByLabel('A sua tradução de 2 Pe 1:5–11').fill('Acrescentai à vossa fé a virtude.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      const saved = await snapshot(page);
      assert.equal(saved.academyDrafts.length, before.academyDrafts.length + 1);
      for (const k of Object.keys(before).filter(k => k !== 'academyDrafts')) assert.deepEqual(saved[k], before[k], k);
      await fit('crescimento');
      await context.setOffline(false);
      await page.reload(); await page.waitForFunction(() => document.querySelector('#two-peter-growth-draft')?.value === 'Acrescentai à vossa fé a virtude.');
      await page.getByRole('button', { name: 'Comparar propostas' }).tap();
      await page.getByText('Duas propostas em revisão, não uma resposta única:').waitFor();
      await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).first().tap();
      await page.getByRole('link', { name: /Voltar ao estudo de 2 Pedro 1:5–11/ }).tap();
      await page.waitForFunction(() => document.querySelector('#two-peter-growth-draft')?.value === 'Acrescentai à vossa fé a virtude.');
      await page.getByRole('link', { name: 'Rever 2 Pedro 1:1–4' }).tap();
      await page.waitForFunction(() => document.querySelector('#two-peter-opening-draft')?.value === 'Primeiro trecho independente.');
      await page.goto(`${base}/#/jogos/leituras`);
      await page.getByLabel('Só 2 Pedro').check();
      await page.getByLabel('Desafio · até 12 questões, sem pista').check();
      await page.getByRole('button', { name: 'Começar desafio' }).tap();
      const beforeGame = await snapshot(page);
      for (let i = 0; i < 12; i++) {
        await page.getByText(`Questão ${i + 1}/12`).waitFor();
        assert.equal(await page.locator('input[name="reading-answer"]').count(), 3);
        await page.locator('input[name="reading-answer"]').first().check();
        await page.getByRole('button', { name: i === 11 ? 'Ver resultado' : 'Próxima questão' }).tap();
        await fit('desafio');
      }
      await page.getByText(/de 12 respostas certas/).waitFor();
      await page.getByText('Rever as respostas desta sessão').tap();
      const links = page.getByRole('link', { name: 'Abrir trecho na Academia' });
      assert.equal(await links.count(), 12);
      assert.ok(await links.evaluateAll(nodes => nodes.every(n => /\/2pedro\/(inicio|crescimento|testemunho|advertencia|imagens|promessa|final)$/.test(n.getAttribute('href')))));
      assert.deepEqual(await snapshot(page), beforeGame);
      await page.goto(`${base}/#/academia/gr201-u1-l8/workbook`);
      await page.locator('#w-2pe-entry').waitFor(); await fit('exercício');
      assert.deepEqual(errors, []); console.log(`2 Pedro 1:5–11 e leitura: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
