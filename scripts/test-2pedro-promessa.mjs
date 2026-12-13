// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-2pedro-promessa.mjs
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
      await page.goto(`${base}/#/academia/cartas/2pedro/imagens`);
      await page.getByLabel('A sua tradução de 2 Pe 2:11–22').fill('Rascunho das imagens.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      await page.getByRole('link', { name: 'Continuar para 2 Pedro 3:1–10' }).tap();
      await page.getByRole('heading', { name: '2 Pedro 3:1–10 · Recordação e promessa' }).waitFor();
      await page.getByText('Rascunho das imagens.', { exact: true }).waitFor();
      const before = await snapshot(page);
      await context.setOffline(true);
      await page.getByRole('button', { name: 'εὑρεθήσεται', exact: true }).tap();
      await page.getByText('futuro passivo do indicativo, 3.ª singular · V-FPI-3S').waitFor();
      await page.getByText('εὑρεθήσεται · 2 Pe 3:10 · G2147').waitFor();
      await page.getByText('Perguntas de exploração · 10 atividades').tap();
      await page.getByLabel('εὑρεθήσεται: será encontrada', { exact: true }).check();
      await page.getByRole('button', { name: 'Verificar questão 10' }).tap();
      await page.getByText(/Correto! O SBLGNT lê εὑρεθήσεται/).waitFor();
      await page.getByLabel('A sua tradução de 2 Pe 3:1–10').fill('A terra e as obras nela serão encontradas.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      const saved = await snapshot(page);
      assert.equal(saved.academyDrafts.length, before.academyDrafts.length + 1);
      for (const k of Object.keys(before).filter(k => k !== 'academyDrafts')) assert.deepEqual(saved[k], before[k], k);
      await fit('promessa');
      await context.setOffline(false);
      await page.reload(); await page.waitForFunction(() => document.querySelector('#two-peter-promise-draft')?.value === 'A terra e as obras nela serão encontradas.');
      await page.getByRole('button', { name: 'Comparar propostas' }).tap();
      await page.getByText('Duas propostas em revisão, não uma resposta única:').waitFor();
      await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).nth(3).tap();
      await page.getByRole('link', { name: /Voltar ao estudo de 2 Pedro 3:1–10/ }).tap();
      await page.waitForFunction(() => document.querySelector('#two-peter-promise-draft')?.value === 'A terra e as obras nela serão encontradas.');
      await page.getByRole('link', { name: 'Rever 2 Pedro 2:11–22' }).tap();
      await page.waitForFunction(() => document.querySelector('#two-peter-images-draft')?.value === 'Rascunho das imagens.');
      await page.goto(`${base}/#/jogos/leituras`);
      await page.getByLabel('Só 2 Pedro').check(); await page.getByLabel('Desafio · até 12 questões, sem pista').check();
      await page.getByRole('button', { name: 'Começar desafio' }).tap(); const beforeGame = await snapshot(page);
      for (let i = 0; i < 12; i++) {
        await page.getByText(`Questão ${i + 1}/12`).waitFor();
        await page.locator('input[name="reading-answer"]').first().check();
        await page.getByRole('button', { name: i === 11 ? 'Ver resultado' : 'Próxima questão' }).tap();
      }
      await page.getByText('Rever as respostas desta sessão').tap();
      const result = await page.locator('details ol li').evaluateAll(nodes => nodes.map(n => ({ text: n.textContent, href: n.querySelector('a')?.getAttribute('href') })));
      assert.equal(result.length, 12);
      for (const row of result) if (row.text.includes('2PE.3.')) { const verse = Number(row.text.match(/2PE\.3\.(\d+)/)?.[1]); assert.ok(row.href.endsWith(verse <= 10 ? '/promessa' : '/final'), JSON.stringify(row)); }
      assert.deepEqual(await snapshot(page), beforeGame); await fit('jogo');
      await page.goto(`${base}/#/academia/gr201-u1-l8/workbook`);
      await page.locator('#w-2pe3-found').waitFor(); await fit('exercício');
      assert.deepEqual(errors, []); console.log(`2 Pedro 3:1–10: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
