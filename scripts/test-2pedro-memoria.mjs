// Após build e preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-2pedro-memoria.mjs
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
const memoryPairs = [
  ['λόγῳ', 'Substantivo, Dativo, Singular, Masculino'], ['ἔλυσα', 'Verbo, Aoristo Ativo Indicativo, 1ª Sg.'],
  ['τῆς γραφῆς', 'Substantivo, Genitivo, Singular, Feminino'], ['λέλυκα', 'Verbo, Perfeito Ativo Indicativo, 1ª Sg.'],
  ['τὰ ἔργα', 'Substantivo, Nom./Acus., Plural, Neutro'], ['πιστεύοντι', 'Particípio Presente Ativo, Dat., Sg., Masc.'],
  ['πληθυνθείη', 'Optativo Aoristo Passivo, 3ª Sg.'], ['γένησθε', 'Subjuntivo Aoristo Médio, 2ª Pl.'],
];
const pairIndex = label => memoryPairs.findIndex(([greek, analysis]) => label === analysis || label.startsWith(`${greek} (`));
async function solveMemory(page) {
  // Reduz apenas o atraso visual de 700 ms entre erros, sem alterar a regra do jogo.
  await page.evaluate(() => { const original = window.setTimeout; window.setTimeout = (fn, ms, ...args) => original(fn, ms === 700 ? 20 : ms, ...args); });
  const cards = page.locator('.grid.grid-cols-3 > button');
  const total = await cards.count();
  while (await page.getByRole('button', { name: 'Carta virada para baixo' }).count()) {
    const firstIndex = await cards.evaluateAll(nodes => nodes.findIndex(node => !node.disabled && node.getAttribute('aria-label') === 'Carta virada para baixo'));
    assert.ok(firstIndex >= 0);
    const first = cards.nth(firstIndex);
    await first.tap();
    const known = pairIndex(await first.getAttribute('aria-label')); assert.ok(known >= 0);
    let found = false;
    for (let i = firstIndex + 1; i < total; i++) {
      const candidate = cards.nth(i);
      if (await candidate.isDisabled()) continue;
      await candidate.tap();
      await page.waitForTimeout(50);
      if (await page.getByText('Baralho completo!').isVisible() || await first.isDisabled()) { found = true; break; }
      await first.tap();
    }
    assert.ok(found, `par ${known} não foi encontrado`);
  }
  await page.getByText('Baralho completo!').waitFor();
}

try {
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
    const fit = async label => { const dims = await page.evaluate(() => ({ inner: innerWidth, scroll: document.documentElement.scrollWidth })); assert.ok(dims.inner <= width + 1 && dims.scroll <= width + 1, `${label} ${width}px ${JSON.stringify(dims)}`); };
    try {
      await page.goto(`${base}/#/academia/cartas/2pedro`);
      await page.getByRole('link', { name: 'Abrir 2 Pedro 1:1–4' }).tap();
      await page.getByRole('heading', { name: '2 Pedro 1:1–4 · Saudação e promessas' }).waitFor();
      const before = await snapshot(page);
      await context.setOffline(true);
      await page.getByRole('button', { name: 'γένησθε', exact: true }).tap();
      await page.getByText('subjuntivo aoristo médio, 2.ª plural · V-AMS-2P').waitFor();
      const input = page.getByLabel('A sua tradução de 2 Pe 1:1–4'); await input.fill('Graça e paz vos sejam multiplicadas.');
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      const saved = await snapshot(page);
      assert.equal(saved.academyDrafts.length, before.academyDrafts.length + 1);
      for (const key of Object.keys(before).filter(k => k !== 'academyDrafts')) assert.deepEqual(saved[key], before[key], key);
      await context.setOffline(false);
      await page.reload(); await page.waitForFunction(() => document.querySelector('#two-peter-opening-draft')?.value === 'Graça e paz vos sejam multiplicadas.');
      await page.getByRole('button', { name: 'Comparar propostas' }).tap();
      await page.getByText('Duas propostas em revisão, não uma resposta única:').waitFor();
      await fit('2 Pedro');
      await context.setOffline(false);
      await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).nth(1).tap();
      await page.getByRole('link', { name: /Voltar ao estudo de 2 Pedro 1:1–4/ }).tap();
      await page.getByLabel('A sua tradução de 2 Pe 1:1–4').waitFor();
      await page.waitForFunction(() => document.querySelector('#two-peter-opening-draft')?.value === 'Graça e paz vos sejam multiplicadas.');
      await page.goto(`${base}/#/jogos/memory`);
      const select = page.getByLabel('Nível do baralho'); await select.waitFor();
      assert.equal(await page.getByRole('button', { name: 'Carta virada para baixo' }).count(), 12);
      await select.selectOption('desafio'); assert.equal(await page.getByRole('button', { name: 'Carta virada para baixo' }).count(), 16);
      await select.selectOption('orientado'); assert.equal(await page.getByRole('button', { name: 'Carta virada para baixo' }).count(), 8);
      await fit('memória');
      if (width === 320) {
        const beforePractice = await snapshot(page);
        await solveMemory(page);
        await page.getByText('Pontuação de treino apenas nesta sessão, sem XP, recorde ou alteração de cartões.').waitFor();
        assert.equal(await page.getByRole('button', { name: 'Registar pontuação' }).count(), 0);
        assert.deepEqual(await snapshot(page), beforePractice);
        await select.selectOption('padrao'); await solveMemory(page);
        await page.getByRole('button', { name: 'Registar pontuação' }).tap();
        await page.getByRole('heading', { name: 'Partida registada!' }).waitFor();
        const after = await snapshot(page);
        assert.equal(after.gameRuns.length, beforePractice.gameRuns.length + 1);
        assert.equal(after.gameStats.find(x => x.gameId === 'memory')?.plays, 1);
      }
      assert.deepEqual(errors, []); console.log(`2 Pedro e Memória: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
