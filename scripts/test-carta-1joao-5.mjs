// Depois de npm run build e npm run preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-carta-1joao-5.mjs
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
  { ref: '1 Jo 5:1–5', title: '1 João 5:1–5 · Fé, amor e vitória', word: 'νικήσασα', tag: 'V-AAP-NSF', answer: 'Presente ativo do subjuntivo, 1.ª plural', next: 'Continuar para 1 João 5:6–12' },
  { ref: '1 Jo 5:6–12', title: '1 João 5:6–12 · O testemunho e a vida', word: 'μεμαρτύρηκεν', tag: 'V-XAI-3S', answer: 'ἔχει', next: 'Continuar para 1 João 5:13–21' },
  { ref: '1 Jo 5:13–21', title: '1 João 5:13–21 · Confiança e conclusão', word: 'φυλάξατε', tag: 'V-AAD-2P', answer: 'Aoristo ativo do imperativo, 2.ª plural' },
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
      await page.getByRole('link', { name: /Pausa · Desafio de revisão de 1 Jo 4/ }).tap();
      await page.getByRole('heading', { name: 'Desafio · 1 João 4' }).waitFor();
      const answers = ['Presente ativo do imperativo, 2.ª plural', 'Particípio perfeito ativo, acusativo masculino singular', 'Subjuntivo', 'ἡμᾶς, «nos»', 'Perfeito médio do indicativo, 1.ª plural', 'Particípio presente médio, nominativo masculino singular'];
      for (let i = 0; i < answers.length; i++) {
        await page.getByLabel(answers[i], { exact: true }).check();
        await page.getByRole('button', { name: 'Verificar resposta' }).tap();
        await page.getByText('Correto!', { exact: false }).waitFor();
        await page.getByRole('button', { name: i === 5 ? 'Ver resultado' : 'Próxima questão' }).tap();
      }
      await page.getByText('6 de 6 respostas certas na primeira tentativa.').waitFor();
      await page.getByRole('link', { name: 'Continuar para 1 João 5:1–5' }).tap();
      for (let i = 0; i < passages.length; i++) {
        const p = passages[i];
        await page.getByRole('heading', { name: p.title }).waitFor();
        // A página e os recursos foram carregados antes de simular a perda da rede.
        await context.setOffline(true);
        if (i === 0) {
          const homographs = page.getByRole('button', { name: /ἀγαπῶμεν · [12]\.ª ocorrência/ });
          assert.equal(await homographs.count(), 2);
          await homographs.nth(0).tap(); await page.getByRole('status').filter({ hasText: 'V-PAI-1P' }).waitFor();
          await homographs.nth(1).tap(); await page.getByRole('status').filter({ hasText: 'V-PAS-1P' }).waitFor();
        }
        if (i === 1) await page.getByText(/Comma Johanneum/).waitFor();
        if (i === 2) await page.getByRole('heading', { name: '7 · Rever 1 João inteira' }).waitFor();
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
          await page.getByRole('heading', { name: '16 · Duas formas iguais em 1 João 5:2' }).waitFor();
          await page.getByRole('link', { name: 'Voltar ao estudo de 1 João 5:1–5' }).tap();
          await page.getByRole('heading', { name: p.title }).waitFor();
        }
        if (p.next) await page.getByRole('link', { name: p.next }).tap();
      }
      assert.deepEqual(errors, []); console.log(`1 João 5: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
