// npm run build && npm run preview; defina CHROMIUM_PATH.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const executablePath = process.env.CHROMIUM_PATH;
if (!executablePath) throw new Error('Defina CHROMIUM_PATH.');
const base = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
try {
  for (const width of [320, 360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true, acceptDownloads: true });
    const errors = []; page.on('pageerror', (error) => errors.push(String(error)));
    try {
      await page.goto(`${base}/#/jogos/palavra-do-dia?data=2026-12-06`, { waitUntil: 'domcontentloaded' });
      await page.getByText('2026-12-06', { exact: false }).first().waitFor();
      await page.getByRole('button', { name: 'Criar cartão de imagem' }).tap();
      const image = page.locator('img[alt^="Cartão de"]');
      await image.waitFor();
      const dims = await image.evaluate((img) => ({ width: img.naturalWidth, height: img.naturalHeight, src: img.src.slice(0, 22) }));
      assert.deepEqual(dims, { width: 1080, height: 1080, src: 'data:image/png;base64,' });
      assert.ok((await image.getAttribute('alt')).includes('2026-12-06'));
      const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Descarregar PNG' }).tap()]);
      assert.equal(download.suggestedFilename(), 'epignosis-palavra-2026-12-06.png');
      await page.getByRole('button', { name: 'Partilhar imagem' }).tap();
      await page.getByRole('status').getByText(/Descarregue o PNG/).waitFor();
      let scroll = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(scroll <= width + 1, `${width}px: overflow ${scroll}`);
      await page.getByRole('button', { name: 'Anterior' }).tap();
      await page.getByRole('button', { name: 'Criar cartão de imagem' }).waitFor();
      await page.goto(`${base}/#/jogos/palavra-do-dia?data=2026-12-07`, { waitUntil: 'domcontentloaded' });
      await page.getByText('2026-12-07', { exact: false }).first().waitFor();
      await page.getByRole('link', { name: /Configurar notificação da palavra do dia/ }).tap();
      const toggle = page.getByRole('switch', { name: /Receber a palavra grega do dia/ });
      await toggle.waitFor();
      await toggle.tap();
      await page.getByRole('status').getByText(/disponíveis na app Android instalada/).waitFor();
      assert.equal(await toggle.isChecked(), false);
      scroll = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(scroll <= width + 1, `${width}px settings: overflow ${scroll}`);
      assert.deepEqual(errors, []);
      console.log(`Palavra do dia e cartão ${width}px: OK`);
    } finally { await page.close(); }
  }
  // Exercita Web Share com um ficheiro real e mudança de data sem recarregar a app.
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  try {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'canShare', { configurable: true, value: ({ files }) => files?.[0]?.type === 'image/png' });
      Object.defineProperty(navigator, 'share', { configurable: true, value: async ({ files }) => { window.__sharedWordCard = { name: files[0].name, type: files[0].type, size: files[0].size }; } });
    });
    await page.goto(`${base}/#/jogos/palavra-do-dia?data=2026-12-06`);
    await page.getByRole('button', { name: 'Criar cartão de imagem' }).click();
    await page.locator('img[alt^="Cartão de"]').waitFor();
    await page.getByRole('button', { name: 'Partilhar imagem' }).click();
    await page.getByRole('status').getByText(/menu de partilha/).waitFor();
    const shared = await page.evaluate(() => window.__sharedWordCard);
    assert.equal(shared.name, 'epignosis-palavra-2026-12-06.png');
    assert.equal(shared.type, 'image/png');
    assert.ok(shared.size > 10000);
    await page.evaluate(() => { window.location.hash = '#/jogos/palavra-do-dia?data=2026-12-07'; });
    await page.getByText('2026-12-07', { exact: false }).first().waitFor();
    assert.equal(await page.getByRole('button', { name: 'Criar cartão de imagem' }).count(), 1);
    console.log('Web Share e mudança de data: OK');
  } finally { await page.close(); }
} finally { await browser.close(); }
