// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-1pedro-inicio.mjs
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
      await page.goto(`${base}/#/academia/cartas/2pedro/final`);
      await page.getByLabel('A sua tradução de 2 Pe 3:11–18').fill('Crescei na graça.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap(); await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      await page.getByRole('link', { name: 'Iniciar 1 Pedro' }).tap();
      await page.getByRole('link', { name: 'Abrir 1 Pedro 1:1–5' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 1:1–5 · Saudação e esperança' }).waitFor();
      const before = await snapshot(page);
      await context.setOffline(true);
      await page.getByRole('button', { name: 'τετηρημένην', exact: true }).tap();
      await page.getByText('particípio perfeito passivo, acusativo feminino singular · V-XPP-ASF').waitFor();
      await page.getByText('Perguntas de exploração · 5 atividades').tap();
      await page.getByLabel('Infinitivo aoristo passivo', { exact: true }).check();
      await page.getByRole('button', { name: 'Verificar questão 5' }).tap();
      await page.getByText(/Correto! ἀποκαλυφθῆναι é infinitivo/).waitFor();
      await page.getByLabel('A sua tradução de 1 Pe 1:1–5').fill('Uma esperança viva.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      assert.deepEqual(await snapshot(page), before); await fit('estudo offline');
      await context.setOffline(false); await page.reload();
      await page.waitForFunction(() => document.querySelector('#first-peter-opening-draft')?.value === 'Uma esperança viva.');
      await page.getByRole('button', { name: 'Comparar propostas' }).tap();
      await page.getByText('Duas propostas em revisão, não uma resposta única:').waitFor();
      await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).first().tap();
      await page.getByRole('link', { name: /Voltar ao estudo de 1 Pedro 1:1–5/ }).tap();
      await page.waitForFunction(() => document.querySelector('#first-peter-opening-draft')?.value === 'Uma esperança viva.');
      await page.goto(`${base}/#/academia/cartas/2pedro/final`);
      await page.waitForFunction(() => document.querySelector('#two-peter-closing-draft')?.value === 'Crescei na graça.');
      await page.goto(`${base}/#/jogos/leituras`);
      await page.getByLabel('Só 1 Pedro').check(); await page.getByLabel('Desafio · até 12 questões, sem pista').check();
      await page.getByRole('button', { name: 'Começar desafio' }).tap(); const beforeGame = await snapshot(page);
      for (let i = 0; i < 12; i++) {
        await page.getByText(`Questão ${i + 1}/12`).waitFor();
        await page.locator('input[name="reading-answer"]').first().check();
        await page.getByRole('button', { name: i === 11 ? 'Ver resultado' : 'Próxima questão' }).tap();
      }
      await page.getByText('Rever as respostas desta sessão').tap();
      const rows = await page.locator('details ol li').evaluateAll(nodes => nodes.map(n => ({ text: n.textContent, href: n.querySelector('a')?.getAttribute('href') })));
      assert.equal(rows.length, 12); for (const row of rows) { const match = row.text.match(/1PE\.(\d+)\.(\d+)/); assert.ok(match, JSON.stringify(row)); const ch = Number(match[1]); const verse = Number(match[2]); const section = ch === 1 ? verse <= 5 ? 'inicio' : verse <= 12 ? 'fe' : verse <= 21 ? 'santidade' : 'amor' : ch === 2 ? (verse <= 10 ? 'pedras' : verse <= 17 ? 'liberdade' : 'sofrimento') : ch === 3 ? (verse <= 7 ? 'familia' : verse <= 17 ? 'paz' : 'batismo') : ch === 4 ? (verse <= 11 ? 'servico' : 'provas') : (verse <= 7 ? 'pastoreio' : 'final'); assert.ok(row.href.endsWith(`/academia/cartas/1pedro/${section}`), JSON.stringify(row)); }
      assert.deepEqual(await snapshot(page), beforeGame); await fit('jogo');
      await page.goto(`${base}/#/academia/gr201-u1-l8/workbook`); await page.locator('#w-1pe-revealed').waitFor(); await fit('exercício');
      assert.deepEqual(errors, []); console.log(`1 Pedro 1:1–5: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
