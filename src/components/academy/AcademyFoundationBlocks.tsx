import { useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  Check,
  CheckCircle2,
  Compass,
  Ear,
  GraduationCap,
  Layers,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react';
import { Link } from 'react-router';
import { useProgress } from '../../hooks/useProgress';
import { COMPETENCY_MAP } from '../../lib/academy/competencies';
import { isSrsLemmaMastered } from '../../lib/academy/reader';
import { curatedBandForStrong, STUDY_BANDS } from '../../lib/studyPath';
import type {
  AcademyLesson,
  AcademyParsingItem,
  NationStrand,
} from '../../lib/academy/types';
import { academyRepository } from '../../repositories/academyRepository';
import { GreekRichText } from '../GreekRichText';
import { Callout, Card, Pill, PrimaryButton, SecondaryButton } from '../ui/primitives';
import { PhoneticPeek, SpeakGreekButton } from './ReaderVerseFlow';

export const STRAND_LABELS: Record<NationStrand, string> = {
  input: 'Input compreensível',
  form: 'Foco na forma',
  output: 'Produção com sentido',
  fluency: 'Fluência',
};

function CompetencyTag({ id }: { id: string }) {
  const c = COMPETENCY_MAP.get(id);
  return <Pill tone="neutral">{c?.title ?? id}</Pill>;
}

// ─── BLOCO 1 · OBJETIVOS ──────────────────────────────────────────────────────
export function ObjectivesBlockView({
  lesson,
  onStart,
  onDiagnostic,
}: {
  lesson: AcademyLesson;
  onStart: () => void;
  onDiagnostic: () => void;
}) {
  const b = lesson.blocks.objetivos;
  return (
    <div className="space-y-4">
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone="gold"><Target className="h-3 w-3" /> {b.estimatedMin} min estimados</Pill>
          {b.strands.map((s) => <Pill key={s} tone="neutral">{STRAND_LABELS[s]}</Pill>)}
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-fg mb-2">Ao concluir esta lição, você consegue…</h2>
          <ol className="space-y-2.5">
            {b.outcomes.map((o, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-fg/90 leading-relaxed">
                <span className="h-6 w-6 shrink-0 rounded-full bg-burgundy text-parchment dark:bg-gold dark:text-navy inline-flex items-center justify-center text-[11px] font-bold mt-0.5">{i + 1}</span>
                <span><GreekRichText text={o} /></span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl border border-line bg-card-alt/30 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Pré-requisitos & rotina</h3>
          <ul className="space-y-1.5 text-sm text-fg/85">
            {b.prerequisites.map((p, i) => <li key={i} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-success mt-0.5" /> {p}</li>)}
          </ul>
          <p className="text-xs text-muted pt-1">
            Ritmo Regular (45–60 min/dia): 10 min SM-2 · 20–25 min lição · 15–20 min caderno de exercícios · 5–10 min leitura em voz alta. Ritmo Intensivo: 90+ min com revisão espaçada no dia seguinte.
          </p>
        </div>

        {b.diagnosticPrompt && (
          <Callout title="Já estudou a edição anterior?" tone="info" icon={Compass}>
            <p>{b.diagnosticPrompt}</p>
            <div className="pt-2">
              <SecondaryButton className="min-h-9 text-xs" onClick={onDiagnostic}>Ir ao diagnóstico cumulativo</SecondaryButton>
            </div>
          </Callout>
        )}
      </Card>

      <Card className="p-5 sm:p-6 space-y-3">
        <h3 className="font-display text-lg font-bold text-fg flex items-center gap-2"><BookMarked className="h-5 w-5 text-burgundy dark:text-gold" /> Nos seus livros (leitura companheira opcional)</h3>
        <p className="text-xs text-muted">A lição ensina de forma autónoma; estas indicações apenas localizam o tema nas obras que já estuda, sem reproduzir texto comercial.</p>
        <div className="grid gap-2.5">
          {b.companionRefs.map((r) => (
            <div key={`${r.work}-${r.locator}`} className="rounded-xl border border-line/80 p-3.5">
              <p className="text-sm font-bold text-fg">{r.work}</p>
              <p className="text-xs font-semibold text-burgundy dark:text-gold mt-0.5">{r.locator}</p>
              {r.note && <p className="text-xs text-muted mt-1 leading-relaxed">{r.note}</p>}
            </div>
          ))}
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {lesson.legacyReviewLessonId && (
          <Link to={`/licoes`} className="text-xs font-semibold text-muted underline min-h-10 inline-flex items-center">
            Ver Revisão Rápida (ed. anterior) · lição 1.1
          </Link>
        )}
        <PrimaryButton onClick={onStart}>Começar exposição guiada</PrimaryButton>
      </div>
    </div>
  );
}

// ─── BLOCO 2 · EXPOSIÇÃO + TABELAS + ARMADILHAS ───────────────────────────────
export function ExpositionBlockView({
  lesson,
  focusSectionId,
  focusTrapId,
  onDone,
}: {
  lesson: AcademyLesson;
  focusSectionId?: string;
  focusTrapId?: string;
  onDone: () => void;
}) {
  const b = lesson.blocks.exposicao;
  const [openTraps, setOpenTraps] = useState<Record<string, boolean>>(focusTrapId ? { [focusTrapId]: true } : {});
  const [readSections, setReadSections] = useState<Record<string, boolean>>(focusSectionId ? { [focusSectionId]: true } : {});

  return (
    <div className="space-y-4">
      {b.sections.map((sec, idx) => {
        const highlighted = sec.id === focusSectionId;
        return (
          <Card key={sec.id} id={sec.id} className={`p-5 sm:p-6 space-y-4 scroll-mt-24 ${highlighted ? 'ring-2 ring-gold/70' : ''}`}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-fg leading-snug">{sec.title}</h2>
              <Pill tone="neutral">{idx + 1}/{b.sections.length}</Pill>
            </div>
            <p className="text-[15px] text-fg/90 leading-relaxed"><GreekRichText text={sec.bodyPt} /></p>

            {sec.table && (
              <div className="rounded-xl border border-line overflow-hidden">
                <p className="px-3.5 py-2.5 bg-card-alt/50 text-xs font-bold text-fg">{sec.table.title}</p>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-xs">
                    <thead>
                      <tr className="border-y border-line bg-card-alt/25 text-left">
                        {sec.table.columns.map((c) => <th key={c} className="px-3 py-2 font-semibold text-muted">{c}</th>)}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/70">
                      {sec.table.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td key={ci} className={`px-3 py-2 align-top leading-relaxed ${ci === 0 ? 'font-greek font-bold text-fg' : 'text-fg/85'}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {sec.table.note && <p className="px-3.5 py-2.5 text-[11px] text-muted border-t border-line/70">{sec.table.note}</p>}
              </div>
            )}

            <div className="grid gap-2.5">
              {sec.examples.map((ex, i) => (
                <div key={`${sec.id}-ex-${i}`} className="rounded-xl border border-gold/35 bg-parchment-card/60 dark:bg-navy/60 p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span lang="grc" className="font-greek text-2xl font-bold text-burgundy dark:text-gold">{ex.greek}</span>
                    <div className="flex items-center gap-1.5">
                      <Pill tone={ex.sourceKind === 'nt' ? 'success' : 'neutral'}>{ex.sourceKind === 'nt' ? `NT · ${ex.ref}` : 'Paradigma / contraste'}</Pill>
                      <SpeakGreekButton text={ex.greek} label="Ouvir" />
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-fg">{ex.focus}</p>
                  <p className="text-xs text-muted leading-relaxed">{ex.note}</p>
                  <PhoneticPeek text={ex.greek} />
                </div>
              ))}
            </div>

            <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(readSections[sec.id])}
                onChange={(e) => setReadSections((p) => ({ ...p, [sec.id]: e.target.checked }))}
                className="h-4 w-4 accent-burgundy dark:accent-gold"
              />
              <span className="text-xs font-semibold text-muted">Li, ouvi pelo menos um exemplo e consigo enunciar a ideia-chave desta secção.</span>
            </label>
          </Card>
        );
      })}

      <Card className="p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-burgundy dark:text-gold" />
          <h2 className="font-display text-xl font-bold text-fg">Armadilhas frequentes & como corrigi-las</h2>
        </div>
        <p className="text-xs text-muted">Cada armadilha inclui um guião de correção: desde já aprende também a explicar a forma a outro estudante.</p>
        <div className="space-y-2.5">
          {b.traps.map((t) => {
            const open = Boolean(openTraps[t.id]) || t.id === focusTrapId;
            return (
              <div key={t.id} id={t.id} className={`rounded-xl border p-3.5 space-y-2 scroll-mt-24 ${t.id === focusTrapId ? 'border-gold ring-1 ring-gold/60 bg-gold/[0.07]' : 'border-line bg-card-alt/20'}`}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenTraps((p) => ({ ...p, [t.id]: !p[t.id] }))}
                  className="w-full flex flex-wrap items-center justify-between gap-2 text-left"
                >
                  <span className="text-sm font-bold text-fg min-w-0 flex-1">{t.wrong}</span>
                  <span className="text-xs font-bold text-burgundy dark:text-gold">{open ? 'Recolher' : 'Ver correção'}</span>
                </button>
                {open && (
                  <div className="space-y-2 pt-1">
                    <p className="text-sm text-success dark:text-emerald-200 font-semibold"><GreekRichText text={t.right} /></p>
                    <p className="text-xs text-fg/85 leading-relaxed">{t.why}</p>
                    <div className="rounded-lg border border-burgundy/20 dark:border-gold/25 bg-card p-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-burgundy dark:text-gold mb-1 flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5" /> Como corrigiria um estudante</p>
                      <p className="text-xs text-fg/90 leading-relaxed"><GreekRichText text={t.coachScript} /></p>
                    </div>
                    <CompetencyTag id={t.competencyId} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="flex justify-end">
        <PrimaryButton onClick={onDone}>Seguir para leitura em voz alta</PrimaryButton>
      </div>
    </div>
  );
}

// ─── BLOCO 3 · OUVIR & LER EM VOZ ALTA ────────────────────────────────────────
export function ReadAloudBlockView({
  lesson,
  checks,
  onCheck,
  onDone,
}: {
  lesson: AcademyLesson;
  checks: Readonly<Record<string, 1 | 2 | 3>>;
  onCheck: (itemId: string, score: 1 | 2 | 3) => void;
  onDone: () => void;
}) {
  const b = lesson.blocks.voz_alta;
  const doneCount = b.items.filter((i) => checks[i.id]).length;
  return (
    <div className="space-y-4">
      <Callout title="Leitura em voz alta desde o dia 1" icon={Ear}>
        <GreekRichText text={b.instructionsPt} />
      </Callout>
      <div className="flex items-center justify-between text-xs text-muted">
        <span>{doneCount}/{b.items.length} itens autoavaliados</span>
        {doneCount === b.items.length && <Pill tone="success">Sequência concluída</Pill>}
      </div>

      {b.items.map((item, idx) => {
        const score = checks[item.id];
        return (
          <Card key={item.id} className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Pill tone="gold">Eco {idx + 1} · {item.focus}</Pill>
              {item.sourceKind === 'nt' && <Pill tone="success">NT · {item.ref}</Pill>}
            </div>
            <p lang="grc" className="font-greek text-2xl sm:text-3xl font-bold text-fg leading-snug">{item.greek}</p>
            <p className="text-xs text-muted">{item.echoTip}</p>
            <div className="flex flex-wrap gap-2">
              <SpeakGreekButton text={item.greek} label="1 · Ouvir normal" />
              <SpeakGreekButton text={item.greek} rate={0.7} label="2 · Ouvir lento & ecoar" />
            </div>
            <PhoneticPeek text={item.greek} />
            <div className="pt-2 border-t border-line/70 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-muted mr-1">3 · Li sozinho:</span>
              {([1, 2, 3] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={score === v}
                  onClick={() => onCheck(item.id, v)}
                  className={`min-h-9 rounded-lg border px-2.5 text-[11px] font-semibold ${
                    score === v
                      ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                      : 'border-line text-fg hover:bg-elevated'
                  }`}
                >
                  {v === 1 ? '1 · Com modelo' : v === 2 ? '2 · Com pausa' : '3 · Fluente'}
                </button>
              ))}
            </div>
          </Card>
        );
      })}
      <div className="flex justify-end">
        <PrimaryButton onClick={onDone}>Seguir para o léxico nuclear</PrimaryButton>
      </div>
    </div>
  );
}

// ─── BLOCO 4 · LÉXICO REAL → SM-2 ─────────────────────────────────────────────
export function VocabularyBlockView({
  lesson,
  onDone,
}: {
  lesson: AcademyLesson;
  onDone: () => void;
}) {
  const { snapshot } = useProgress();
  const b = lesson.blocks.lexico;
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const sendAll = async () => {
    setBusy(true);
    const r = await academyRepository.addLemmasToSrs(lesson);
    setSent(true);
    setMsg(
      r.added > 0
        ? `${r.added} lema(s) adicionados à fila SM-2${r.alreadyPresent ? ` · ${r.alreadyPresent} já existiam e mantiveram o seu histórico` : ''}.`
        : `Todos os ${r.alreadyPresent} lemas já estão no seu SM-2; nenhum cartão foi reiniciado.`,
    );
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <Card className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-fg">{b.items.length} lemas com frequência real</h2>
            <p className="text-xs text-muted mt-0.5">{b.band}</p>
          </div>
          <PrimaryButton className="min-h-10 text-xs" disabled={busy} onClick={() => void sendAll()}>
            {sent ? <CheckCircle2 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {busy ? 'A registar…' : sent ? 'Reverificar no SM-2' : 'Enviar todos para SM-2'}
          </PrimaryButton>
        </div>
        <p className="text-xs text-muted leading-relaxed">
          Procure primeiro a palavra no exemplo e tente dizer o sentido antes de ler a glossa. Glossas em português curadas; frequências contadas no corpus SBLGNT/MorphGNT.
        </p>
        {msg && <p role="status" className="text-xs font-semibold text-success dark:text-emerald-300">{msg}</p>}
        <Link to={`/vocabulario/sm2?licao=${lesson.id}`} className="inline-flex min-h-11 items-center text-sm font-bold underline text-burgundy dark:text-gold">Rever o vocabulário desta lição →</Link>
        <p className="text-xs text-muted">A sessão usa apenas os cartões desta lição que já estão na fila; enviar os lemas não reinicia os existentes. A revisão é opcional e não conclui este bloco. «Revisão avançada» indica apenas intervalo e repetição SM-2, não domínio.</p>
        <Link to="/treino/percurso" className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold">Explorar as faixas de frequência →</Link>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        {b.items.map((lem) => {
          const card = snapshot.srsCards[lem.strongs];
          const mastered = isSrsLemmaMastered(card);
          const band = curatedBandForStrong(lem.strongs);
          return (
            <Card key={lem.strongs} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span lang="grc" className="font-greek text-2xl font-bold text-burgundy dark:text-gold">{lem.lemma}</span>
                  <p className="text-[11px] font-mono text-muted">{lem.strongs} · {lem.freqNT}× no NT</p>
                  {band && <p className="text-xs text-muted">Faixa curada: {STUDY_BANDS.find((item) => item.id === band)?.title}</p>}
                </div>
                <Pill tone={mastered ? 'success' : card ? 'gold' : 'neutral'}>
                  {mastered ? 'Revisão avançada' : card ? 'Na fila SM-2' : 'Ainda fora do SM-2'}
                </Pill>
              </div>
              <p className="text-sm font-semibold text-fg">{lem.glossPt}</p>
              <p className="text-[11px] text-muted">{lem.posPt}</p>
              <div className="rounded-lg bg-card-alt/35 px-3 py-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{lem.exampleRef}</p>
                <p lang="grc" className="font-greek text-base text-fg">{lem.exampleGreek}</p>
              </div>
              <p className="text-xs text-fg/80 leading-relaxed">{lem.phoneticNote}</p>
              <div className="flex flex-wrap items-center gap-2">
                <SpeakGreekButton text={lem.lemma} label="Ouvir lema" />
                <SpeakGreekButton text={lem.exampleGreek} label="Ouvir no contexto" />
              </div>
            </Card>
          );
        })}
      </div>

      <div className="flex justify-end">
        <PrimaryButton onClick={onDone}>Seguir para análise decomposta</PrimaryButton>
      </div>
    </div>
  );
}

// ─── BLOCO 5 · ANÁLISE DECOMPOSTA ─────────────────────────────────────────────
function ParsingCard({ item, index }: { item: AcademyParsingItem; index: number }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const [openSeg, setOpenSeg] = useState<number | null>(null);
  const answered = chosen !== null;
  const ok = chosen === item.correctIndex;

  return (
    <Card className="p-4 sm:p-5 space-y-3" id={item.id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Pill tone="burgundy"><Layers className="h-3 w-3" /> Item {index + 1} · {item.kind === 'morphological' ? 'Morfológico' : 'Fonológico-silábico'}</Pill>
        <Pill tone={item.sourceKind === 'nt' ? 'success' : 'neutral'}>{item.sourceKind === 'nt' ? `SBLGNT · ${item.ref}` : 'Paradigma'}</Pill>
      </div>
      <p className="text-sm text-fg/90">{item.promptPt}</p>

      <div className="rounded-xl border border-line bg-card-alt/25 p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span lang="grc" className="font-greek text-2xl font-bold text-fg">{item.surface}</span>
          <SpeakGreekButton text={item.surface} label="Ouvir forma" />
        </div>
        <div className="flex flex-wrap items-stretch gap-1.5 pt-1" aria-label={`Segmentos de ${item.surface}`}>
          {item.segments.map((seg, si) => {
            const active = openSeg === si || answered;
            return (
              <button
                key={si}
                type="button"
                onClick={() => setOpenSeg(openSeg === si ? null : si)}
                aria-expanded={active}
                className={`flex-1 min-w-[90px] rounded-lg border px-2.5 py-2 text-left transition-colors ${
                  active ? 'border-gold/60 bg-gold/10' : 'border-line bg-card hover:border-burgundy/35'
                }`}
              >
                <span lang="grc" className="block font-greek text-lg font-bold text-burgundy dark:text-gold">{seg.text}</span>
                <span className="block text-[10px] font-semibold text-fg mt-0.5">{seg.role}</span>
                {active && <span className="block text-[11px] text-muted mt-1 leading-relaxed">{seg.explanation}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-sm font-semibold text-fg">{item.question}</p>
      <div className="grid gap-2">
        {item.options.map((opt, oi) => {
          const isRight = oi === item.correctIndex;
          const isChosen = chosen === oi;
          const cls = answered
            ? isRight
              ? 'border-success/60 bg-success-soft text-fg'
              : isChosen
                ? 'border-danger/60 bg-danger-soft text-fg'
                : 'border-line/70 text-muted'
            : 'border-line hover:border-burgundy/40 hover:bg-elevated text-fg';
          return (
            <button
              key={oi}
              type="button"
              disabled={answered}
              onClick={() => setChosen(oi)}
              className={`min-h-11 rounded-xl border px-3.5 py-2.5 text-left text-sm leading-snug ${cls}`}
            >
              <span className="font-bold mr-2">{String.fromCharCode(65 + oi)}.</span>
              <GreekRichText text={opt} />
            </button>
          );
        })}
      </div>

      {answered && (
        <div className={`rounded-xl border p-3 text-xs leading-relaxed ${ok ? 'border-success/40 bg-success-soft/60' : 'border-gold/50 bg-gold/10'}`}>
          <p className="font-bold text-fg mb-1 flex items-center gap-1.5">
            {ok ? <CheckCircle2 className="h-4 w-4 text-success" /> : <Sparkles className="h-4 w-4 text-burgundy dark:text-gold" />}
            {ok ? 'Análise correta' : 'Compare com a decomposição acima'}
          </p>
          <p className="text-fg/85"><GreekRichText text={item.answerSummaryPt} /></p>
        </div>
      )}
    </Card>
  );
}

export function ParsingBlockView({
  lesson,
  onDone,
}: {
  lesson: AcademyLesson;
  onDone: () => void;
}) {
  return (
    <div className="space-y-4">
      <Callout title="Decompor antes de decorar" icon={Layers}>
        Toque em cada segmento para ver a sua função e tente prever a resposta antes de escolher. Todas as formas marcadas «SBLGNT» foram verificadas contra o MorphGNT; formas de paradigma vêm assinaladas como tal.
      </Callout>
      {lesson.blocks.analise.items.map((item, idx) => <ParsingCard key={item.id} item={item} index={idx} />)}
      <div className="flex justify-end">
        <PrimaryButton onClick={onDone}>Abrir Caderno de Exercícios</PrimaryButton>
      </div>
    </div>
  );
}
