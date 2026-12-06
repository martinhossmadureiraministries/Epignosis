import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { FilePicker } from '@capawesome/capacitor-file-picker';
import { isNativeApp } from './platform';

export type SaveFileOutcome = 'saved' | 'shared' | 'cancelled';

function triggerWebDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2_000);
}

/**
 * Guarda um ficheiro JSON:
 * - Web: download direto via Blob.
 * - Android: grava em Documents/EpignosisKoine/ e partilha/abre via diálogo nativo
 *   (sem exigir MANAGE_EXTERNAL_STORAGE; compatível com Scoped Storage Android 11+).
 */
export async function saveJsonFile(filename: string, content: string): Promise<{ outcome: SaveFileOutcome; location?: string }> {
  if (!isNativeApp()) {
    triggerWebDownload(filename, content);
    return { outcome: 'saved', location: 'Transferências do navegador' };
  }

  try {
    const relativePath = `EpignosisKoine/${filename}`;
    const res = await Filesystem.writeFile({
      path: relativePath,
      data: content,
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
      recursive: true,
    });
    try {
      const can = await Share.canShare();
      if (can.value) {
        await Share.share({
          title: 'Backup Epignósis Koiné',
          text: `Backup guardado em Documentos/${relativePath}`,
          url: res.uri,
          dialogTitle: 'Guardar ou enviar backup',
        });
      }
    } catch {
      // Ficheiro já está guardado em Documentos mesmo se o utilizador não partilhar
    }
    return { outcome: 'saved', location: `Documentos/${relativePath}` };
  } catch {
    // Fallback: Cache + partilha
    const res = await Filesystem.writeFile({
      path: filename,
      data: content,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    await Share.share({ title: 'Backup Epignósis Koiné', url: res.uri, dialogTitle: 'Guardar backup' });
    return { outcome: 'shared' };
  }
}

export function pickJsonFileFromWeb(): Promise<{ name: string; text: string } | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      void file.text().then((text) => resolve({ name: file.name, text }));
    };
    // Alguns browsers disparam cancel
    input.addEventListener('cancel', () => resolve(null), { once: true });
    input.click();
  });
}

/** Abre ficheiro de backup via SAF (Storage Access Framework) no Android ou input na Web. */
export async function pickJsonFile(): Promise<{ name: string; text: string } | null> {
  if (!isNativeApp()) return pickJsonFileFromWeb();
  try {
    const { files } = await FilePicker.pickFiles({
      types: ['application/json', 'text/plain', 'application/octet-stream'],
      limit: 1,
      readData: true,
    });
    const file = files[0];
    if (!file) return null;
    if (file.size > 25 * 1024 * 1024) {
      throw new Error('O ficheiro excede o limite de 25 MB.');
    }
    let text = '';
    if (file.blob) {
      text = await file.blob.text();
    } else if (file.data) {
      const bin = atob(file.data);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      text = new TextDecoder('utf-8').decode(bytes);
    } else if (file.path) {
      const res = await Filesystem.readFile({ path: file.path, encoding: Encoding.UTF8 });
      text = typeof res.data === 'string' ? res.data : await res.data.text();
    }
    if (!text.trim()) throw new Error('Não foi possível ler o conteúdo do ficheiro.');
    return { name: file.name, text };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/cancel/i.test(msg)) return null;
    throw e instanceof Error ? e : new Error(msg);
  }
}
