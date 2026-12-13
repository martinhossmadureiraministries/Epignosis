// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-1joao-consolidacao.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const snapshot = page => page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => { const r = indexedDB.open('KoineStudioOfflineDB'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  const out = {}; for (const name of ['srsCards', 'userStats', 'academyProgress', 'competencyMastery', 'xpLedger', 'academyDrafts']) out[name] = await new Promise((resolve, reject) => { const r = db.transaction(name).objectStore(name).getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); db.close(); return out;
});
const section = (c, v) => c === 1 ? (v <= 4 ? 'inicio' : v <= 7 ? 'luz' : 'confissao') : c === 2 ? (v <= 6 ? 'conhecer' : v <= 11 ? 'mandamento' : v <= 17 ? 'mundo' : v <= 23 ? 'testemunho' : 'permanecer') : c === 3 ? (v <= 3 ? 'filhos' : v <= 10 ? 'justica' : v <= 18 ? 'amor' : 'confianca') : c === 4 ? (v <= 6 ? 'espiritos' : v <= 12 ? 'deus-amor' : 'permanecer-amor') : (v <= 5 ? 'fe' : v <= 12 ? 'vida' : 'final');
try {
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
    const fit = async label => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${label} · ${width}px`);
    try {
      await page.goto(`${base}/#/academia/cartas/1joao/inicio`);
      await page.getByLabel('A sua tradução de 1 Jo 1:1–4').fill('Rascunho de 1 João.'); await page.getByRole('button', { name: 'Guardar rascunho' }).tap(); await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      const before = await snapshot(page);
      await page.goto(`${base}/#/academia/cartas/1joao`); await page.getByRole('link', { name: 'Abrir vocabulário de 1 João' }).tap();
      await page.getByRole('heading', { name: 'Vocabulário de 1 João' }).waitFor();
      for (let c = 1; c <= 5; c++) await page.getByRole('heading', { name: `1 João · capítulo ${c}` }).waitFor();
      await context.setOffline(true);
      for (const strong of ['G5457','G5401']) {
        const row = page.getByRole('listitem').filter({ hasText: strong });
        if (!before.srsCards.some(card => card.strongs === strong)) { await row.getByRole('button', { name: 'Adicionar ao SM-2' }).tap(); await row.getByRole('button', { name: 'Já no SM-2' }).waitFor(); }
      }
      const added = await snapshot(page);
      for (const key of ['userStats','academyProgress','competencyMastery','xpLedger','academyDrafts']) assert.deepEqual(added[key], before[key]);
      for (const card of before.srsCards) assert.deepEqual(added.srsCards.find(c => c.strongs === card.strongs), card);
      assert.equal(added.srsCards.filter(c => c.strongs === 'G5457').length, 1); assert.equal(added.srsCards.filter(c => c.strongs === 'G5401').length, 1); await fit('vocabulário');
      await context.setOffline(false);
      await page.getByRole('link', { name: 'Rever cartões do capítulo 4' }).tap(); await page.getByText(/Seleção de 1 João · capítulo 4/).waitFor();
      await page.getByRole('button', { name: /Iniciar sessão/ }).tap();
      const active = (await page.locator('text=/Grego → Português · G[0-9]+/').first().textContent()).match(/G\d+/)?.[0];
      assert.ok(['G4151','G1080','G5401','G25'].includes(active), `unexpected card ${active}`);
      await page.getByRole('button', { name: 'Revelar resposta' }).tap(); await page.getByRole('button', { name: /Bom/ }).tap();
      await page.waitForFunction(async key => { const db = await new Promise((resolve, reject) => { const r = indexedDB.open('KoineStudioOfflineDB'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); const card = await new Promise((resolve, reject) => { const r = db.transaction('srsCards').objectStore('srsCards').get(key); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); db.close(); return !!card?.lastReviewed; }, active);
      const graded = await snapshot(page); assert.deepEqual(graded.srsCards.find(c => c.strongs === 'G5457'), added.srsCards.find(c => c.strongs === 'G5457'));
      assert.deepEqual(graded.academyDrafts, before.academyDrafts); assert.deepEqual(graded.academyProgress, before.academyProgress); await fit('SM-2');
      // Alterar filtro dentro de uma sessão não pode manter a fila anterior nem abrir a fila geral.
      await page.goto(`${base}/#/vocabulario/sm2`);
      await page.getByRole('button', { name: /Iniciar sessão/ }).tap();
      await page.getByRole('button', { name: 'Terminar sessão' }).waitFor();
      await page.evaluate(() => { location.hash = '#/vocabulario/sm2?carta='; });
      await page.getByRole('alert').getByText(/Filtro não reconhecido/).waitFor();
      assert.equal(await page.getByRole('button', { name: /Iniciar sessão/ }).isDisabled(), true);
      for (const query of ['carta=1joao&capitulo=0','carta=2joao&capitulo=1','carta=','capitulo=1']) {
        await page.goto(`${base}/#/vocabulario/sm2?${query}`); await page.getByRole('alert').getByText(/Filtro não reconhecido/).waitFor(); assert.equal(await page.getByRole('button', { name: /Iniciar sessão/ }).isDisabled(), true);
      }
      const afterSrs = await snapshot(page);
      await page.goto(`${base}/#/academia/cartas/1joao/revisao5`); await page.getByRole('link', { name: 'Exercícios sobre amor em contexto · GR201 1.1' }).tap();
      await page.locator('#w-1jn-love-context').waitFor(); await page.locator('#w-1jn-deeds').waitFor(); await page.getByRole('link', { name: 'Voltar ao estudo de revisão de 1 João 4' }).tap();
      await page.getByRole('heading', { name: 'Desafio · 1 João 4' }).waitFor();
      await page.goto(`${base}/#/jogos/leituras`); await page.getByLabel('Só 1 João').check(); await page.getByLabel('Desafio · até 12 questões, sem pista').check(); await page.getByRole('button', { name: 'Começar desafio' }).tap();
      for (let i = 0; i < 12; i++) { await page.getByText(`Questão ${i + 1}/12`).waitFor(); await page.locator('input[name="reading-answer"]').first().check(); await page.getByRole('button', { name: i === 11 ? 'Ver resultado' : 'Próxima questão' }).tap(); }
      await page.getByText('Rever as respostas desta sessão').tap();
      const rows = await page.locator('details ol li').evaluateAll(nodes => nodes.map(n => ({ text: n.textContent, href: n.querySelector('a')?.getAttribute('href') })));
      assert.equal(rows.length, 12); for (const row of rows) { const m = row.text.match(/1JN\.(\d+)\.(\d+)/); assert.ok(m, JSON.stringify(row)); assert.ok(row.href.endsWith(`/academia/cartas/1joao/${section(Number(m[1]), Number(m[2]))}`), JSON.stringify(row)); }
      assert.deepEqual(await snapshot(page), afterSrs); await fit('jogo');
      await page.goto(`${base}/#/academia/cartas/1joao/inicio`); await page.waitForFunction(() => document.querySelector('#onejohn-start-draft')?.value === 'Rascunho de 1 João.');
      assert.deepEqual(errors, []); console.log(`1 João consolidação: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
