// Após npm run build e npm run preview: CHROMIUM_PATH=… E2E_BASE_URL=… node scripts/test-carta-judas.mjs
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
  { ref: 'Jd 1:1–4', title: 'Judas 1:1–4 · Saudação e apelo', word: 'πληθυνθείη', tag: 'V-APO-3S', answer: 'Aoristo passivo do optativo, 3.ª singular', next: 'Continuar para Judas 1:5–7' },
  { ref: 'Jd 1:5–7', title: 'Judas 1:5–7 · Lembrar e interpretar', word: 'τετήρηκεν', tag: 'V-XAI-3S', answer: 'Perfeito ativo do indicativo, 3.ª singular', next: 'Continuar para Judas 1:8–10' },
  { ref: 'Jd 1:8–10', title: 'Judas 1:8–10 · Contraste e linguagem', word: 'Ἐπιτιμήσαι', tag: 'V-AAO-3S', answer: 'Aoristo ativo do optativo, 3.ª singular', next: 'Continuar para Judas 1:11–13' },
  { ref: 'Jd 1:11–13', title: 'Judas 1:11–13 · Exemplos e imagens', word: 'τετήρηται', tag: 'V-XPI-3S', answer: 'Perfeito passivo do indicativo, 3.ª singular', next: 'Continuar para Judas 1:14–16' },
  { ref: 'Jd 1:14–16', title: 'Judas 1:14–16 · Profecia e discurso', word: 'ποιῆσαι', tag: 'V-AAN', answer: 'Infinitivo aoristo ativo', next: 'Continuar para Judas 1:17–19' },
  { ref: 'Jd 1:17–19', title: 'Judas 1:17–19 · Recordar as palavras', word: 'μνήσθητε', tag: 'V-APD-2P', answer: 'Aoristo passivo do imperativo, 2.ª plural', next: 'Continuar para Judas 1:20–23' },
  { ref: 'Jd 1:20–23', title: 'Judas 1:20–23 · Guardar e ter misericórdia', word: 'τηρήσατε', tag: 'V-AAD-2P', answer: 'Aoristo ativo do imperativo, 2.ª plural', next: 'Continuar para Judas 1:24–25' },
  { ref: 'Jd 1:24–25', title: 'Judas 1:24–25 · Louvor final', word: 'δυναμένῳ', tag: 'V-PMP-DSM', answer: 'Particípio presente médio, dativo masculino singular' },
];
try {
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
    const checkWidth = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `overflow ${width}px`);
    try {
      await page.goto(`${base}/#/academia`);
      await page.getByRole('link', { name: /Ler e traduzir cartas · Judas/ }).tap();
      await page.getByRole('heading', { name: 'Ler e traduzir Judas' }).waitFor();
      await page.getByRole('link', { name: /Jd 1:24–25 · Louvor final/ }).waitFor();
      const before = await progress(page);
      await page.getByRole('link', { name: 'Fazer desafio de Filemom' }).tap();
      await page.getByRole('heading', { name: 'Desafio · Filemom' }).waitFor();
      await context.setOffline(true);
      await page.getByRole('button', { name: 'Verificar resposta' }).tap();
      await page.getByText('Escolha uma resposta antes de verificar.').waitFor();
      const answers = ['Nominativo plural', 'Aoristo médio do subjuntivo, 3.ª singular', 'Imperfeito médio do indicativo, 1.ª singular', 'O agente não está expresso', 'Aoristo médio do imperativo, 2.ª singular', 'Optativo'];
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
      await page.getByRole('heading', { name: '19 · Desejo na saudação de Judas' }).waitFor();
      await page.getByRole('link', { name: 'Voltar ao estudo de revisão de Filemom' }).tap();
      await page.getByRole('link', { name: 'Continuar para Judas' }).tap();
      await page.getByRole('link', { name: /Jd 1:1–4 · Saudação e apelo/ }).tap();
      for (let i = 0; i < passages.length; i++) {
        const p = passages[i]; await page.getByRole('heading', { name: p.title }).waitFor();
        await context.setOffline(true);
        await page.getByRole('button', { name: p.word, exact: true }).tap();
        await page.getByRole('status').filter({ hasText: p.tag }).waitFor();
        await page.getByLabel(p.answer, { exact: true }).first().check();
        await page.getByRole('button', { name: 'Verificar resposta' }).tap();
        await page.getByText('Correto!', { exact: false }).waitFor();
        await page.getByRole('button', { name: 'Comparar propostas' }).tap();
        await page.getByText('Duas propostas em revisão, não uma resposta única:').waitFor();
        if (i) await page.getByText(`Judas ${width} ${i - 1}`, { exact: true }).waitFor();
        if (i === 1) await page.getByText(/Esta edição SBLGNT lê Ἰησοῦς/).waitFor();
        if (i === 2) assert.match(await page.getByRole('link', { name: 'Ler 2 Pedro 2:10–11' }).getAttribute('href'), /2PE.2.11/);
        if (i === 3) assert.match(await page.getByRole('link', { name: 'Ler 2 Pedro 2:17' }).getAttribute('href'), /2PE.2.17/);
        if (i === 5) assert.match(await page.getByRole('link', { name: 'Ler 2 Pedro 3:3' }).getAttribute('href'), /2PE.3.3/);
        if (i === 6) await page.getByText(/Há variantes textuais importantes nestes versículos/).waitFor();
        if (i === 7) await page.getByRole('heading', { name: '7 · Rever Judas inteira' }).waitFor();
        await page.getByLabel(`A sua tradução de ${p.ref}`).fill(`Judas ${width} ${i}`);
        await page.getByRole('button', { name: 'Guardar rascunho' }).tap();
        await page.getByText('Rascunho guardado neste dispositivo.').waitFor();
        await page.getByRole('button', { name: 'Grego maior' }).tap();
        assert.equal(await page.getByRole('button', { name: 'Grego maior' }).getAttribute('aria-pressed'), 'true');
        assert.ok(await page.locator('p[lang=grc].text-3xl').count() > 0);
        await page.getByText('Perguntas de exploração · 3 atividades').tap();
        await page.getByRole('button', { name: 'Verificar questão 1' }).tap();
        await page.getByText('Escolha uma resposta.', { exact: true }).waitFor();
        if (!i) {
          await page.getByLabel('São imperativos no singular', { exact: true }).check();
          await page.getByRole('button', { name: 'Verificar questão 1' }).tap();
          await page.getByText('Ainda não.', { exact: false }).waitFor();
          await page.getByLabel('São particípios perfeitos passivos no dativo plural', { exact: true }).check();
          await page.getByRole('button', { name: 'Verificar questão 1' }).tap();
          await page.getByText('Correto! Ambos são particípios', { exact: false }).waitFor();
        }
        if (i === 6) {
          await page.getByLabel('θεοῦ', { exact: true }).check();
          await page.getByRole('button', { name: 'Verificar questão 1' }).tap();
          await page.getByText('Ainda não.', { exact: false }).waitFor();
          await page.getByLabel('τηρήσατε', { exact: true }).check();
          await page.getByRole('button', { name: 'Verificar questão 1' }).tap();
          await page.locator('details').getByText('Correto! τηρήσατε', { exact: false }).waitFor();
        }
        assert.deepEqual(await progress(page), before); await checkWidth();
        await context.setOffline(false); await page.reload();
        await page.getByRole('heading', { name: p.title }).waitFor();
        await page.waitForFunction(expected => [...document.querySelectorAll('textarea')].some(e => e.value === expected), `Judas ${width} ${i}`);
        if ([2, 3, 5].includes(i)) {
          await page.getByRole('link', { name: i === 2 ? 'Ler 2 Pedro 2:10–11' : i === 3 ? 'Ler 2 Pedro 2:17' : 'Ler 2 Pedro 3:3' }).tap();
          await page.getByRole('heading', { name: i === 5 ? /2 Pedro 3/ : /2 Pedro 2/ }).waitFor();
          await page.goBack(); await page.getByRole('heading', { name: p.title }).waitFor();
          await page.waitForFunction(expected => [...document.querySelectorAll('textarea')].some(e => e.value === expected), `Judas ${width} ${i}`);
        }
        if (!i) {
          await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).first().tap();
          await page.getByRole('heading', { name: '7 · Concordância em Judas' }).waitFor();
          await page.getByRole('link', { name: 'Voltar ao estudo de Judas 1:1–4' }).tap();
          await page.getByRole('link', { name: 'Comparar o aoristo de ἔχω na oficina' }).tap();
          await page.getByRole('heading', { name: 'Conjugador piloto · 11 verbos' }).waitFor();
          assert.equal(await page.locator('#pilot-verb').inputValue(), 'G2192');
          assert.equal(await page.locator('#pilot-group').inputValue(), 'AAI');
          await page.getByRole('link', { name: 'Voltar ao estudo de Judas 1:1–4' }).tap();
        }
        if (i === 7) {
          await page.getByRole('link', { name: 'Abrir lição e voltar à carta' }).first().tap();
          await page.getByRole('heading', { name: '9 · Concordância e louvor final' }).waitFor();
          await page.getByRole('link', { name: 'Voltar ao estudo de Judas 1:24–25' }).tap();
          await page.getByRole('heading', { name: p.title }).waitFor();
        }
        if (p.next) await page.getByRole('link', { name: p.next }).tap();
      }
      await page.goto(`${base}/#/academia/cartas/judas/__proto__`);
      await page.getByRole('heading', { name: 'Ler e traduzir Judas' }).waitFor();
      assert.deepEqual(await progress(page), before); assert.deepEqual(errors, []); console.log(`Judas: ${width}px OK`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
