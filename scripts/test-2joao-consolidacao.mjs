// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-2joao-consolidacao.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const read = page => page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => { const r = indexedDB.open('KoineStudioOfflineDB'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  const out = {}; for (const name of ['srsCards', 'userStats', 'academyProgress', 'competencyMastery', 'xpLedger', 'academyDrafts']) out[name] = await new Promise((resolve, reject) => { const r = db.transaction(name).objectStore(name).getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); db.close(); return out;
});
try {
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
    const fit = async label => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${label} · ${width}px`);
    try {
      await page.goto(`${base}/#/academia/cartas/2joao`);
      await page.getByLabel('Traduza o versículo', { exact: false }).fill('Rascunho preservado.'); await page.getByRole('button', { name: 'Guardar rascunho' }).tap(); await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      await page.getByRole('link', { name: 'Abrir desafio e vocabulário de 2 João' }).tap();
      await page.getByRole('heading', { name: 'Desafio · 2 João' }).waitFor(); const before = await read(page);
      await context.setOffline(true);
      for (let i = 0; i < 13; i++) {
        await page.getByText(`Questão ${i + 1} de 13`, { exact: false }).waitFor();
        await page.locator('input[name="review-2john"]').first().check();
        await page.getByRole('button', { name: 'Verificar resposta' }).tap();
        await page.getByRole('button', { name: i === 12 ? 'Ver resultado' : 'Próxima questão' }).tap();
      }
      await page.getByText('13 de 13 respostas certas na primeira tentativa.').waitFor();
      assert.deepEqual(await read(page), before); await fit('desafio');
      const row = page.getByRole('listitem').filter({ hasText: 'G225' });
      const existing = before.srsCards.find(c => c.strongs === 'G225');
      if (!existing) { await row.getByRole('button', { name: 'Adicionar ao SM-2' }).tap(); await row.getByRole('button', { name: 'Já no SM-2' }).waitFor(); }
      const after = await read(page);
      if (existing) assert.deepEqual(after.srsCards.find(c => c.strongs === 'G225'), existing);
      else assert.equal(after.srsCards.filter(c => c.strongs === 'G225').length, 1);
      for (const key of ['userStats','academyProgress','competencyMastery','xpLedger','academyDrafts']) assert.deepEqual(after[key], before[key]);
      await context.setOffline(false);
      await page.getByRole('link', { name: 'Exercício sobre o futuro · GR201 1.3' }).tap();
      await page.locator('#w-2jo-truth-future').waitFor();
      await page.getByRole('link', { name: 'Voltar ao estudo de revisão de 2 João' }).tap();
      await page.getByRole('heading', { name: 'Desafio · 2 João' }).waitFor();
      await page.getByRole('link', { name: 'Rever cartões desta seleção' }).tap();
      await page.getByText(/Seleção de 2 João/).waitFor(); await fit('SM-2');
      await page.getByRole('button', { name: /Iniciar sessão/ }).tap();
      const key = (await page.locator('text=/Grego → Português · G[0-9]+/').first().textContent()).match(/G\d+/)?.[0];
      assert.ok(['G225','G25','G3306','G1515','G26','G1785','G4043','G1322'].includes(key), `unexpected card ${key}`);
      await page.getByRole('button', { name: 'Terminar sessão' }).tap();
      assert.deepEqual(await read(page), after);
      await page.goto(`${base}/#/vocabulario/sm2?carta=invalida`); await page.getByRole('alert').getByText(/Filtro não reconhecido/).waitFor();
      assert.equal(await page.getByRole('button', { name: /Iniciar sessão/ }).isDisabled(), true);
      await page.goto(`${base}/#/jogos/leituras`); await page.getByLabel('Só 2 João').check(); await page.getByLabel('Desafio · até 12 questões, sem pista').check(); await page.getByRole('button', { name: 'Começar desafio' }).tap();
      for (let i = 0; i < 12; i++) { await page.getByText(`Questão ${i + 1}/12`).waitFor(); await page.locator('input[name="reading-answer"]').first().check(); await page.getByRole('button', { name: i === 11 ? 'Ver resultado' : 'Próxima questão' }).tap(); }
      await page.getByText('Rever as respostas desta sessão').tap();
      const rows = await page.locator('details ol li').evaluateAll(nodes => nodes.map(n => ({ text: n.textContent, href: n.querySelector('a')?.getAttribute('href') })));
      assert.equal(rows.length, 12); for (const row of rows) { const v = Number(row.text.match(/2JN\.1\.(\d+)/)?.[1]); const path = v === 1 ? '/academia/cartas/2joao' : `/academia/cartas/2joao/${v <= 3 ? 'saudacao' : v <= 6 ? 'verdade' : v <= 9 ? 'advertencia' : 'despedida'}`; assert.ok(row.href.endsWith(path), JSON.stringify(row)); }
      assert.deepEqual(await read(page), after); await fit('jogo');
      await page.goto(`${base}/#/academia/cartas/2joao`); await page.waitForFunction(() => document.querySelector('#letter-draft')?.value === 'Rascunho preservado.');
      assert.deepEqual(errors, []); console.log(`2 João consolidação: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
