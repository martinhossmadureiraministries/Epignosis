import { useMemo, useState } from 'react';
import { Check, Sparkles, Volume2, X } from 'lucide-react';
import {
  NOMINAL_PARADIGM_CELLS,
  VERBAL_PARADIGM_CELLS,
  type ParadigmCell,
  type VerbalParadigmCell,
} from '../../data/courseData';
import { useSettings } from '../../contexts/SettingsContext';
import { audioService } from '../../native/audio';
import { hapticsAdapter } from '../../native/haptics';
import { ttsAdapter } from '../../native/tts';
import { Pill, PrimaryButton } from '../ui/primitives';

const CASES = ['Nominativo', 'Genitivo', 'Dativo', 'Acusativo', 'Vocativo'] as const;
const GENDERS = ['Masculino', 'Feminino', 'Neutro'] as const;
const PERSONS = ['1ª Sg', '2ª Sg', '3ª Sg', '1ª Pl', '2ª Pl', '3ª Pl'] as const;

function NominalLab() {
  const { settings } = useSettings();
  const [gender, setGender] = useState<(typeof GENDERS)[number]>('Masculino');
  const [selectedId, setSelectedId] = useState<string>('m-nom-s');
  const [quizTarget, setQuizTarget] = useState<ParadigmCell | null>(null);
  const [quizResult, setQuizResult] = useState<'hit' | 'miss' | null>(null);

  const getCell = (g: string, c: string, n: 'Singular' | 'Plural') =>
    NOMINAL_PARADIGM_CELLS.find((cell) => cell.gender === g && cell.caseName === c && cell.number === n);

  const selected = NOMINAL_PARADIGM_CELLS.find((c) => c.id === selectedId) ?? NOMINAL_PARADIGM_CELLS[0]!;

  const startQuiz = () => {
    const pool = NOMINAL_PARADIGM_CELLS.filter((c) => c.gender === gender);
    const next = pool[Math.floor(Math.random() * pool.length)]!;
    setQuizTarget(next);
    setQuizResult(null);
  };

  const clickCell = (cell: ParadigmCell) => {
    setSelectedId(cell.id);
    void hapticsAdapter.selection();
    if (!quizTarget || quizResult !== null) return;
    const hit = cell.id === quizTarget.id;
    setQuizResult(hit ? 'hit' : 'miss');
    if (hit) {
      audioService.sfx('hit');
      void hapticsAdapter.success();
    } else {
      audioService.sfx('miss');
      void hapticsAdapter.error();
      setSelectedId(quizTarget.id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-line p-1 bg-card">
          {GENDERS.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={gender === g}
              onClick={() => {
                setGender(g);
                setQuizTarget(null);
                setQuizResult(null);
                const first = getCell(g, 'Nominativo', 'Singular');
                if (first) setSelectedId(first.id);
              }}
              className={`min-h-10 rounded-lg px-3 text-xs font-semibold ${
                gender === g ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'text-muted hover:text-fg'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        <PrimaryButton onClick={startQuiz} className="min-h-10 text-xs">
          <Sparkles className="h-3.5 w-3.5" /> {quizTarget ? 'Nova pergunta' : 'Treinar na tabela'}
        </PrimaryButton>
      </div>

      {quizTarget && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-semibold flex items-center justify-between gap-3 ${
            quizResult === 'hit'
              ? 'border-success bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-100'
              : quizResult === 'miss'
                ? 'border-danger bg-danger-soft text-danger dark:bg-red-950/40 dark:text-red-200'
                : 'border-gold/50 bg-gold/15 text-fg'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {quizResult === 'hit' && <Check className="h-4 w-4" />}
            {quizResult === 'miss' && <X className="h-4 w-4" />}
            {quizResult === 'hit'
              ? `Exato! ${quizTarget.article} ${quizTarget.exampleForm} (${quizTarget.ending}).`
              : quizResult === 'miss'
                ? `Resposta: ${quizTarget.article} ${quizTarget.exampleForm} (${quizTarget.ending}).`
                : `Toque na célula: ${quizTarget.caseName} ${quizTarget.number} (${quizTarget.gender})`}
          </span>
          {quizResult && (
            <button type="button" className="underline text-xs min-h-8" onClick={startQuiz}>
              Outra →
            </button>
          )}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-line bg-card">
        <table className="w-full min-w-[480px] border-collapse text-left">
          <thead>
            <tr className="bg-navy text-on-dark-muted text-[11px] uppercase tracking-wider">
              <th className="px-4 py-2.5 font-bold">Caso</th>
              <th className="px-4 py-2.5 font-bold">Singular</th>
              <th className="px-4 py-2.5 font-bold">Plural</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {CASES.map((c) => (
              <tr key={c}>
                <th scope="row" className="px-4 py-2 text-xs font-bold text-muted">
                  {c}
                </th>
                {(['Singular', 'Plural'] as const).map((num) => {
                  const cell = getCell(gender, c, num);
                  if (!cell) return <td key={num} className="px-3 py-2 text-muted">—</td>;
                  const active = cell.id === selectedId;
                  return (
                    <td key={num} className="p-1.5">
                      <button
                        type="button"
                        onClick={() => clickCell(cell)}
                        className={`w-full min-h-[68px] rounded-xl border-2 px-3 py-2 text-left transition-colors ${
                          active
                            ? 'border-burgundy bg-burgundy-soft dark:border-gold dark:bg-gold/15'
                            : 'border-transparent hover:border-line bg-card-alt/20'
                        }`}
                      >
                        <span className="font-greek text-2xl font-bold text-fg">
                          {cell.article !== '—' && <span className="text-burgundy dark:text-gold mr-1.5">{cell.article}</span>}
                          {cell.exampleForm}
                        </span>
                        <span className="block font-mono text-[11px] text-muted mt-0.5">{cell.ending}</span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Pill tone="burgundy">{selected.ruleTitle}</Pill>
            <h4 className="font-greek text-3xl font-bold text-fg mt-2">
              {selected.article !== '—' && <span className="text-burgundy dark:text-gold">{selected.article} </span>}
              {selected.exampleForm}
            </h4>
          </div>
          <button
            type="button"
            onClick={() =>
              void ttsAdapter.speak({
                text: selected.ntExample,
                lang: 'el-GR',
                fallbackSystem: settings.pronunciation,
              })
            }
            aria-label="Ouvir exemplo do NT"
            className="h-11 w-11 rounded-xl border border-line text-burgundy dark:text-gold inline-flex items-center justify-center shrink-0"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>
        <p className="text-sm text-fg/90 leading-relaxed">{selected.ruleExplanation}</p>
        <p className="text-xs text-muted pt-1 border-t border-line">
          <strong>{selected.ntRef}:</strong> <span className="font-greek text-base text-fg">{selected.ntExample}</span>
        </p>
      </div>
    </div>
  );
}

function VerbalLab() {
  const { settings } = useSettings();
  const tenses = useMemo(
    () => [...new Set(VERBAL_PARADIGM_CELLS.map((c) => c.tense))] as VerbalParadigmCell['tense'][],
    [],
  );
  const [tense, setTense] = useState<VerbalParadigmCell['tense']>('Presente');
  const [voice, setVoice] = useState<VerbalParadigmCell['voice']>('Ativa');
  const [selectedId, setSelectedId] = useState<string>('pai-1s');

  const voices = useMemo(
    () => [...new Set(VERBAL_PARADIGM_CELLS.filter((c) => c.tense === tense).map((c) => c.voice))],
    [tense],
  );
  const effectiveVoice = voices.includes(voice) ? voice : voices[0] ?? 'Ativa';
  const grid = VERBAL_PARADIGM_CELLS.filter((c) => c.tense === tense && c.voice === effectiveVoice);
  const selected = grid.find((c) => c.id === selectedId) ?? grid[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {tenses.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tense === t}
            onClick={() => setTense(t)}
            className={`min-h-10 rounded-xl px-3 text-xs font-semibold border ${
              tense === t
                ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                : 'border-line bg-card text-muted hover:text-fg'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="inline-flex rounded-xl border border-line p-1 bg-card">
        {(['Ativa', 'Média/Passiva'] as const).map((v) => (
          <button
            key={v}
            type="button"
            disabled={!voices.includes(v)}
            aria-pressed={effectiveVoice === v}
            onClick={() => setVoice(v)}
            className={`min-h-10 rounded-lg px-3 text-xs font-semibold disabled:opacity-35 ${
              effectiveVoice === v ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'text-muted hover:text-fg'
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {PERSONS.map((person) => {
          const cell = grid.find((c) => c.person === person);
          if (!cell) return null;
          const active = selected?.id === cell.id;
          return (
            <button
              key={person}
              type="button"
              onClick={() => {
                setSelectedId(cell.id);
                void hapticsAdapter.selection();
              }}
              className={`min-h-[88px] rounded-xl border-2 p-3 text-left transition-colors ${
                active
                  ? 'border-burgundy bg-burgundy-soft dark:border-gold dark:bg-gold/15'
                  : 'border-line bg-card hover:border-burgundy/40'
              }`}
            >
              <span className="block text-[11px] font-bold text-muted">{person}</span>
              <span className="block font-greek text-2xl font-bold text-fg mt-0.5">{cell.form}</span>
              <span className="block font-mono text-[11px] text-burgundy dark:text-gold mt-1">{cell.morphemeBreakdown}</span>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="rounded-2xl border border-line bg-card p-4 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Pill tone="gold">
                {selected.tense} · {selected.voice} · {selected.person}
              </Pill>
              <p className="font-display text-xl font-bold text-fg mt-2">“{selected.translation}”</p>
            </div>
            <button
              type="button"
              onClick={() => void ttsAdapter.speak({ text: selected.form, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
              aria-label="Ouvir forma verbal"
              className="h-11 w-11 rounded-xl border border-line text-burgundy dark:text-gold inline-flex items-center justify-center shrink-0"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
          <p className="text-sm text-fg/90">
            <span className="font-mono text-xs bg-black/5 dark:bg-white/10 px-2 py-0.5 rounded">{selected.morphemeBreakdown}</span>{' '}
            — {selected.rule}
          </p>
        </div>
      )}
    </div>
  );
}

export function MorphologyLab({ variant }: { variant: 'nominal_table' | 'verbal_table' }) {
  return variant === 'nominal_table' ? <NominalLab /> : <VerbalLab />;
}
