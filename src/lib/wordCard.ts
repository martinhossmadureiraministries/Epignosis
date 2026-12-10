import type { LexiconEntry } from '../data/lexiconData';

/** Quebra por palavras; palavras longas são divididas sem perder caracteres. */
export function wrapCardText(text: string, maxWidth: number, measure: (text: string) => number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.trim().split(/\s+/u).filter(Boolean)) {
    const proposed = line ? `${line} ${word}` : word;
    if (measure(proposed) <= maxWidth) { line = proposed; continue; }
    if (line) { lines.push(line); line = ''; }
    for (const char of Array.from(word)) {
      if (line && measure(line + char) > maxWidth) { lines.push(line); line = ''; }
      line += char;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Produz PNG quadrado sem imagens externas, apropriado para partilha offline. */
export async function createWordCard(entry: LexiconEntry, date: string): Promise<Blob> {
  if (document.fonts) {
    await Promise.all([
      document.fonts.load('700 96px "Gentium Plus"', entry.lemma),
      document.fonts.load('700 48px "Plus Jakarta Sans"', entry.glossPt),
      document.fonts.load('400 44px "Gentium Plus"', entry.transliteration),
    ]);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('O dispositivo não consegue criar a imagem.');
  const bg = ctx.createLinearGradient(0, 0, 1080, 1080);
  bg.addColorStop(0, '#071b36'); bg.addColorStop(0.62, '#271326'); bg.addColorStop(1, '#521622');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1080);
  ctx.strokeStyle = 'rgba(226,190,119,0.22)'; ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, 996, 996); ctx.strokeRect(54, 54, 972, 972);
  ctx.beginPath(); ctx.arc(890, 190, 240, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(890, 190, 210, 0, Math.PI * 2); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e9c884'; ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('EPIGNÓSIS KOINÉ  ·  PALAVRA DO DIA', 540, 143, 920);
  ctx.fillStyle = '#e9c884'; ctx.font = '400 29px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${date}   ·   ${entry.strongs}`, 540, 198, 900);
  // Ajustar dinamicamente sem cortar lemas compridos e acentos gregos.
  let size = 148; let lemmaLines: string[] = [];
  do {
    ctx.font = `700 ${size}px "Gentium Plus", serif`;
    lemmaLines = wrapCardText(entry.lemma, 900, (t) => ctx.measureText(t).width);
    if (lemmaLines.length <= 2 && lemmaLines.every((t) => ctx.measureText(t).width <= 900)) break;
    size -= 8;
  } while (size >= 52);
  ctx.fillStyle = '#fff5e2';
  const lemmaHeight = size * 1.16;
  lemmaLines.forEach((line, i) => ctx.fillText(line, 540, 390 + (i - (lemmaLines.length - 1) / 2) * lemmaHeight, 900));
  ctx.fillStyle = '#e9c884'; ctx.font = 'italic 46px "Gentium Plus", serif';
  ctx.fillText(entry.transliteration, 540, 550, 900);
  ctx.fillStyle = '#e9c884'; ctx.fillRect(450, 607, 180, 2);
  let glossSize = 54; let glossLines: string[] = [];
  do {
    ctx.font = `700 ${glossSize}px "Plus Jakarta Sans", sans-serif`;
    glossLines = wrapCardText(entry.glossPt, 860, (t) => ctx.measureText(t).width);
    if (glossLines.length <= 3) break;
    glossSize -= 4;
  } while (glossSize >= 26);
  ctx.fillStyle = '#fff5e2';
  glossLines.forEach((line, i) => ctx.fillText(line, 540, 688 + i * glossSize * 1.3, 860));
  ctx.fillStyle = '#e9c884'; ctx.font = '400 27px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Grego do Novo Testamento · aprenda em contexto', 540, 961, 900);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Não foi possível produzir o PNG.')), 'image/png'));
}
