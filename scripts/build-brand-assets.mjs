import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const SRC_LOGO = 'docs/brand/ek-logo-original.jpg';
const HERO_JPG = 'docs/brand/koine-manuscript-hero-original.jpg';
const HERO_WEBP = 'src/assets/images/koine-manuscript-hero.webp';

const NAVY = { r: 6, g: 20, b: 46, alpha: 1 }; // #06142E

async function detectArtworkBounds() {
  const { data, info } = await sharp(SRC_LOGO).raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;

  // 1) Caixa do quadrado navy (remove margem branca externa)
  let sqMinX = W;
  let sqMinY = H;
  let sqMaxX = 0;
  let sqMaxY = 0;
  const isWhite = (x, y) => {
    const i = (y * W + x) * C;
    return data[i] > 235 && data[i + 1] > 235 && data[i + 2] > 235;
  };
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      if (!isWhite(x, y)) {
        if (x < sqMinX) sqMinX = x;
        if (x > sqMaxX) sqMaxX = x;
        if (y < sqMinY) sqMinY = y;
        if (y > sqMaxY) sqMaxY = y;
      }
    }
  }
  const pad = Math.max(2, Math.round((sqMaxX - sqMinX) * 0.004));
  const square = {
    left: sqMinX + pad,
    top: sqMinY + pad,
    width: sqMaxX - sqMinX + 1 - pad * 2,
    height: sqMaxY - sqMinY + 1 - pad * 2,
  };

  // 2) Caixa da arte interna (ouro/pergaminho/chama vs fundo navy escuro)
  let artMinX = W;
  let artMinY = H;
  let artMaxX = 0;
  let artMaxY = 0;
  const inset = Math.round(square.width * 0.08);
  for (let y = square.top + inset; y < square.top + square.height - inset; y += 2) {
    for (let x = square.left + inset; x < square.left + square.width - inset; x += 2) {
      const i = (y * W + x) * C;
      const r = data[i];
      const b = data[i + 2];
      // Navy tem B > R; ouro/pergaminho/chama têm R claramente maior que B
      const isArtwork = r > 85 && r > b * 1.15;
      if (isArtwork) {
        if (x < artMinX) artMinX = x;
        if (x > artMaxX) artMaxX = x;
        if (y < artMinY) artMinY = y;
        if (y > artMaxY) artMaxY = y;
      }
    }
  }
  const artPad = 14;
  const artwork = {
    left: Math.max(square.left, artMinX - artPad),
    top: Math.max(square.top, artMinY - artPad),
    width: Math.min(square.width, artMaxX - artMinX + 1 + artPad * 2),
    height: Math.min(square.height, artMaxY - artMinY + 1 + artPad * 2),
  };

  return { square, artwork };
}

