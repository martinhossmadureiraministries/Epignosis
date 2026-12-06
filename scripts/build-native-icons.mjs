import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const SRC = 'public/brand/ic_stat_epignosis.png';
const SIZES = { mdpi: 24, hdpi: 36, xhdpi: 48, xxhdpi: 72, xxxhdpi: 96 };

for (const [dpi, px] of Object.entries(SIZES)) {
  const dir = `android/app/src/main/res/drawable-${dpi}`;
  await mkdir(dir, { recursive: true });
  await sharp(SRC).resize(px, px, { fit: 'contain' }).png().toFile(`${dir}/ic_stat_epignosis.png`);
}
await mkdir('android/app/src/main/res/drawable', { recursive: true });
await sharp(SRC).resize(48, 48, { fit: 'contain' }).png().toFile('android/app/src/main/res/drawable/ic_stat_epignosis.png');
console.log('[native-icons] ic_stat_epignosis gerado em mdpi..xxxhdpi.');
