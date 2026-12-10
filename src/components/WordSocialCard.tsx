import { useState } from 'react';
import { Download, Image as ImageIcon, Share2 } from 'lucide-react';
import { Link } from 'react-router';
import type { LexiconEntry } from '../data/lexiconData';
import { createWordCard } from '../lib/wordCard';
import { isNativeApp } from '../native/platform';
import { downloadWordCard, shareWordCard } from '../native/shareWordCard';
import { Card, PrimaryButton, SecondaryButton } from './ui/primitives';

function previewBlob(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Não foi possível mostrar o cartão.'));
    reader.readAsDataURL(blob);
  });
}
export function WordSocialCard({ entry, date }: { entry: LexiconEntry; date: string }) {
  const [image, setImage] = useState<{ blob: Blob; preview: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const filename = `epignosis-palavra-${date}.png`;
  const create = async () => {
    setBusy(true); setMessage('');
    try { const blob = await createWordCard(entry, date); setImage({ blob, preview: await previewBlob(blob) }); }
    catch (e) { setMessage(e instanceof Error ? e.message : 'Não foi possível criar o cartão.'); }
    finally { setBusy(false); }
  };
  const share = async () => {
    if (!image) return;
    setBusy(true); setMessage('');
    try {
      const result = await shareWordCard(image.blob, filename);
      setMessage(result === 'opened' ? 'Cartão entregue ao menu de partilha; escolha o destino para publicar.' : result === 'cancelled' ? 'Partilha cancelada.' : 'A partilha de imagens não está disponível neste navegador. Descarregue o PNG e publique-o manualmente.');
    } catch { setMessage('Não foi possível partilhar a imagem. Tente novamente ou use outro destino.'); }
    finally { setBusy(false); }
  };
  return <Card className="p-4 sm:p-5 space-y-3">
    <div><h3 className="font-display text-xl font-bold flex items-center gap-2"><ImageIcon className="h-5 w-5 text-burgundy dark:text-gold" /> Cartão para redes sociais</h3><p className="text-sm text-muted mt-1">Crie uma imagem PNG quadrada com a palavra, a glosa e a data. Nada é publicado automaticamente.</p></div>
    {!image ? <PrimaryButton onClick={() => void create()} disabled={busy}>{busy ? 'A criar…' : 'Criar cartão de imagem'}</PrimaryButton> : <>
      <img src={image.preview} alt={`Cartão de ${entry.lemma}, ${entry.glossPt}, ${date}`} className="block w-full max-w-sm mx-auto rounded-xl border border-line" />
      <div className="flex flex-wrap gap-2"><PrimaryButton onClick={() => void share()} disabled={busy}><Share2 className="h-4 w-4" /> Partilhar imagem</PrimaryButton>{!isNativeApp() && <SecondaryButton onClick={() => { downloadWordCard(image.blob, filename); setMessage('Transferência do PNG iniciada.'); }}><Download className="h-4 w-4" /> Descarregar PNG</SecondaryButton>}</div>
    </>}
    {message && <p role="status" className="text-sm text-muted">{message}</p>}
    <Link to="/definicoes" className="text-sm font-semibold text-burgundy dark:text-gold underline inline-flex min-h-10 items-center">Configurar notificação da palavra do dia →</Link>
  </Card>;
}