function navyBackgroundSvg(size) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      <defs>
        <radialGradient id="g" cx="50%" cy="38%" r="75%">
          <stop offset="0%" stop-color="#102A54"/>
          <stop offset="55%" stop-color="#081A38"/>
          <stop offset="100%" stop-color="#06142E"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
    </svg>`,
  );
}

async function main() {
  await mkdir('assets', { recursive: true });
  await mkdir('public/brand', { recursive: true });

  const { square, artwork } = await detectArtworkBounds();
  console.log('Detected square:', square);
  console.log('Detected artwork:', artwork);

  const fullSquare = await sharp(SRC_LOGO).extract(square).resize(1024, 1024).png().toBuffer();

  // Foreground transparente: converte navy residual próximo da chama em alpha suave
  const artRaw = await sharp(SRC_LOGO)
    .extract(artwork)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { data: px, info: artInfo } = artRaw;
  const rgba = Buffer.alloc(artInfo.width * artInfo.height * 4);
  for (let i = 0, j = 0; i < px.length; i += 3, j += 4) {
    const r = px[i];
    const g = px[i + 1];
    const b = px[i + 2];
    // Brilho da chama/halo sobre navy: preserva glow amarelado, remove navy puro
    const warmth = r - b * 0.55;
    let alpha = 255;
    if (r < 60 && b > r + 12) {
      alpha = 0;
    } else if (warmth < 28 && r < 130) {
      alpha = Math.max(0, Math.min(255, Math.round((warmth / 28) * 200)));
    }
    rgba[j] = r;
    rgba[j + 1] = g;
    rgba[j + 2] = b;
    rgba[j + 3] = alpha;
  }
  const artworkPng = await sharp(rgba, {
    raw: { width: artInfo.width, height: artInfo.height, channels: 4 },
  })
    .png()
    .toBuffer();

  // 1) Adaptive icon foreground (66% safe zone -> usamos 62% para margem contra máscara circular)
  const fgSize = Math.round(1024 * 0.62);
  const fgArt = await sharp(artworkPng)
    .resize(fgSize, fgSize, { fit: 'inside', withoutEnlargement: false })
    .png()
    .toBuffer();
  const fgMeta = await sharp(fgArt).metadata();
  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      {
        input: fgArt,
        left: Math.round((1024 - (fgMeta.width ?? fgSize)) / 2),
        top: Math.round((1024 - (fgMeta.height ?? fgSize)) / 2),
      },
    ])
    .png()
    .toFile('assets/icon-foreground.png');

  // 2) Adaptive icon background + legacy full icon (@capacitor/assets explicit mode)
  await sharp(navyBackgroundSvg(1024)).png().toFile('assets/icon-background.png');
  await sharp('assets/icon-background.png')
    .composite([
      {
        input: fgArt,
        left: Math.round((1024 - (fgMeta.width ?? fgSize)) / 2),
        top: Math.round((1024 - (fgMeta.height ?? fgSize)) / 2),
      },
    ])
    .png()
    .toFile('assets/icon-only.png');

  // Rounded navy square completo (web / splash / logo de referência)
  await sharp(fullSquare).png().toFile('assets/logo.png');

  // 3) Splash 2732x2732 (Capacitor) — logo centralizado sobre navy
  const splashLogo = await sharp(fullSquare).resize(760, 760).png().toBuffer();
  await sharp(navyBackgroundSvg(2732))
    .composite([{ input: splashLogo, left: (2732 - 760) / 2, top: (2732 - 760) / 2 - 80 }])
    .png()
    .toFile('assets/splash.png');
  await sharp('assets/splash.png').png().toFile('assets/splash-dark.png');

  // 4) Assets Web/PWA
  await sharp(fullSquare).resize(256, 256).webp({ quality: 90 }).toFile('public/brand/epignosis-mark.webp');
  await sharp(fullSquare).resize(96, 96).webp({ quality: 90 }).toFile('public/brand/epignosis-mark-96.webp');
  await sharp('assets/icon-only.png')
    .resize(512, 512)
    .png()
    .toFile('public/pwa-maskable-512x512.png');
  await sharp(fullSquare).resize(512, 512).png().toFile('public/pwa-512x512.png');
  await sharp(fullSquare).resize(192, 192).png().toFile('public/pwa-192x192.png');
  const appleBase = await sharp('assets/icon-background.png')
    .composite([{ input: await sharp(fullSquare).resize(900, 900).png().toBuffer(), left: 62, top: 62 }])
    .png()
    .toBuffer();
  await sharp(appleBase)
    .resize(180, 180)
    .flatten({ background: NAVY })
    .png()
    .toFile('public/apple-touch-icon.png');
  await sharp(fullSquare).resize(32, 32).png().toFile('public/favicon-32x32.png');
  await sharp(fullSquare).resize(48, 48).png().toFile('public/favicon.ico');

  // 5) Ícone monocromático branco para status bar Android (silhueta da arte)
  const monoRaw = Buffer.alloc(artInfo.width * artInfo.height * 4);
  for (let i = 0, j = 0; i < px.length; i += 3, j += 4) {
    const a = rgba[j + 3];
    monoRaw[j] = 255;
    monoRaw[j + 1] = 255;
    monoRaw[j + 2] = 255;
    monoRaw[j + 3] = a > 110 ? 255 : 0;
  }
  const monoPng = await sharp(monoRaw, {
    raw: { width: artInfo.width, height: artInfo.height, channels: 4 },
  })
    .resize(82, 82, { fit: 'inside' })
    .png()
    .toBuffer();
  const monoMeta = await sharp(monoPng).metadata();
  await sharp({
    create: { width: 96, height: 96, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      {
        input: monoPng,
        left: Math.round((96 - (monoMeta.width ?? 82)) / 2),
        top: Math.round((96 - (monoMeta.height ?? 82)) / 2),
      },
    ])
    .png()
    .toFile('public/brand/ic_stat_epignosis.png');

  // 6) Hero otimizado (856 KB JPG -> WebP responsivo)
  try {
    const out = await sharp(HERO_JPG)
      .resize(1600, null, { withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(HERO_WEBP);
    console.log('Hero WebP:', out.size, 'bytes');
  } catch {
    console.log('Hero JPG não encontrado (já convertido).');
  }

  console.log('Brand assets gerados com sucesso.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
