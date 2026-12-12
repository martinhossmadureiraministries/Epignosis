// Depois de npm run build e npm run preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-carta-1joao-3.mjs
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
  { ref: '1 Jo 3:1–3', title: '1 João 3:1–3 · Filhos e esperança', word: 'ἐσόμεθα', tag: 'V-FMI-1P', answer: 'Futuro médio do indicativo, 1.ª plural', next: 'Continuar para 1 João 3:4–10' },
  { ref: '1 Jo 3:4–10', title: '1 João 3:4–10 · Pecado e justiça', word: 'γεγεννημένος', tag: 'V-XPP-NSM', answer: 'Particípio perfeito passivo, nominativo masculino singular', next: 'Continuar para 1 João 3:11–18' },
  { ref: '1 Jo 3:11–18', title: '1 João 3:11–18 · Amar em ação e verdade', word: 'θεῖναι', tag: 'V-AAN', answer: 'Presente ativo do indicativo, 1.ª plural', next: 'Continuar para 1 João 3:19–24' },
  { ref: '1 Jo 3:19–24', title: '1 João 3:19–24 · Coração, confiança e mandamento', word: 'πιστεύσωμεν', tag: 'V-AAS-1P', answer: 'Aoristo ativo do subjuntivo, 1.ª plural' },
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
      await page.getByRole('link', { name: /Pausa · Desafio de revisão de 1 Jo 2:12–29/ }).tap();
      await page.getByRole('heading', { name: 'Desafio · 1 João 2:12–29' }).waitFor();
      const answers = ['αἱ ἁμαρτίαι, os pecados', 'Imperativo presente ativo, 2.ª plural', 'Mais-que-perfeito ativo, 3.ª plural', 'ἔχει', 'Futuro ativo do indicativo, 2.ª plural', 'Imperativo presente ativo, 2.ª plural'];
      for (let i = 0; i < answers.length; i++) {
        await page.getByLabel(answers[i], { exact: true }).check();
        await page.getByRole('button', { name: 'Verificar resposta' }).tap();
        await page.getByText('Correto!', { exact: false }).waitFor();
        await page.getByRole('button', { name: i === 5 ? 'Ver resultado' : 'Próxima questão' }).tap();
      }
      await page.getByText('6 de 6 respostas certas na primeira tentativa.').waitFor();
      await page.getByRole('link', { name: 'Continuar para 1 João 3:1–3' }).tap();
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
          await page.getByRole('heading', { name: '8 · Saberemos e tranquilizaremos' }).waitFor();
          await page.getByRole('link', { name: 'Voltar ao estudo de 1 João 3:1–3' }).tap();
          await page.getByRole('heading', { name: p.title }).waitFor();
        }
        if (p.next) await page.getByRole('link', { name: p.next }).tap();
      }
      assert.deepEqual(errors, []); console.log(`1 João 3: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
