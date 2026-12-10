import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import round2 from '../../data/voiceComparisonRound2.json';
import { ttsAdapter } from '../../native/tts';
import { VOICE_COMPARISON_SAMPLES } from '../../lib/voiceComparison';

/** Amostras fixas para avaliação auditiva; não alteram o motor da app. */
export function VoiceComparisonPilot() {
  const container = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState(round2.samples[0]!.id);
  const [selectedFilterId, setSelectedFilterId] = useState(round2.samples[0]!.id);
  const selected = round2.samples.find((sample) => sample.id === selectedId) ?? round2.samples[0]!;
  const selectedFilter = round2.samples.find((sample) => sample.id === selectedFilterId) ?? round2.samples[0]!;

  function pauseSamples(except?: HTMLAudioElement) {
    container.current?.querySelectorAll('audio').forEach((audio) => {
      if (audio !== except) {
        audio.pause();
        audio.currentTime = 0;
      }
    });
  }

  useEffect(() => {
    const node = container.current;
    return () => {
      node?.querySelectorAll('audio').forEach((audio) => audio.pause());
    };
  }, []);

  return (
    <div ref={container} className="space-y-3 rounded-xl border border-line bg-card-alt/35 p-3" data-testid="voice-comparison-pilot">
      <div>
        <h3 className="text-sm font-bold text-fg">Comparação experimental · pronúncia</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Compare a voz B1 integrada com amostras pré-geradas do eSpeak NG.
          São vozes sintéticas e experimentais: a pronúncia erasmiana ainda não foi validada e podem soar robóticas.
          Os controlos desta comparação não alteram as definições da voz. Os ficheiros funcionam offline quando incluídos na app.
        </p>
      </div>
      <section className="space-y-3 rounded-lg border border-line-strong bg-card p-3" aria-labelledby="voice-round3-title" data-testid="voice-comparison-round3">
        <div>
          <h4 id="voice-round3-title" className="text-sm font-bold text-fg">Terceira ronda · suavizar a opção B</h4>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Compare a opção B original com dois ajustes que atenuam as frequências mais agudas. Não é remoção de ruído garantida:
            a aspereza pode fazer parte da própria voz, e a filtragem pode prejudicar a clareza das consoantes.
          </p>
        </div>
        <label className="block text-xs font-semibold text-fg">
          Texto para testar a opção B
          <select
            className="mt-1 block w-full max-w-sm min-h-10 rounded-lg border border-line bg-card px-2 text-sm text-fg"
            value={selectedFilterId}
            onChange={(event) => {
              pauseSamples();
              void ttsAdapter.stop();
              setSelectedFilterId(event.target.value);
            }}
          >
            {round2.samples.map((sample) => <option key={sample.id} value={sample.id}>{sample.label}</option>)}
          </select>
        </label>
        <div aria-live="polite" className="rounded-lg bg-card-alt/35 p-2">
          <p lang="grc" className="font-greek text-lg text-fg">{selectedFilter.text}</p>
          <p className="text-xs text-muted">{selectedFilter.focus}</p>
        </div>
        {[
          { id: 'original', label: 'B · original', path: `ronda-2/${selectedFilter.id}-lenta.wav` },
          { id: 'suave', label: 'B1 · suavização leve', path: `ronda-3/${selectedFilter.id}-suave.wav` },
          { id: 'moderada', label: 'B2 · suavização mais forte', path: `ronda-3/${selectedFilter.id}-moderada.wav` },
        ].map((variant) => (
          <label key={variant.id} className="block text-xs font-semibold text-fg">
            {variant.label}
            <audio
              className="mt-1 block h-10 w-full max-w-sm"
              controls
              preload="none"
              src={`${import.meta.env.BASE_URL}voice-comparison/${variant.path}`}
              aria-label={`${variant.label}: ${selectedFilter.label}`}
              onPlay={(event) => {
                pauseSamples(event.currentTarget);
                void ttsAdapter.stop();
              }}
            >
              O navegador não suporta reprodução de áudio.
            </audio>
          </label>
        ))}
        <p className="text-xs leading-relaxed text-muted">
          Ao comparar, ouça especialmente «Consoantes θ, φ e χ»: um som menos áspero não deve tornar as palavras menos distintas.
          A diferença de pronúncia face à convenção atual da app continua por resolver.
        </p>
      </section>
      <section className="space-y-3 rounded-lg border border-line-strong bg-card p-3" aria-labelledby="voice-round2-title" data-testid="voice-comparison-round2">
        <div>
          <h4 id="voice-round2-title" className="text-sm font-bold text-fg">Segunda ronda · velocidade e timbre</h4>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Escolha um texto e ouça A a E. A, B e C usam a mesma voz em velocidades diferentes;
            D e E usam variantes de voz à mesma velocidade de A. A pronúncia continua por validar.
          </p>
        </div>
        <label className="block text-xs font-semibold text-fg">
          Texto para comparar
          <select
            className="mt-1 block w-full max-w-sm min-h-10 rounded-lg border border-line bg-card px-2 text-sm text-fg"
            value={selectedId}
            onChange={(event) => {
              pauseSamples();
              void ttsAdapter.stop();
              setSelectedId(event.target.value);
            }}
          >
            {round2.samples.map((sample) => <option key={sample.id} value={sample.id}>{sample.label}</option>)}
          </select>
        </label>
        <div aria-live="polite" className="rounded-lg bg-card-alt/35 p-2">
          <p lang="grc" className="font-greek text-lg text-fg">{selected.text}</p>
          <p className="text-xs text-muted">{selected.focus}</p>
        </div>
        <div className="space-y-3">
          {round2.variants.map((variant) => (
            <label key={variant.id} className="block text-xs font-semibold text-fg">
              {variant.label} <span className="font-normal text-muted">· {variant.detail}</span>
              <audio
                className="mt-1 block h-10 w-full max-w-sm"
                controls
                preload="none"
                src={`${import.meta.env.BASE_URL}voice-comparison/ronda-2/${selected.id}-${variant.id}.wav`}
                aria-label={`${variant.label}: ${selected.label}`}
                onPlay={(event) => {
                  pauseSamples(event.currentTarget);
                  void ttsAdapter.stop();
                }}
              >
                O navegador não suporta reprodução de áudio.
              </audio>
            </label>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-muted">
          Verificação inicial: o eSpeak indica θ, φ e χ como /θ/, /f/ e /x/ nestas palavras;
          a convenção erasmiana atual da app usa /tʰ/, /pʰ/ e /kʰ/. Os timbres não corrigem esta diferença.
          São possíveis outras tradições erasmianas; o áudio ainda precisa de revisão por um especialista.
        </p>
        <p className="text-xs leading-relaxed text-muted">
          Conte-nos qual opção (A–E) é mais clara e se algum som parece errado.
        </p>
      </section>
      <h4 className="text-sm font-bold text-fg">Primeira ronda · voz atual B1 e amostras anteriores</h4>
      <div className="space-y-3">
        {VOICE_COMPARISON_SAMPLES.map((sample) => (
          <div key={sample.id} className="rounded-lg border border-line/70 bg-card p-3 space-y-2">
            <div>
              <span className="block text-xs font-semibold text-muted">{sample.label}</span>
              <span lang="grc" className="font-greek text-lg text-fg">{sample.text}</span>
            </div>
            <button
              type="button"
              className="min-h-10 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-semibold text-fg hover:bg-elevated"
              aria-label={`Ouvir voz atual erasmiana: ${sample.label}`}
              onClick={() => {
                pauseSamples();
                void ttsAdapter.speak({ text: sample.text, lang: 'el-GR', system: 'erasmian', preferNative: false });
              }}
            >
              <Volume2 className="h-4 w-4" /> Voz atual erasmiana
            </button>
            <label className="block text-xs font-semibold text-fg">
              Alternativa eSpeak NG · grego antigo
              <audio
                className="mt-1 block h-10 w-full max-w-sm"
                controls
                preload="none"
                src={`${import.meta.env.BASE_URL}voice-comparison/${sample.id}.wav`}
                aria-label={`Ouvir alternativa eSpeak NG: ${sample.label}`}
                onPlay={(event) => {
                  pauseSamples(event.currentTarget);
                  void ttsAdapter.stop();
                }}
              >
                O navegador não suporta reprodução de áudio.
              </audio>
            </label>
          </div>
        ))}
      </div>
      <p className="text-xs leading-relaxed text-muted">
        Compare clareza, ruído e pronúncia, sobretudo ἄλλος / ἕτερος. O botão «Testar nativa el-GR» acima serve apenas para comparar com grego moderno.
      </p>
    </div>
  );
}
