import { useEffect, useRef, useState } from 'react';
import { Headphones } from 'lucide-react';
import { registerRecording, unregisterRecording } from '../../native/audioFocus';
import { ttsAdapter } from '../../native/tts';
import { Card, SecondaryButton } from '../ui/primitives';
import { EDDY_LANZ_SOURCE_URL, getEddyLanzChapterUrl } from '../../lib/eddyLanzCatalog';

/** Leitura por capítulo a partir do servidor externo de Eddy Lanz. */
export function OnlineHumanReading({ bookOrder, chapter, bookName }: { bookOrder: number; chapter: number; bookName: string }) {
  const chapterLabel = `${bookName} ${chapter}`;
  const audioUrl = getEddyLanzChapterUrl(bookOrder, chapter);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
        unregisterRecording(audio);
      }
    };
  }, [enabled]);

  return (
    <Card className="p-4 sm:p-5 space-y-3" data-testid="online-human-reading">
      <div className="flex items-start gap-2">
        <Headphones className="mt-0.5 h-5 w-5 shrink-0 text-burgundy dark:text-gold" />
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-fg">{chapterLabel} · gravação humana online</h2>
          <p className="text-xs leading-relaxed text-muted">
            Leitura por Eddy Lanz, disponibilizada pelo autor.
          </p>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-muted">
        Segundo a fonte, a leitura segue o SBLGNT, tal como o texto da app; a correspondência exata ainda não foi verificada.
        As gravações são disponibilizadas por capítulo, sem sincronização por versículo ou palavra. A convenção de pronúncia não foi confirmada.
      </p>
      {bookOrder === 44 && chapter === 21 && (
        <p className="text-xs leading-relaxed text-muted">
          A fonte identifica este ficheiro como «21a»; não foi possível confirmar se cobre o capítulo completo.
        </p>
      )}
      <p className="text-xs leading-relaxed text-muted">
        Ao ativar o leitor, o seu dispositivo liga-se diretamente ao servidor de Eddy Lanz; é necessária internet e o servidor poderá receber o seu endereço IP.
        A voz B1 da app continua disponível offline.
      </p>
      {!audioUrl ? (
        <p role="status" className="text-xs text-muted">Não há ligação catalogada para este capítulo. Consulte a fonte original ou use a voz offline.</p>
      ) : !enabled ? (
        <SecondaryButton className="min-h-10 text-xs" onClick={() => { setError(false); setEnabled(true); }}>
          <Headphones className="h-4 w-4" /> Ativar leitor online · {chapterLabel}
        </SecondaryButton>
      ) : (
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-fg">
            Ouvir {chapterLabel} · Eddy Lanz
            <audio
              ref={audioRef}
              className="mt-1 block h-10 w-full max-w-md"
              controls
              preload="none"
              src={audioUrl ?? undefined}
              aria-label={`Ouvir ${chapterLabel} online, leitura de Eddy Lanz`}
              onPlay={(event) => {
                setError(false);
                void ttsAdapter.stop();
                registerRecording(event.currentTarget);
              }}
              onPause={(event) => unregisterRecording(event.currentTarget)}
              onEnded={(event) => unregisterRecording(event.currentTarget)}
              onError={(event) => { unregisterRecording(event.currentTarget); setError(true); }}
            >
              O navegador não suporta reprodução de áudio.
            </audio>
          </label>
          {error && (
            <p role="alert" className="text-xs font-semibold text-danger dark:text-rose-300">
              Não foi possível carregar a gravação. Verifique a internet ou tente a página original; a voz offline continua disponível.
            </p>
          )}
          <SecondaryButton className="min-h-9 text-xs" onClick={() => { setEnabled(false); setError(false); }}>
            Fechar leitor online
          </SecondaryButton>
        </div>
      )}
      <a href={EDDY_LANZ_SOURCE_URL} target="_blank" rel="noreferrer" className="inline-block text-xs font-semibold text-burgundy underline dark:text-gold">
        Abrir fonte e créditos de Eddy Lanz ↗
      </a>
    </Card>
  );
}
