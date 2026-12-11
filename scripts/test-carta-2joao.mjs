// Após npm run build: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-carta-2joao.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const readProgress = (page) => page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => { const request = indexedDB.open('KoineStudioOfflineDB'); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
  const data = {};
  for (const name of ['srsCards', 'userStats', 'academyProgress', 'competencyMastery', 'xpLedger']) data[name] = await new Promise((resolve, reject) => { const req = db.transaction(name).objectStore(name).getAll(); req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });
  db.close(); return data;
});
try {
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = []; page.on('pageerror', (err) => errors.push(String(err)));
    const checkWidth = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `overflow ${width}px`);
    try {
      await page.goto(`${base}/#/academia`);
      await page.getByRole('link', { name: /Ler e traduzir cartas · 2 João/ }).tap();
      await page.getByRole('heading', { name: 'Ler e traduzir 2 João' }).waitFor();
      await page.getByText('2 Jo 1:1 · Disponível em revisão').waitFor();
      assert.ok(await page.getByText(/Planeado/).count() >= 5);
      const before = await readProgress(page);
      await context.setOffline(true);
      await page.getByRole('button', { name: 'Mostrar transliteração' }).tap();
      await page.getByText('Apoio aproximado:', { exact: false }).waitFor();
      await page.getByRole('button', { name: 'ἐγνωκότες', exact: true }).tap();
      await page.getByText(/particípio perfeito ativo/).waitFor();
      await page.getByRole('button', { name: 'Verificar resposta' }).tap();
      await page.getByText('Escolha uma resposta.').waitFor();
      await page.getByLabel('Aoristo passivo, 3.ª plural').check();
      await page.getByRole('button', { name: 'Verificar resposta' }).tap();
      await page.getByText('Reveja a forma:', { exact: false }).waitFor();
      await page.getByLabel('Presente ativo, 1.ª singular').check();
      await page.getByRole('button', { name: 'Verificar resposta' }).tap();
      await page.getByText('Correto!', { exact: false }).waitFor();
      await page.getByLabel('Traduza o versículo', { exact: false }).fill(`Rascunho ${width}`);
      await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
      await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
      await page.getByRole('button', { name: 'Comparar propostas' }).tap();
      await page.getByText('Duas propostas em revisão, não uma resposta única:').waitFor();
      assert.deepEqual(await readProgress(page), before);
      await checkWidth();
      await context.setOffline(false);
      await page.reload();
      await page.getByRole('heading', { name: 'Ler e traduzir 2 João' }).waitFor();
      await page.waitForFunction((expected) => document.querySelector('#letter-draft')?.value === expected, `Rascunho ${width}`);
      const lesson = page.getByRole('listitem').filter({ hasText: 'GR201 · 1.1' });
      await lesson.getByRole('link', { name: 'Abrir lição e voltar à carta' }).tap();
      await page.getByRole('heading', { name: '5 · ἀγαπῶ na saudação de 2 João' }).waitFor();
      await page.getByRole('link', { name: /Voz alta/ }).first().tap();
      await page.getByRole('link', { name: 'Voltar ao estudo de 2 João 1:1' }).tap();
      await page.getByRole('heading', { name: 'Ler e traduzir 2 João' }).waitFor();
      await page.getByRole('link', { name: 'Praticar ἀγαπάω na oficina' }).tap();
      await page.getByRole('heading', { name: 'Conjugador piloto · 11 verbos' }).waitFor();
      assert.equal(await page.locator('#pilot-verb').inputValue(), 'G25');
      assert.equal(await page.locator('#pilot-group').inputValue(), 'PAI');
      await page.getByRole('link', { name: 'Voltar ao estudo de 2 João 1:1' }).tap();
      await page.getByRole('heading', { name: 'Ler e traduzir 2 João' }).waitFor();
      assert.deepEqual(await readProgress(page), before);
      await checkWidth();
      assert.deepEqual(errors, []);
      console.log(`Carta 2 João ${width}px: OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
