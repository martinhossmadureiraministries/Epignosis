import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { isNativeApp } from './platform';

function blobBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.readAsDataURL(blob);
  });
}
export async function shareWordCard(blob: Blob, filename: string): Promise<'opened' | 'cancelled' | 'unavailable'> {
  try {
    if (isNativeApp()) {
      const saved = await Filesystem.writeFile({ path: filename, directory: Directory.Cache, data: await blobBase64(blob) });
      await Share.share({ files: [saved.uri], title: 'Palavra grega do dia', dialogTitle: 'Partilhar cartão' });
      return 'opened';
    }
    const file = new File([blob], filename, { type: 'image/png' });
    if (!navigator.share || !navigator.canShare?.({ files: [file] })) return 'unavailable';
    await navigator.share({ title: 'Palavra grega do dia', files: [file] });
    return 'opened';
  } catch (error) {
    if ((error instanceof Error && (error.name === 'AbortError' || /cancel/i.test(error.message)))) return 'cancelled';
    throw error;
  }
}
export function downloadWordCard(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
