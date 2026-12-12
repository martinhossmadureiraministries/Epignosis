// Após npm run build e npm run preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-carta-filemom.mjs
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
  { ref: 'Fm 1:1–7', title: 'Filemom 1:1–7 · Saudação e ação de graças', word: 'Φιλήμονι', tag: 'N-DSM', answer: 'Dativo masculino singular', next: 'Continuar para Filemom 1:8–16' },
  { ref: 'Fm 1:8–16', title: 'Filemom 1:8–16 · O apelo por Onésimo', word: 'ἐχωρίσθη', tag: 'V-API-3S', answer: 'Aoristo passivo do indicativo, 3.ª singular', next: 'Continuar para Filemom 1:17–25' },
  { ref: 'Fm 1:17–25', title: 'Filemom 1:17–25 · Acolhimento e despedida', word: 'ὀναίμην', tag: 'V-AMO-1S', answer: 'Aoristo médio do optativo, 1.ª singular' },
];
try {
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
    const checkWidth = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `overflow ${width}px`);
    try {
      await page.goto(`${base}/#/academia`);
      await page.getByRole('link', { name: /Ler e traduzir cartas · Filemom/ }).tap();
      await page.getByRole('heading', { name: 'Ler e traduzir Filemom' }).waitFor();
      const before = await progress(page);
      await page.getByRole('link', { name: 'Fazer desafio de 3 João' }).tap();
      await page.getByRole('heading', { name: 'Desafio · 3 João' }).waitFor();
      await context.setOffline(true);
      await page.getByRole('button', { name: 'Verificar resposta' }).tap();
      await page.getByText('Escolha uma resposta antes de verificar.').waitFor();
      const answers = ['Futuro passivo, 3.ª plural', 'Alegrei-me', 'Futuro ativo do indicativo, 2.ª singular', 'Subjuntivo médio', 'Presente médio do imperativo, 2.ª singular', 'Imperativo, «saúda»'];
      for (let i = 0; i < answers.length; i++) {
        await page.getByLabel(answers[i], { exact: true }).check();
        await page.getByRole('button', { name: 'Verificar resposta' }).tap();
        await page.getByText(i ? 'Correto!' : 'Ainda não.', { exact: false }).waitFor();
        await page.getByRole('button', { name: i === 5 ? 'Ver resultado' : 'Próxima questão' }).tap();
      }
      await page.getByText('5 de 6 respostas certas na primeira tentativa.').waitFor();
      await page.getByRole('button', { name: 'Jogar novamente' }).tap();
      await page.getByText('Questão 1 de 6', { exact: false }).waitFor();
      assert.deepEqual(await progress(page), before); await checkWidth();
      await context.setOffline(false);
      await page.getByRole('link', { name: 'Modos e condições · GR201 1.1' }).tap();
      await page.getByRole('heading', { name: '18 · Destinatários e modos em Filemom' }).waitFor();
      await page.getByRole('link', { name: 'Voltar ao estudo de revisão de 3 João' }).tap();
      await page.getByRole('heading', { name: 'Desafio · 3 João' }).waitFor();
      await page.getByRole('link', { name: 'Continuar para Filemom' }).tap();
      await page.getByRole('link', { name: /Fm 1:1–7 · Saudação e ação de graças/ }).tap();
      for (let i = 0; i < passages.length; i++) {
        const p = passages[i]; await page.getByRole('heading', { name: p.title }).waitFor();
        await context.setOffline(true);
        await page.getByRole('button', { name: p.word, exact: true }).tap();
        await page.getByRole('status').filter({ hasText: p.tag }).waitFor();
        await page.getByLabel(p.answer, { exact: true }).check();
        await page.getByRole('button', { name: 'Verificar resposta' }).tap();
        await page.getByText('Correto!', { exact: false }).waitFor();
        await page.getByRole('button', { name: 'Comparar propostas' }).tap();
        await page.getByText('Duas propostas em revisão, não uma resposta única:').waitFor();
        if (i) await page.getByText(`Rascunho ${width} ${i - 1}`, { exact: true }).waitFor();
        if (i === 1) await page.getByText(/assimetria de poder e os limites da evidência/).waitFor();
        if (i === 2) await page.getByRole('heading', { name: '7 · Rever Filemom inteira' }).waitFor();
        await page.getByLabel(`A sua tradução de ${p.ref}`).fill(`Rascunho ${width} ${i}`);
        await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
        await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
        assert.deepEqual(await progress(page), before); await checkWidth();
        await context.setOffline(false); await page.reload();
        await page.getByRole('heading', { name: p.title }).waitFor();
        await page.waitForFunction(expected => [...document.querySelectorAll('textarea')].some(e => e.value === expected), `Rascunho ${width} ${i}`);
        if (i === 0) {
          await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).first().tap();
          await page.getByRole('heading', { name: '18 · Destinatários e modos em Filemom' }).waitFor();
          await page.getByRole('link', { name: 'Voltar ao estudo de Filemom 1:1–7' }).tap();
          await page.getByRole('heading', { name: p.title }).waitFor();
          await page.getByRole('link', { name: 'Comparar o aoristo de γίνομαι na oficina' }).tap();
          await page.getByRole('heading', { name: 'Conjugador piloto · 11 verbos' }).waitFor();
          assert.equal(await page.locator('#pilot-verb').inputValue(), 'G1096');
          assert.equal(await page.locator('#pilot-group').inputValue(), 'AMI');
          await page.getByRole('link', { name: 'Voltar ao estudo de Filemom 1:1–7' }).tap();
          await page.getByRole('heading', { name: p.title }).waitFor();
        }
        if (p.next) await page.getByRole('link', { name: p.next }).tap();
      }
      assert.deepEqual(await progress(page), before); assert.deepEqual(errors, []); console.log(`Filemom: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
