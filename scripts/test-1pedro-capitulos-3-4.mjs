// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-1pedro-capitulos-3-4.mjs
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
      await page.goto(`${base}/#/academia/cartas/1pedro/sofrimento`); await save('1 Pe 2:18–25', 'Anterior: cuidado.');
      const before = await snapshot(page);
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 3:1–7' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 3:1–7 · Relações familiares em contexto' }).waitFor();
      await page.getByText('Anterior: cuidado.', { exact: true }).waitFor();
      await context.setOffline(true);
      await page.getByText(/Nenhuma pessoa deve ser pressionada a permanecer em violência/).waitFor();
      await page.getByText('Perguntas de exploração · 5 atividades').tap();
      await page.getByLabel('Particípio presente passivo, nominativo feminino plural', { exact: true }).check();
      await page.getByRole('button', { name: 'Verificar questão 1' }).tap();
      await page.getByText(/Correto! É particípio presente passivo feminino plural/).waitFor();
      await save('1 Pe 3:1–7', 'Relações e respeito.'); await fit('relações');
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 3:8–17' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 3:8–17 · Paz, esperança e resposta' }).waitFor();
      await save('1 Pe 3:8–17', 'Paz e esperança.'); await fit('paz');
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 3:18–22' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 3:18–22 · Cristo, Noé e batismo' }).waitFor();
      await page.getByText(/a identidade dos espíritos, o tempo e o conteúdo da proclamação/).waitFor();
      await save('1 Pe 3:18–22', 'Perguntas sobre batismo.'); await fit('batismo');
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 4:1–11' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 4:1–11 · Vida, oração e serviço' }).waitFor();
      await page.getByText(/não deve ocultar crimes, impedir denúncia/).waitFor();
      await save('1 Pe 4:1–11', 'Dons e serviço.'); await fit('serviço');
      await page.getByRole('link', { name: 'Continuar para 1 Pedro 4:12–19' }).tap();
      await page.getByRole('heading', { name: '1 Pedro 4:12–19 · Provação e cuidado' }).waitFor();
      await page.getByText(/não obriga ninguém a tolerar violência/).waitFor();
      await save('1 Pe 4:12–19', 'Provação e cuidado.'); await fit('provas');
      assert.deepEqual(await snapshot(page), before);
      await context.setOffline(false); await page.reload();
      await page.waitForFunction(() => document.querySelector('#first-peter-trial-draft')?.value === 'Provação e cuidado.');
      await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).nth(2).tap();
      await page.getByRole('link', { name: /Voltar ao estudo de 1 Pedro 4:12–19/ }).tap();
      await page.waitForFunction(() => document.querySelector('#first-peter-trial-draft')?.value === 'Provação e cuidado.');
      for (const [label, id, value] of [['Rever 1 Pedro 4:1–11','first-peter-gifts-draft','Dons e serviço.'],['Rever 1 Pedro 3:18–22','first-peter-baptism-draft','Perguntas sobre batismo.'],['Rever 1 Pedro 3:8–17','first-peter-peace-draft','Paz e esperança.'],['Rever 1 Pedro 3:1–7','first-peter-household-draft','Relações e respeito.'],['Rever 1 Pedro 2:18–25','first-peter-suffering-draft','Anterior: cuidado.']]) {
        await page.getByRole('link', { name: label }).tap(); await page.waitForFunction(([id, value]) => document.getElementById(id)?.value === value, [id, value]);
      }
      await page.goto(`${base}/#/academia/cartas/1pedro`); await page.getByRole('link', { name: 'Abrir 1 Pedro 4:12–19' }).waitFor(); await fit('mapa');
      await page.goto(`${base}/#/academia/gr201-u1-l4/workbook`); await page.locator('#w-1pe-peace').waitFor(); await fit('exercício');
      assert.deepEqual(errors, []); console.log(`1 Pedro 3–4: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
