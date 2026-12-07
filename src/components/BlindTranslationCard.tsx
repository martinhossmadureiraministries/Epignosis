import { useState } from 'react';
import { Check, Eye, Save } from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import type { NtVerse } from '../lib/morphGntParser';
import { GreekRichText } from './GreekRichText';
import { PrimaryButton, Pill, SecondaryButton } from './ui/primitives';

const SCORE_OPTIONS = [
  { value: 1 as const, label: '1 · Muito difícil' },
  { value: 3 as const, label: '3 · Com ajuda' },
  { value: 5 as const, label: '5 · Fiel ao grego' },
];

export function BlindTranslationCard({ verse, compact = false }: { verse: NtVerse; compact?: boolean }) {
  const { snapshot, repo } = useProgress();
  const record = snapshot.blindTranslations[verse.id];
  const [draft, setDraft] = useState(record?.userText ?? '');
  const [revealed, setRevealed] = useState(Boolean(record?.revealedAt));
  const [selfScore, setSelfScore] = useState<0 | 1 | 2 | 3 | 4 | 5 | undefined>(record?.selfScore);
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string>('');

  // O componente é montado com key={verse.id} pelos pais e após snapshot.ready,
  // pelo que o estado inicial já reflete o registo persistido sem efeitos em cascata.

  const handleSave = async () => {
    setError('');
    if (draft.trim().length < 3) {
      setError('Escreva pelo menos algumas palavras da sua tradução antes de guardar.');
      return;
    }
    try {
      const { xpAwarded } = await repo.saveBlindTranslation(verse.id, draft, selfScore);
      setStatus(xpAwarded > 0 ? `Guardado! +${xpAwarded} XP (primeira tentativa neste versículo).` : 'Tentativa atualizada.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível guardar a tentativa.');
    }
  };

  const handleReveal = async () => {
    setError('');
    if (draft.trim().length < 3) {
      setError('Escreva primeiro a sua tentativa para comparar honestamente com o gabarito.');
      return;
    }
    try {
      const { xpAwarded } = await repo.saveBlindTranslation(verse.id, draft, selfScore);
      await repo.revealBlindTranslation(verse.id, selfScore);
      setRevealed(true);
      setStatus(xpAwarded > 0 ? `+${xpAwarded} XP! Compare agora com a tradução literal.` : 'Gabarito revelado.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível revelar o gabarito.');
    }
  };

  const handleNewAttempt = () => {
    // Não apaga o histórico do servidor/IndexedDB nem reabre XP; apenas prepara nova redação local
    setDraft('');
    setRevealed(false);
    setStatus('Nova tentativa em curso — o gabarito voltou a ficar oculto até revelar novamente.');
    setError('');
  };

  return (
    <div className={`rounded-2xl border border-line bg-card ${compact ? 'p-4' : 'p-5'} space-y-3`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            Tradução às cegas · {verse.refLabel}
          </p>
          <p className="font-greek text-2xl text-fg mt-1 leading-snug">{verse.greekText}</p>
        </div>
        {record && <Pill tone="success">1ª gravação feita</Pill>}
      </div>

      <label htmlFor={`blind-${verse.id}`} className="block text-xs font-semibold text-muted">
        A sua tradução em português (sem consultar o gabarito):
      </label>
      <textarea
        id={`blind-${verse.id}`}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={compact ? 3 : 4}
        placeholder="Traduza aqui com as suas palavras, atendendo aos casos, tempos verbais e artigos…"
        className="w-full rounded-xl border border-line bg-parchment-card dark:bg-navy px-4 py-3 text-sm text-fg placeholder:text-muted/55 focus:border-burgundy dark:focus:border-gold focus:outline-none"
      />

      {error && <p className="text-xs font-semibold text-danger">{error}</p>}
      {status && <p className="text-xs font-semibold text-success dark:text-emerald-300">{status}</p>}

      <div className="flex flex-wrap items-center gap-2">
        <SecondaryButton onClick={() => void handleSave()} className="min-h-11">
          <Save className="h-4 w-4" /> Guardar rascunho
        </SecondaryButton>
        {!revealed ? (
          <PrimaryButton onClick={() => void handleReveal()}>
            <Eye className="h-4 w-4" /> Revelar gabarito
          </PrimaryButton>
        ) : (
          <SecondaryButton onClick={handleNewAttempt}>Nova tentativa</SecondaryButton>
        )}
      </div>

      {revealed && (
        <div className="rounded-xl border border-gold/40 bg-gold/10 p-4 space-y-2">
          <p className="text-xs font-bold text-burgundy dark:text-gold">
            {verse.literalPt ? 'Gabarito literal (PT)' : 'Referência palavra a palavra (sem tradução editorial)'}
          </p>
          {verse.literalPt ? (
            <p className="text-sm text-fg leading-relaxed"><GreekRichText text={verse.literalPt} /></p>
          ) : (
            <ul className="text-xs text-fg space-y-1">
              {verse.tokens.map((t, i) => (
                <li key={i}>
                  <span className="font-greek font-bold">{t.surface}</span> → {t.glossPt}{' '}
                  <span className="text-muted">({t.parsingLabel})</span>
                </li>
              ))}
            </ul>
          )}
          {verse.almeidaPt && (
            <p className="text-xs text-muted italic pt-1 border-t border-line">Almeida: “{verse.almeidaPt}”</p>
          )}
          {verse.notesPt && <p className="text-xs text-fg/85 leading-relaxed"><GreekRichText text={verse.notesPt} /></p>}
          <div className="pt-2">
            <p className="text-[11px] font-semibold text-muted mb-1.5">Autoavaliação:</p>
            <div className="flex flex-wrap gap-1.5">
              {SCORE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setSelfScore(opt.value);
                    void repo.saveBlindTranslation(verse.id, draft || record?.userText || '', opt.value);
                  }}
                  className={`min-h-9 rounded-lg px-2.5 text-[11px] font-semibold border ${
                    selfScore === opt.value
                      ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                      : 'border-line bg-card text-muted'
                  }`}
                >
                  {selfScore === opt.value && <Check className="inline h-3 w-3 mr-1" />}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
