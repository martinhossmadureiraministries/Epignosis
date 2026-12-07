import { BookmarkPlus, Check, ExternalLink, Hash, Volume2, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useSettings } from '../../contexts/SettingsContext';
import { useProgress } from '../../hooks/useProgress';
import { transliterateGreek } from '../../lib/greekPhonetics';
import { decodeMorphCode, type MorphToken } from '../../lib/morphGntParser';
import { getSrsKey } from '../../lib/sm2';
import { cleanSurface, morphChips } from '../../lib/studyText';
import { hapticsAdapter } from '../../native/haptics';
import { ttsAdapter } from '../../native/tts';
import { GreekRichText } from '../GreekRichText';
import { IconButton, Pill } from '../ui/primitives';

export function WordStudyPanel({
  token,
  refLabel,
  onClose,
  compact = false,
}: {
  token: MorphToken;
  refLabel: string;
  onClose?: () => void;
  compact?: boolean;
}) {
  const { settings } = useSettings();
  const { snapshot, repo } = useProgress();
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const srsKey = getSrsKey(token.strongs, token.lemma);
  const inDeck = Boolean(snapshot.srsCards[srsKey]);
  const justAdded = addedKey === srsKey;
  const { word } = cleanSurface(token.surface);
  const chips = morphChips(token.morphCode);
  const isEnFallback = token.lexiconDef?.startsWith('[Base');

  const handleAddToSrs = async () => {
    void hapticsAdapter.tap();
    const card = await repo.addWordToSrs({
      lemma: token.lemma,
      strongs: token.strongs,
      glossPt: token.glossPt,
      lexiconDef: token.lexiconDef,
      pos: token.pos,
      freqNT: token.freqNT,
      surface: word,
      exampleRef: refLabel,
    });
    if (card) {
      setAddedKey(card.strongs ? srsKey : null);
      void hapticsAdapter.success();
    }
  };

  return (
    <div
      className={`relative rounded-2xl border border-gold/45 bg-elevated shadow-card ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      } space-y-3.5 animate-pop-in`}
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-baseline flex-wrap gap-x-2.5 gap-y-1">
            <span lang="grc" className="font-greek text-3xl font-bold text-fg">
              {word}
            </span>
            {word !== token.lemma && (
              <>
                <span className="text-muted text-xs">← lema</span>
                <span lang="grc" className="font-greek text-2xl font-bold text-burgundy dark:text-gold">
                  {token.lemma}
                </span>
              </>
            )}
            <span className="font-mono text-[10px] font-semibold text-muted bg-black/[0.04] dark:bg-white/[0.06] px-1.5 py-0.5 rounded">
              {srsKey}
            </span>
          </div>
          <p className="font-mono text-[11px] text-muted mt-1">
            {transliterateGreek(word, settings.pronunciation)} · em {refLabel}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <IconButton
            label={`Ouvir ${word}`}
            onClick={() => void ttsAdapter.speak({ text: word, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
          >
            <Volume2 className="h-4 w-4" />
          </IconButton>
          {onClose && (
            <IconButton label="Fechar palavra" onClick={onClose}>
              <X className="h-4 w-4" />
            </IconButton>
          )}
        </div>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <Pill key={c} tone="burgundy" className="text-[10px]">
              {c}
            </Pill>
          ))}
          {token.morphCode && (
            <span className="font-mono text-[10px] text-muted self-center ml-1">{token.morphCode}</span>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl border border-line/70 bg-card-alt/25 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Análise morfológica</p>
          <p className="text-fg font-semibold mt-1 text-[13px] leading-snug">
            {token.parsingLabel || decodeMorphCode(token.pos, token.morphCode)}
          </p>
        </div>
        <div className="rounded-xl border border-line/70 bg-card-alt/25 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Léxico</p>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-muted tabular-nums">
              <Hash className="h-3 w-3" />
              {token.freqNT}× no NT
            </span>
          </div>
          <p className="text-fg font-semibold mt-1">{token.glossPt}</p>
          {token.lexiconDef && (
            <p className="text-xs text-muted mt-1 leading-relaxed">
              <GreekRichText text={token.lexiconDef} />
              {isEnFallback && <Pill className="ml-1.5 text-[9px]">Base EN</Pill>}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        {justAdded || inDeck ? (
          <span className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-success/30 bg-success-soft px-3 text-xs font-semibold text-success dark:bg-emerald-900/35 dark:text-emerald-200">
            <Check className="h-3.5 w-3.5" />
            {justAdded ? 'Adicionado ao baralho SM-2' : 'Já no seu baralho SM-2'}
          </span>
        ) : (
          <button
            type="button"
            onClick={() => void handleAddToSrs()}
            className="min-h-10 inline-flex items-center gap-1.5 rounded-xl bg-burgundy px-3.5 text-xs font-semibold text-parchment hover:bg-burgundy-hover dark:bg-gold dark:text-navy dark:hover:bg-gold-light transition-colors"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            Adicionar ao SM-2
          </button>
        )}
        <Link
          to={`/vocabulario/lexico?lemma=${encodeURIComponent(token.lemma)}`}
          className="min-h-10 inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-3 text-xs font-semibold text-muted hover:text-fg hover:border-line-strong transition-colors"
        >
          Ver no léxico
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
