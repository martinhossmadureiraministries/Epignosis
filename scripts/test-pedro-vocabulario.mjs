// Após build + preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-pedro-vocabulario.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const snapshot = page => page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => { const r = indexedDB.open('KoineStudioOfflineDB'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  const out = {}; for (const name of ['srsCards', 'userStats', 'academyProgress', 'competencyMastery', 'xpLedger', 'academyDrafts']) out[name] = await new Promise((resolve, reject) => { const r = db.transaction(name).objectStore(name).getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); db.close(); return out;
});
const selections = {
  '1pedro': [['G1680','G4102','G5479','G5485'],['G4991','G3037','G2198','G5457'],['G1515','G2962','G2588','G4982'],['G4335','G26','G1247','G1391'],['G4245','G1325','G2564','G3958']],
  '2pedro': [['G1411','G2222','G4102','G1108'],['G2889','G5442','G3986','G1401'],['G1860','G2537','G3772','G1093']],
};
try {
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
    const fit = async label => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${label} · ${width}px`);
    try {
      await page.goto(`${base}/#/academia/cartas/1pedro/inicio`); await page.getByLabel('A sua tradução de 1 Pe 1:1–5').fill('Esperança preservada.'); await page.getByRole('button', { name: 'Guardar rascunho' }).tap(); await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      await page.goto(`${base}/#/academia/cartas/2pedro/inicio`); await page.getByLabel('A sua tradução de 2 Pe 1:1–4').fill('Fé preservada.'); await page.getByRole('button', { name: 'Guardar rascunho' }).tap(); await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      const before = await snapshot(page);
      for (const [letter, selectionsByChapter] of Object.entries(selections)) {
        const name = letter === '1pedro' ? '1 Pedro' : '2 Pedro';
        await page.goto(`${base}/#/academia/cartas/${letter}`); await page.getByRole('link', { name: `Abrir vocabulário de ${name}` }).tap();
        await page.getByRole('heading', { name: `Vocabulário de ${name}` }).waitFor();
        for (let c = 1; c <= selectionsByChapter.length; c++) await page.getByRole('heading', { name: `${name} · capítulo ${c}` }).waitFor();
        await context.setOffline(true);
        const row = page.getByRole('listitem').filter({ hasText: 'G4102' });
        if (!before.srsCards.some(c => c.strongs === 'G4102')) { const button = row.getByRole('button', { name: 'Adicionar ao SM-2' }); if (await button.count()) { await button.tap(); await row.getByRole('button', { name: 'Já no SM-2' }).waitFor(); } }
        const s = await snapshot(page); assert.equal(s.srsCards.filter(c => c.strongs === 'G4102').length, 1);
        if (before.srsCards.some(c => c.strongs === 'G4102')) assert.deepEqual(s.srsCards.find(c => c.strongs === 'G4102'), before.srsCards.find(c => c.strongs === 'G4102'));
        for (const key of ['userStats','academyProgress','competencyMastery','xpLedger','academyDrafts']) assert.deepEqual(s[key], before[key]);
        await fit(`vocabulário ${name}`); await context.setOffline(false);
        const exercise = letter === '1pedro' ? 'Praticar 1 Pedro 3:15 · GR201 1.4' : 'Praticar 2 Pedro 3:13 · GR201 1.1';
        await page.getByRole('link', { name: exercise }).tap(); await page.locator(letter === '1pedro' ? '#w-1pe-honor-christ' : '#w-2pe-new-heavens').waitFor();
        await page.getByRole('link', { name: `Voltar ao estudo de vocabulário de ${name}` }).tap();
        await page.getByRole('heading', { name: `Vocabulário de ${name}` }).waitFor();
        for (let i = 0; i < selectionsByChapter.length; i++) {
          await page.getByRole('link', { name: `Rever cartões do capítulo ${i + 1}` }).tap(); await page.getByText(new RegExp(`Seleção de ${name} · capítulo ${i + 1}`)).waitFor();
          const start = page.getByRole('button', { name: /Iniciar sessão/ });
          if (!(await start.isDisabled())) {
            await start.tap(); const key = (await page.locator('text=/Grego → Português · G[0-9]+/').first().textContent()).match(/G\d+/)?.[0]; assert.ok(selectionsByChapter[i].includes(key), `${letter}/${i + 1} unexpected ${key}`);
            await page.getByRole('button', { name: 'Terminar sessão' }).tap();
          }
          await page.getByRole('link', { name: 'Voltar à carta' }).tap(); await page.getByRole('heading', { name: `Vocabulário de ${name}` }).waitFor();
        }
      }
      await page.goto(`${base}/#/vocabulario/sm2?carta=2pedro&capitulo=1`); await page.getByRole('button', { name: /Iniciar sessão/ }).tap(); await page.getByRole('button', { name: 'Terminar sessão' }).waitFor();
      await page.evaluate(() => { location.hash = '#/vocabulario/sm2?carta=2pedro&capitulo=4'; }); await page.getByRole('alert').getByText(/Filtro não reconhecido/).waitFor(); assert.equal(await page.getByRole('button', { name: /Iniciar sessão/ }).isDisabled(), true);
      for (const query of ['carta=1pedro&capitulo=6','carta=2pedro&capitulo=0','carta=2pedro&capitulo=','carta=invalida']) { await page.goto(`${base}/#/vocabulario/sm2?${query}`); await page.getByRole('alert').getByText(/Filtro não reconhecido/).waitFor(); assert.equal(await page.getByRole('button', { name: /Iniciar sessão/ }).isDisabled(), true); }
      const after = await snapshot(page); for (const key of ['userStats','academyProgress','competencyMastery','xpLedger','academyDrafts']) assert.deepEqual(after[key], before[key]);
      await page.goto(`${base}/#/academia/cartas/1pedro/inicio`); await page.waitForFunction(() => document.querySelector('#first-peter-opening-draft')?.value === 'Esperança preservada.');
      await page.goto(`${base}/#/academia/cartas/2pedro/inicio`); await page.waitForFunction(() => document.querySelector('#two-peter-opening-draft')?.value === 'Fé preservada.');
      assert.deepEqual(errors, []); console.log(`Vocabulário 1 e 2 Pedro: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
