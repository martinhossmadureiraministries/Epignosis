// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-expansao-pratica.mjs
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
    const page = await context.newPage(); const errors = []; page.on('pageerror', error => errors.push(String(error)));
    const fit = async label => { const dims = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: innerWidth })); assert.ok(dims.scroll <= width + 1 && dims.inner <= width + 1, `${label} ${width}px: ${JSON.stringify(dims)}`); };
    try {
      await page.goto(`${base}/#/jogos/leituras`);
      await page.getByRole('button', { name: 'Como jogar e regras' }).tap();
      await page.getByText('Selecione uma resposta, leia a explicação e avance; pode abrir a carta na Academia.').waitFor();
      await page.getByLabel('Só 3 João').check();
      await page.getByLabel('Orientado · 4 questões e 2 opções').check();
      await page.getByRole('button', { name: 'Começar desafio' }).tap();
      const before = await snapshot(page);
      await context.setOffline(true);
      for (let i = 0; i < 4; i++) {
        await page.getByText(`Questão ${i + 1}/4`).waitFor();
        assert.equal(await page.locator('input[name="reading-answer"]').count(), 2);
        if (i === 0) { await page.getByRole('button', { name: 'Mostrar pista' }).tap(); await page.getByRole('button', { name: 'Ocultar pista' }).waitFor(); }
        await page.locator('input[name="reading-answer"]').first().check();
        await page.getByRole('button', { name: i === 3 ? 'Ver resultado' : 'Próxima questão' }).tap();
        await fit('leitura');
      }
      await page.getByText(/de 4 respostas certas/).waitFor();
      await page.getByText('Rever as respostas desta sessão').tap();
      assert.equal(await page.getByRole('link', { name: 'Abrir trecho na Academia' }).count(), 4);
      assert.deepEqual(await snapshot(page), before);
      await page.getByRole('button', { name: 'Escolher leituras' }).tap();
      await page.getByLabel('Só Judas').check(); await page.getByLabel('Desafio · até 12 questões, sem pista').check();
      await page.getByRole('button', { name: 'Começar desafio' }).tap();
      await page.getByText('Questão 1/12').waitFor();
      assert.equal(await page.locator('input[name="reading-answer"]').count(), 3);
      assert.equal(await page.getByRole('button', { name: 'Mostrar pista' }).count(), 0);
      await context.setOffline(false);
      await page.goto(`${base}/#/treino/verbos`);
      const explorer = page.locator('#consulta-verbos');
      await explorer.getByRole('button', { name: 'Abrir índice completo de verbos do NT' }).tap();
      await explorer.getByText(/1[.\s]?815 associações Strong/).waitFor();
      await page.getByLabel('Filtrar índice por lema, transliteração ou Strong').fill('G2983');
      await explorer.getByRole('button', { name: 'G2983', exact: true }).tap();
      await explorer.getByRole('heading', { name: /G2983/ }).waitFor();
      await explorer.getByRole('button', { name: 'Ver tabela de todas as etiquetas encontradas' }).tap();
      const table = explorer.getByRole('table', { name: /Formas encontradas/ });
      await table.waitFor();
      assert.ok(await table.getByText('ἔλαβον', { exact: true }).count() >= 2);
      await fit('tabela verbal');
      assert.deepEqual(await snapshot(page), before);
      await page.goto(`${base}/#/academia/gr201-u1-l8/workbook`);
      const exercise = page.locator('#w-phm-agent'); await exercise.waitFor();
      const draft = exercise.locator('textarea');
      await draft.fill('Pois talvez tenha sido separado.');
      await exercise.getByRole('button', { name: 'Pista 1' }).tap();
      await exercise.getByRole('button', { name: /Revelar rubrica/ }).tap();
      await exercise.getByText('Pois talvez por isso tenha sido separado.').waitFor();
      // Aguarda o debounce documentado (400 ms) antes de recarregar.
      await page.waitForTimeout(1000);
      const savedDraft = await page.evaluate(async () => {
        const db = await new Promise(resolve => { const r = indexedDB.open('KoineStudioOfflineDB'); r.onsuccess = () => resolve(r.result); });
        const saved = await new Promise(resolve => { const r = db.transaction('academyDrafts').objectStore('academyDrafts').get('gr201-u1-l8:grToPt:w-phm-agent'); r.onsuccess = () => resolve(r.result); });
        db.close(); return saved;
      });
      assert.equal(savedDraft?.text, 'Pois talvez tenha sido separado.');
      await page.reload();
      await page.locator('#w-phm-agent textarea').waitFor();
      await page.waitForFunction(() => document.querySelector('#w-phm-agent textarea')?.value === 'Pois talvez tenha sido separado.');
      await fit('workbook');
      assert.deepEqual(errors, []); console.log(`Prática integrada: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
