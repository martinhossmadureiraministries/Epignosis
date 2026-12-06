import { useMemo, useState } from 'react';
import { Check, Volume2, X } from 'lucide-react';
import type { CourseLesson } from '../../data/courseData';
import { useSettings } from '../../contexts/SettingsContext';
import { audioService } from '../../native/audio';
import { hapticsAdapter } from '../../native/haptics';
import { ttsAdapter } from '../../native/tts';
import { Pill, PrimaryButton } from '../ui/primitives';

type SyntaxCase = NonNullable<CourseLesson['syntaxCases']>[number];

export function SyntaxLab({ cases }: { cases?: SyntaxCase[] }) {
  const { settings } = useSettings();
  const [activeIdx, setActiveIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const safeCases = useMemo(() => cases ?? [], [cases]);
  const categories = useMemo(() => [...new Set(safeCases.map((c) => c.category))], [safeCases]);
  const current = safeCases[Math.min(activeIdx, Math.max(0, safeCases.length - 1))];

  if (!current) {
    return (
      <div className="rounded-2xl border border-line bg-card p-5 text-sm text-muted">
        Explore os exemplos gregos nos pontos da exposição acima. Toque num exemplo para ouvir e analisar.
      </div>
    );
  }

  const choose = (cat: string) => {
    if (picked !== null) return;
    setPicked(cat);
    const ok = cat === current.category;
    if (ok) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {safeCases.map((c, i) => (
          <button
            key={`${c.ref}-${i}`}
            type="button"
            aria-pressed={i === activeIdx}
            onClick={() => {
              setActiveIdx(i);
              setPicked(null);
            }}
            className={`min-h-10 rounded-xl px-3 text-xs font-semibold border ${
              i === activeIdx
                ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                : 'border-line bg-card text-muted hover:text-fg'
            }`}
          >
            Exemplo {i + 1} · {c.ref}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-burgundy dark:text-gold">{current.ref}</p>
            <p className="font-greek text-2xl sm:text-3xl text-fg mt-1 leading-snug">{current.greek}</p>
          </div>
          <button
            type="button"
            onClick={() => void ttsAdapter.speak({ text: current.greek, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
            aria-label="Ouvir passagem grega"
            className="h-11 w-11 rounded-xl border border-line text-burgundy dark:text-gold inline-flex items-center justify-center shrink-0"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>

        <div>
          <p className="text-sm font-semibold text-fg">Qual é a função sintática em destaque neste excerto?</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
            {(categories.length > 1 ? categories : [current.category]).map((cat) => {
              const isCorrect = cat === current.category;
              const isPicked = picked === cat;
              let cls = 'border-line bg-card text-fg hover:border-burgundy/50';
              if (picked !== null) {
                if (isCorrect) cls = 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100';
                else if (isPicked) cls = 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200';
                else cls = 'border-line bg-card text-muted opacity-50';
              }
              return (
                <button
                  key={cat}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => choose(cat)}
                  className={`min-h-12 rounded-xl border-2 px-3 py-2 text-left text-sm font-semibold flex items-center justify-between gap-2 ${cls}`}
                >
                  {cat}
                  {picked !== null && isCorrect && <Check className="h-4 w-4" />}
                  {picked !== null && isPicked && !isCorrect && <X className="h-4 w-4" />}
                </button>
              );
            })}
          </div>
        </div>

        {picked !== null && (
          <div className="rounded-xl bg-card-alt/35 border border-line p-4 space-y-2">
            <Pill tone="gold">{current.category}</Pill>
            <p className="text-sm text-fg">
              <strong>Tradução:</strong> “{current.translation}”
            </p>
            <p className="text-sm text-fg/90 leading-relaxed">
              <strong>Impacto exegético:</strong> {current.exegeticalNote}
            </p>
            {activeIdx + 1 < safeCases.length && (
              <div className="flex justify-end pt-1">
                <PrimaryButton
                  onClick={() => {
                    setActiveIdx((i) => i + 1);
                    setPicked(null);
                  }}
                >
                  Próximo exemplo →
                </PrimaryButton>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
