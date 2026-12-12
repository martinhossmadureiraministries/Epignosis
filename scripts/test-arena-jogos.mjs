// Após build e preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-arena-jogos.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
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
    const fit = async label => { const dims = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: innerWidth })); assert.ok(dims.scroll <= width + 1 && dims.inner <= width + 1, `${width}px ${label}: overflow ${JSON.stringify(dims)}`); };
    try {
      await page.goto(`${base}/#/jogos`);
      await page.getByText(/20 jogos jogáveis/).waitFor();
      await page.getByLabel('Procurar jogos').fill('Desafio de Leitura');
      await page.getByText('1 jogo encontrado').waitFor();
      await page.getByRole('link', { name: 'Jogar agora' }).tap();
      await page.getByRole('heading', { name: 'Desafio de leitura', exact: true }).waitFor();
      const initial = await snapshot(page);
      await page.getByLabel('Só Filemom').check();
      await context.setOffline(true);
      await page.getByRole('button', { name: 'Começar desafio' }).tap();
      for (let i = 0; i < 6; i++) {
        await page.getByText(`Questão ${i + 1}/6`).waitFor();
        await page.locator('input[name="reading-answer"]').first().check();
        await page.getByRole('link', { name: 'Abrir o trecho na Academia' }).waitFor();
        await fit('leitura');
        await page.getByRole('button', { name: i === 5 ? 'Ver resultado' : 'Próxima questão' }).tap();
      }
      await page.getByText(/de 6 respostas certas/).waitFor();
      assert.deepEqual(await snapshot(page), initial);
      await page.getByRole('button', { name: 'Escolher leituras' }).tap();
      await page.getByLabel('Só Judas').check();
      await page.getByRole('button', { name: 'Começar desafio' }).tap();
      await page.getByText('Questão 1/8').waitFor();
      assert.deepEqual(await snapshot(page), initial);
      await context.setOffline(false);
      await page.goto(`${base}/#/jogos/word_search`);
      await page.getByRole('button', { name: /Letra .*linha 1, coluna 1/ }).waitFor();
      assert.equal(await page.getByRole('button', { name: /Letra .*linha \d, coluna \d/ }).count(), 64);
      await fit('grelha');
      await page.getByRole('button', { name: /Letra .*linha 1, coluna 1/ }).tap();
      if (width === 320) await page.evaluate(() => {
        const original = IDBObjectStore.prototype.add;
        window.__restoreDailyAdd = () => { IDBObjectStore.prototype.add = original; };
        IDBObjectStore.prototype.add = function (...args) { if (this.name === 'dailyChallenges') throw new Error('Falha diária simulada'); return original.apply(this, args); };
      });
      await page.goto(`${base}/#/jogos/diario`);
      await page.getByText('Pergunta 1/7', { exact: false }).waitFor();
      await context.setOffline(true);
      for (let i = 0; i < 7; i++) {
        await page.locator('.game-option[data-key="1"]').tap();
        await page.getByRole('button', { name: i === 6 ? 'Ver resultado' : 'Próxima', exact: true }).tap();
      }
      if (width === 320) {
        await page.getByText('Não foi possível guardar o resultado. Pode tentar novamente antes de sair.').waitFor();
        assert.deepEqual(await snapshot(page), initial);
        await page.evaluate(() => window.__restoreDailyAdd());
        await page.getByRole('button', { name: 'Tentar guardar novamente' }).tap();
      }
      await page.getByText(/XP registados no seu perfil/).waitFor();
      const official = await snapshot(page);
      assert.equal(official.dailyChallenges.length, 1);
      await context.setOffline(false);
      await page.reload();
      await page.getByRole('button', { name: 'Treinar de novo' }).tap();
      for (let i = 0; i < 7; i++) {
        await page.locator('.game-option[data-key="2"]').tap();
        await page.getByRole('button', { name: i === 6 ? 'Ver resultado' : 'Próxima', exact: true }).tap();
      }
      await page.getByText('Treino de sessão concluído, sem alterar o resultado ou XP do dia.').waitFor();
      assert.deepEqual(await snapshot(page), official);
      await fit('diário');
      for (const id of ['tinta', 'word_search', 'word_order', 'memory', 'blitz', 'roots', 'diario', 'palavra-do-dia', 'a1', 'a3', 'a4', 'c1', 'b2', 'd1', 'a2', 'b1', 'b3', 'c2', 'c4', 'leituras']) {
        await page.goto(`${base}/#/jogos/${id}`);
        await page.getByLabel('Voltar à Arena de Jogos').waitFor();
        await page.getByText('A preparar o pergaminho do jogo…').waitFor({ state: 'hidden' });
        await fit(`entrada ${id}`);
      }
      if (width === 320) {
        // Falha de escrita não deve fingir registo, recorde ou XP.
        await page.evaluate(() => {
          const original = IDBObjectStore.prototype.add;
          window.__restoreGameAdd = () => { IDBObjectStore.prototype.add = original; };
          IDBObjectStore.prototype.add = function (...args) { if (this.name === 'gameRuns') throw new Error('Falha simulada'); return original.apply(this, args); };
        });
        await page.goto(`${base}/#/jogos/a4`);
        for (let i = 0; i < 8; i++) {
          await page.locator('.game-option[data-key="1"]').tap();
          await page.getByRole('button', { name: i === 7 ? 'Terminar' : 'Próxima armadilha' }).tap();
        }
        await page.getByRole('alert').filter({ hasText: 'Não foi possível confirmar o registo' }).waitFor();
        await page.getByRole('heading', { name: 'Partida concluída' }).waitFor();
        assert.equal(await page.getByText('Partida registada!').count(), 0);
        assert.equal((await snapshot(page)).gameRuns.length, official.gameRuns.length);
        await page.evaluate(() => window.__restoreGameAdd());
        await page.getByRole('button', { name: /Jogar outra vez|Treinar de novo/ }).tap();
        for (let i = 0; i < 8; i++) {
          await page.locator('.game-option[data-key="1"]').tap();
          await page.getByRole('button', { name: i === 7 ? 'Terminar' : 'Próxima armadilha' }).tap();
        }
        await page.getByRole('heading', { name: 'Partida registada!' }).waitFor();
        const registered = await snapshot(page);
        assert.equal(registered.gameRuns.length, official.gameRuns.length + 1);
        assert.equal(registered.gameStats.find(x => x.gameId === 'a4')?.plays, 1);
        // Mudança direta entre IDs não pode mostrar o resultado do jogo anterior.
        await page.evaluate(() => { location.hash = '#/jogos/leituras'; });
        await page.getByRole('heading', { name: 'Desafio de leitura', exact: true }).waitFor();
        assert.equal(await page.getByRole('alert').count(), 0);
      }
      assert.deepEqual(errors, []); console.log(`Arena: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
