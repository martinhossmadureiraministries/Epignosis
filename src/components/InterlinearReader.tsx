import { useState } from 'react';
import { BookmarkPlus, Check, ChevronDown, Volume2 } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useProgress } from '../hooks/useProgress';
import type { MorphToken, NtVerse } from '../lib/morphGntParser';
import { decodeMorphCode } from '../lib/morphGntParser';
import { transliterateGreek } from '../lib/greekPhonetics';
import { getSrsKey } from '../lib/sm2';
import { ttsAdapter } from '../native/tts';
import { Pill } from './ui/primitives';

interface InterlinearReaderProps {
  verse: NtVerse;
  defaultShowGloss?: boolean;
  defaultShowTranslit?: boolean;
  compact?: boolean;
}

export function InterlinearReader({
  verse,
  defaultShowGloss = true,
  defaultShowTranslit = false,
  compact = false,
}: InterlinearReaderProps) {
  const { settings } = useSettings();
  const { snapshot, repo } = useProgress();
  const [showGloss, setShowGloss] = useState(defaultShowGloss);
  const [showTranslit, setShowTranslit] = useState(defaultShowTranslit);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const selectedToken: MorphToken | undefined =
    selectedIdx !== null ? verse.tokens[selectedIdx] : undefined;

  const handleSpeakToken = (text: string) => {
    void ttsAdapter.speak({ text, lang: 'el-GR', fallbackSystem: settings.pronunciation });
  };

  const handleAddToSrs = async (token: MorphToken) => {
    const key = getSrsKey(token.strongs, token.lemma);
    if (snapshot.srsCards[key]?.lastReviewed || snapshot.srsCards[key]) return;
    const card = await repo.addWordToSrs({
      lemma: token.lemma,
      strongs: token.strongs,
      glossPt: token.glossPt,
      lexiconDef: token.lexiconDef,
      pos: token.pos,
      freqNT: token.freqNT,
      surface: token.surface,
      exampleRef: verse.refLabel,
    });
    if (card) {
      setJustAdded(card.strongs);
      window.setTimeout(() => setJustAdded(null), 1800);
    }
  };

  return (
    <article className="rounded-2xl border border-line bg-card overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-line bg-card-alt/25">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="font-display text-xl font-bold text-fg">{verse.refLabel}</h3>
          <span className="font-mono text-[10px] text-muted">{verse.id}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-pressed={showGloss}
            onClick={() => setShowGloss((v) => !v)}
            className={`min-h-9 rounded-lg px-2.5 text-[11px] font-semibold border ${
              showGloss
                ? 'border-burgundy/40 bg-burgundy-soft text-burgundy dark:border-gold/50 dark:bg-gold/15 dark:text-gold-light'
                : 'border-line bg-card text-muted'
            }`}
          >
            Glossas
          </button>
          <button
            type="button"
            aria-pressed={showTranslit}
            onClick={() => setShowTranslit((v) => !v)}
            className={`min-h-9 rounded-lg px-2.5 text-[11px] font-semibold border ${
              showTranslit
                ? 'border-burgundy/40 bg-burgundy-soft text-burgundy dark:border-gold/50 dark:bg-gold/15 dark:text-gold-light'
                : 'border-line bg-card text-muted'
            }`}
          >
            Transliteração
          </button>
          <button
            type="button"
            onClick={() => handleSpeakToken(verse.greekText)}
            aria-label={`Ouvir ${verse.refLabel} completo`}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-line bg-card text-burgundy dark:text-gold"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Palavras gregas alinhadas — sem sobreposição de transliteração */}
      <div className={`flex flex-wrap items-end gap-x-1.5 gap-y-2 ${compact ? 'p-3' : 'p-4 sm:p-5'}`}>
        {verse.tokens.map((token, idx) => {
          const active = selectedIdx === idx;
          const translit = transliterateGreek(token.surface, settings.pronunciation);
          return (
            <button
              key={`${idx}-${token.surface}`}
              type="button"
              aria-expanded={active}
              onClick={() => {
                setSelectedIdx(active ? null : idx);
                handleSpeakToken(token.surface);
              }}
              className={`min-h-11 rounded-xl px-2 py-1.5 text-center border transition-colors ${
                active
                  ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                  : 'border-transparent hover:border-line hover:bg-card-alt/40 text-fg'
              }`}
            >
              <span className="block font-greek text-2xl font-bold leading-snug">{token.surface}</span>
              {showTranslit && (
                <span
                  className={`block font-mono text-[10px] mt-0.5 ${
                    active ? 'opacity-85' : 'text-burgundy/80 dark:text-gold/85'
                  }`}
                >
                  {translit}
                </span>
              )}
              {showGloss && (
                <span className={`block text-[11px] leading-tight mt-0.5 ${active ? 'opacity-90' : 'text-muted'}`}>
                  {token.glossPt}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Painel da palavra selecionada */}
      {selectedToken && (
        <div className="mx-3 sm:mx-4 mb-4 rounded-2xl border border-gold/45 bg-parchment-card dark:bg-navy p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="font-greek text-3xl font-bold text-fg">{selectedToken.surface}</span>
                <span className="text-muted text-sm">← lema</span>
                <span className="font-greek text-2xl font-bold text-burgundy dark:text-gold">{selectedToken.lemma}</span>
                <span className="font-mono text-xs text-muted">{getSrsKey(selectedToken.strongs, selectedToken.lemma)}</span>
              </div>
              <p className="font-mono text-[11px] text-muted mt-1">
                {transliterateGreek(selectedToken.surface, settings.pronunciation)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {justAdded ? (
                <Pill tone="success">
                  <Check className="h-3.5 w-3.5" /> No SM-2
                </Pill>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleAddToSrs(selectedToken)}
                  className="min-h-10 inline-flex items-center gap-1.5 rounded-xl border border-burgundy/30 dark:border-gold/40 px-3 text-xs font-semibold text-burgundy dark:text-gold hover:bg-burgundy/5 dark:hover:bg-gold/10"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  {snapshot.srsCards[getSrsKey(selectedToken.strongs, selectedToken.lemma)] ? 'Já no baralho' : 'Adicionar ao SM-2'}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-black/[0.03] dark:bg-white/5 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Análise Morfológica</p>
              <p className="text-fg font-semibold mt-1">{selectedToken.parsingLabel || decodeMorphCode(selectedToken.pos, selectedToken.morphCode)}</p>
              {selectedToken.morphCode && (
                <p className="font-mono text-[11px] text-muted mt-1">
                  MorphGNT: {selectedToken.morphCode}
                </p>
              )}
            </div>
            <div className="rounded-xl bg-black/[0.03] dark:bg-white/5 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                Léxico · {selectedToken.freqNT}× no NT
                {selectedToken.lexiconDef.startsWith('[Base') && (
                  <Pill tone="neutral" className="ml-2">Base EN</Pill>
                )}
              </p>
              <p className="text-fg font-semibold mt-1">{selectedToken.glossPt}</p>
              {selectedToken.lexiconDef && (
                <p className="text-xs text-muted mt-1 leading-relaxed">{selectedToken.lexiconDef}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Traduções progressivas (recolhidas por defeito) */}
      <div className="border-t border-line divide-y divide-line">
        <details className="group">
          <summary className="min-h-11 cursor-pointer list-none flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-burgundy dark:text-gold">
            <span>{verse.literalPt ? 'Tradução interlinear literal (PT)' : 'Glossa palavra a palavra (PT)'}</span>
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
          </summary>
          <p className="px-4 pb-3 text-sm text-fg/90 leading-relaxed">
            {verse.literalPt || verse.tokens.map((t) => t.glossPt).join(' · ')}
          </p>
          {!verse.literalPt && (
            <p className="px-4 pb-3 text-[11px] text-muted">
              Versículo integral do SBLGNT sem tradução editorial própria: confronte a ordem grega com as glossas e a análise morfológica.
            </p>
          )}
        </details>
        {verse.almeidaPt && (
          <details className="group">
            <summary className="min-h-11 cursor-pointer list-none flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-muted">
              <span>Almeida (domínio público) — para comparação</span>
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-4 pb-3 text-sm text-muted leading-relaxed italic">“{verse.almeidaPt}”</p>
          </details>
        )}
        {verse.notesPt && (
          <details className="group">
            <summary className="min-h-11 cursor-pointer list-none flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-muted">
              <span>Notas exegéticas e textuais</span>
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-4 pb-3 text-sm text-fg/90 leading-relaxed">{verse.notesPt}</p>
          </details>
        )}
      </div>
    </article>
  );
}
