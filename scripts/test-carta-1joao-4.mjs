// Depois de npm run build e npm run preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-carta-1joao-4.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const progress = page => page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => { const r = indexedDB.open('KoineStudioOfflineDB'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  const result = {};
  for (const name of ['srsCards', 'userStats', 'academyProgress', 'competencyMastery', 'xpLedger']) result[name] = await new Promise((resolve, reject) => { const r = db.transaction(name).objectStore(name).getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  db.close(); return result;
});
const passages = [
  { ref: '1 Jo 4:1–6', title: '1 João 4:1–6 · Discernir e confessar', word: 'ἐληλυθότα', tag: 'V-XAP-ASM', answer: 'Particípio perfeito ativo, acusativo masculino singular', next: 'Continuar para 1 João 4:7–12' },
  { ref: '1 Jo 4:7–12', title: '1 João 4:7–12 · Deus e o amor', word: 'τετελειωμένη', tag: 'V-XPP-NSF', answer: 'Aoristo ativo do indicativo, 3.ª singular', next: 'Continuar para 1 João 4:13–21' },
  { ref: '1 Jo 4:13–21', title: '1 João 4:13–21 · Permanecer no amor', word: 'φοβούμενος', tag: 'V-PMP-NSM', answer: 'Particípio presente médio, nominativo masculino singular' },
];
try {
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
    const checkWidth = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `overflow ${width}px`);
    try {
      await page.goto(`${base}/#/academia/cartas/1joao`);
      await page.getByRole('heading', { name: 'Mapa da carta' }).waitFor();
      await page.getByRole('link', { name: /1 Jo 5:13–21 · Confiança e conclusão/ }).waitFor();
      const before = await progress(page);
      await page.getByRole('link', { name: /Pausa · Desafio de revisão de 1 Jo 3/ }).tap();
      await page.getByRole('heading', { name: 'Desafio · 1 João 3' }).waitFor();
      const answers = ['Presente ativo do indicativo, 1.ª plural', 'Aoristo ativo do subjuntivo, 3.ª singular', 'Particípio perfeito passivo, nominativo masculino singular', 'Indicativo', 'θεῖναι', 'Aoristo ativo do subjuntivo, 1.ª plural'];
      for (let i = 0; i < answers.length; i++) {
        await page.getByLabel(answers[i], { exact: true }).check();
        await page.getByRole('button', { name: 'Verificar resposta' }).tap();
        await page.getByText('Correto!', { exact: false }).waitFor();
        await page.getByRole('button', { name: i === 5 ? 'Ver resultado' : 'Próxima questão' }).tap();
      }
      await page.getByText('6 de 6 respostas certas na primeira tentativa.').waitFor();
      await page.getByRole('link', { name: 'Continuar para 1 João 4:1–6' }).tap();
      for (let i = 0; i < passages.length; i++) {
        const p = passages[i];
        await page.getByRole('heading', { name: p.title }).waitFor();
        // A página e os recursos foram carregados antes de simular a perda da rede.
        await context.setOffline(true);
        await page.getByRole('button', { name: p.word, exact: true }).tap();
        await page.getByRole('status').filter({ hasText: p.tag }).waitFor();
        await page.getByLabel(p.answer, { exact: true }).check();
        await page.getByRole('button', { name: 'Verificar resposta' }).tap();
        await page.getByText('Correto!', { exact: false }).waitFor();
        await page.getByRole('button', { name: 'Comparar propostas' }).tap();
        await page.getByText('Duas propostas em revisão, não uma resposta única:').waitFor();
        if (i) await page.getByText(`Rascunho ${width} ${i - 1}`, { exact: true }).waitFor();
        await page.getByLabel(`A sua tradução de ${p.ref}`).fill(`Rascunho ${width} ${i}`);
        await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
        await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
        assert.deepEqual(await progress(page), before); await checkWidth();
        await context.setOffline(false);
        await page.reload();
        await page.getByRole('heading', { name: p.title }).waitFor();
        await page.waitForFunction(([label, value]) => [...document.querySelectorAll('textarea')].some(e => e.value === value && e.id === document.querySelector(`label[for="${e.id}"]`)?.htmlFor && document.querySelector(`label[for="${e.id}"]`)?.textContent === label), [`A sua tradução de ${p.ref}`, `Rascunho ${width} ${i}`]);
        if (i === 0) {
          await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).first().tap();
          await page.getByRole('heading', { name: '15 · Amar e examinar em 1 João 4' }).waitFor();
          await page.getByRole('link', { name: 'Voltar ao estudo de 1 João 4:1–6' }).tap();
          await page.getByRole('heading', { name: p.title }).waitFor();
        }
        if (p.next) await page.getByRole('link', { name: p.next }).tap();
      }
      assert.deepEqual(errors, []); console.log(`1 João 4: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
