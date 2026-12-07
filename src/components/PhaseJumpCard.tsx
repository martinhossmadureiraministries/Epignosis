import { ArrowRight, Check, Compass, Layers } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { CURRICULUM_LEVELS, buildLessonPath } from '../data/curriculum';
import { useProgress } from '../hooks/useProgress';
import { hapticsAdapter } from '../native/haptics';
import { Card } from './ui/primitives';

const LEVEL_BLURBS: Record<number, string> = {
  1: 'Alfabeto, acentos e primeiras frases',
  2: 'Declinações, casos e indicativo presente',
  3: 'Aoristo, particípios e verbos -μι',
  4: 'Sintaxe avançada, Colwell/Sharp e períodos',
  5: 'Crítica textual, manuscritos, LXX e Pais',
};

/**
 * Permite entrar imediatamente numa fase avançada sem falsificar conclusões nem contornar a economia de XP:
 * apenas grava a fase recomendada (XP de diagnóstico permanece único na vida da conta local).
 */
export function PhaseJumpCard({
  onSelectLevel,
  compact = false,
}: {
  onSelectLevel?: (levelNumber: 1 | 2 | 3 | 4 | 5) => void;
  compact?: boolean;
}) {
  const { snapshot, repo } = useProgress();
  const navigate = useNavigate();
  const [picked, setPicked] = useState<1 | 2 | 3 | 4 | 5>(snapshot.placementLevel ?? 4);
  const [saving, setSaving] = useState(false);

  const enterPhase = async () => {
    if (saving) return;
    setSaving(true);
    void hapticsAdapter.tap();
    try {
      await repo.savePlacement(picked);
      if (onSelectLevel) {
        onSelectLevel(picked);
      } else {
        const lvl = CURRICULUM_LEVELS.find((l) => l.number === picked)!;
        const firstMod = lvl.modules[0]!;
        const firstLesson = firstMod.lessons[0]!;
        void navigate(buildLessonPath({ levelId: lvl.id, moduleId: firstMod.id, lessonId: firstLesson.id }));
      }
    } finally {
      setSaving(false);
    }
  };

  const selectedLevel = CURRICULUM_LEVELS.find((l) => l.number === picked)!;

  return (
    <Card className={`border-burgundy/20 dark:border-gold/30 bg-gradient-to-br from-card via-card to-gold/[0.07] ${compact ? 'p-4' : 'p-4 sm:p-5'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="h-10 w-10 rounded-xl bg-burgundy-soft text-burgundy dark:bg-gold/15 dark:text-gold inline-flex items-center justify-center shrink-0">
            <Layers className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold text-fg leading-tight">
              Entrar diretamente numa fase
            </h2>
            <p className="text-xs text-muted mt-0.5 leading-relaxed">
              Já estudou grego? Escolha o seu ponto de partida sem repetir o alfabeto. Nenhuma lição é marcada como concluída.
            </p>
          </div>
        </div>
        {snapshot.placementLevel && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-success dark:text-emerald-300">
            <Check className="h-3.5 w-3.5" /> Fase atual: N{snapshot.placementLevel}
          </span>
        )}
      </div>

      <div className="grid grid-cols-5 gap-1.5 sm:gap-2 mt-3.5" role="group" aria-label="Escolher fase inicial">
        {CURRICULUM_LEVELS.map((lvl) => {
          const active = lvl.number === picked;
          return (
            <button
              key={lvl.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setPicked(lvl.number);
                void hapticsAdapter.selection();
              }}
              className={`min-h-14 rounded-xl border px-1.5 py-2 text-center transition-[background-color,border-color] ${
                active
                  ? 'border-burgundy bg-burgundy text-parchment shadow-sm dark:border-gold dark:bg-gold dark:text-navy'
                  : 'border-line bg-elevated/60 text-fg hover:border-burgundy/45 dark:hover:border-gold/50'
              }`}
            >
              <span className="block font-display text-xl font-bold leading-none">N{lvl.number}</span>
              <span className={`block text-[9px] font-semibold mt-1 truncate ${active ? 'opacity-90' : 'text-muted'}`}>
                {lvl.shortTitle.split(/[\s&]/)[0]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
        <p className="text-xs text-muted min-w-0 flex-1">
          <strong className="text-fg">N{picked} · {selectedLevel.shortTitle}:</strong> {LEVEL_BLURBS[picked]}.
        </p>
        <button
          type="button"
          disabled={saving}
          onClick={() => void enterPhase()}
          className="min-h-10 inline-flex items-center gap-1.5 rounded-xl bg-burgundy px-4 text-xs font-bold text-parchment hover:bg-burgundy-hover dark:bg-gold dark:text-navy dark:hover:bg-gold-light disabled:opacity-50 transition-colors shrink-0"
        >
          <Compass className="h-3.5 w-3.5" />
          {onSelectLevel ? `Ver fase N${picked}` : `Começar em N${picked}`}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </Card>
  );
}
