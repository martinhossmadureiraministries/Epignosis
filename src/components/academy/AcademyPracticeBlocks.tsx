import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  Lightbulb,
  ListChecks,
  PenLine,
  RotateCcw,
  ScrollText,
  Sparkles,
  Target,
  TriangleAlert,
} from 'lucide-react';
import { Link } from 'react-router';
import { useProgress } from '../../hooks/useProgress';
import { ACADEMY_LESSONS } from '../../data/academy';
import { hasReaderGlossPt } from '../../data/readerGlossPt';
import { getNativeLexiconEntry, getNativeVerseById } from '../../db/nativeCorpusRepository';
import { COMPETENCY_MAP } from '../../lib/academy/competencies';
import { getAdjacentAcademyLesson } from '../../lib/academy/curriculumProgress';
import {
  canCompleteAcademyLesson,
  gradePtToGr,
  rubricPct,
  scoreAssessment,
  type AssessmentResult,
  type PtToGrVerdict,
} from '../../lib/academy/engine';
import { collectChapterRareWords, type RareWordSummary } from '../../lib/academy/reader';
import type { AcademyDraftRecord, AcademyLessonRecord } from '../../lib/academy/records';
import type {
  AcademyBlockId,
  AcademyLesson,
  ExplainFormExercise,
  GrToPtExercise,
  GuidedObservationTask,
  PtToGrExercise,
  RemediationTarget,
} from '../../lib/academy/types';
import type { MorphToken, NtVerse } from '../../lib/morphGntParser';
import { academyRepository } from '../../repositories/academyRepository';
import { GreekKeyboard } from '../GreekKeyboard';
import { GreekRichText } from '../GreekRichText';
import { WordStudyPanel } from '../study/WordStudyPanel';
import { Callout, Card, Pill, PrimaryButton, ProgressBar, SecondaryButton } from '../ui/primitives';
import { ReaderVerseFlow, SpeakGreekButton } from './ReaderVerseFlow';

export interface DraftValue {
  text: string;
  revealed: boolean;
}

function HintsBox({ hints }: { hints: readonly [string, string] }) {
  const [level, setLevel] = useState(0);
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap gap-1.5">
        <button type="button" onClick={() => setLevel(1)} className="min-h-8 inline-flex items-center gap-1 rounded-lg border border-line px-2.5 text-[11px] font-semibold text-muted hover:text-fg">
          <Lightbulb className="h-3.5 w-3.5" /> Pista 1
        </button>
        <button type="button" disabled={level < 1} onClick={() => setLevel(2)} className="min-h-8 rounded-lg border border-line px-2.5 text-[11px] font-semibold text-muted hover:text-fg disabled:opacity-40">
          Pista 2
        </button>
      </div>
      {level >= 1 && <p className="text-xs text-fg/85 rounded-lg bg-gold/10 border border-gold/30 px-3 py-2"><GreekRichText text={hints[0]} /></p>}
      {level >= 2 && <p className="text-xs text-fg/85 rounded-lg bg-gold/10 border border-gold/30 px-3 py-2"><GreekRichText text={hints[1]} /></p>}
    </div>
  );
}

// ─── BLOCO 6A · GR→PT ÀS CEGAS + RUBRICA PROPOSICIONAL ────────────────────────
function GrToPtCard({
  ex,
  draft,
  savedScore,
  onDraft,
  onScore,
}: {
  ex: GrToPtExercise;
  draft?: DraftValue;
  savedScore?: number;
  onDraft: (text: string, revealed?: boolean) => void;
  onScore: (pct: number) => void;
}) {
  const text = draft?.text ?? '';
  const revealed = Boolean(draft?.revealed);
  const [checked, setChecked] = useState<string[]>([]);
  const [recorded, setRecorded] = useState<number | null>(savedScore ?? null);
  const pct = rubricPct(checked, ex.rubric);

  const reveal = () => {
    if (!text.trim() && !window.confirm('Ainda não escreveu a sua tradução. Quer mesmo revelar a chave sem tentar primeiro?')) return;
    onDraft(text, true);
  };

  const toggleCriterion = (id: string) => {
    setRecorded(null);
    setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <Card className="p-4 sm:p-5 space-y-3" id={ex.id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Pill tone="burgundy"><PenLine className="h-3 w-3" /> GR → PT · {ex.ref}</Pill>
        {recorded !== null && <Pill tone={recorded >= 80 ? 'success' : 'gold'}>Autoavaliação: {recorded}%</Pill>}
      </div>
      <p className="text-sm text-fg/85">{ex.taskPt}</p>
      <div className="rounded-xl border border-gold/40 bg-parchment-card/60 dark:bg-navy/60 p-3.5 flex flex-wrap items-center justify-between gap-2">
        <span lang="grc" className="font-greek text-xl sm:text-2xl font-bold text-fg">{ex.greek}</span>
        <SpeakGreekButton text={ex.greek} label="Ouvir depois de tentar" />
      </div>

      <label className="block space-y-1.5">
        <span className="text-[11px] font-semibold text-muted">O seu rascunho em português (guardado localmente)</span>
        <textarea
          value={text}
          onChange={(e) => onDraft(e.target.value, revealed)}
          rows={2}
          placeholder="Escreva a sua tradução antes de revelar…"
          className="w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-fg placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-burgundy/30 dark:focus:ring-gold/40"
        />
      </label>

      <HintsBox hints={ex.hints} />

      {!revealed ? (
        <SecondaryButton className="min-h-10 text-xs" onClick={reveal}>
          <Eye className="h-4 w-4" /> Revelar rubrica & chave comentada
        </SecondaryButton>
      ) : (
        <div className="space-y-3 pt-2 border-t border-line">
          <div className="rounded-xl border border-line bg-card-alt/25 p-3.5 space-y-2">
            <p className="text-xs font-bold text-fg flex items-center gap-1.5"><ListChecks className="h-4 w-4 text-burgundy dark:text-gold" /> Auto-verificação honesta da sua tradução</p>
            {ex.rubric.map((r) => (
              <label key={r.id} className="flex items-start gap-2.5 text-xs text-fg/90 cursor-pointer">
                <input type="checkbox" checked={checked.includes(r.id)} onChange={() => toggleCriterion(r.id)} className="mt-0.5 h-4 w-4 accent-burgundy dark:accent-gold" />
                <span>{r.labelPt} {!r.required && <span className="text-muted">(refinamento)</span>}</span>
              </label>
            ))}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex-1 min-w-36"><ProgressBar value={pct} tone={pct >= 80 ? 'success' : 'gold'} label={`${pct}%`} /></div>
              <PrimaryButton className="min-h-9 px-3 text-xs" onClick={() => { onScore(pct); setRecorded(pct); }}>
                Registar {pct}%
              </PrimaryButton>
            </div>
          </div>

          <div className="space-y-2 text-xs leading-relaxed">
            <p className="text-fg"><strong>Tradução de referência:</strong> {ex.referencePt}</p>
            <div className="space-y-1.5">
              {ex.alternativesPt.map((alt, i) => (
                <p key={i} className="text-fg/85 rounded-lg border border-line/70 px-3 py-2">
                  <strong>Alternativa legítima:</strong> «{alt.text}» <span className="text-muted">— {alt.whenValid}</span>
                </p>
              ))}
            </div>
            <p className="text-muted"><strong className="text-fg">Comentário:</strong> <GreekRichText text={ex.commentaryPt} /></p>
          </div>
        </div>
      )}
    </Card>
  );
}

// ─── BLOCO 6B · PT→GR COM TECLADO POLITÓNICO E FORMAS ACEITES ─────────────────
function PtToGrCard({
  ex,
  draft,
  onDraft,
  onScore,
}: {
  ex: PtToGrExercise;
  draft?: DraftValue;
  onDraft: (text: string, revealed?: boolean) => void;
  onScore: (pct: number) => void;
}) {
  const text = draft?.text ?? '';
  const revealed = Boolean(draft?.revealed);
  const [verdict, setVerdict] = useState<PtToGrVerdict | null>(null);

  const check = () => {
    const v = gradePtToGr(ex, text);
    setVerdict(v);
    if (v.status === 'exact') onScore(100);
    else if (v.status === 'diacritics' || v.status === 'movable_nu') onScore(70);
    else if (v.status === 'incorrect') onScore(0);
  };

  return (
    <Card className="p-4 sm:p-5 space-y-3" id={ex.id}>
      <Pill tone="gold">PT → GR · Produção curta</Pill>
      <p className="text-sm font-semibold text-fg">{ex.promptPt}</p>
      <HintsBox hints={ex.hints} />
      <label className="block space-y-1.5">
        <span className="text-[11px] font-semibold text-muted">A sua resposta em grego politónico</span>
        <input
          lang="grc"
          value={text}
          onChange={(e) => { onDraft(e.target.value, revealed); setVerdict(null); }}
          placeholder="Ἐν…"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="w-full rounded-xl border border-line bg-card px-3.5 py-2.5 font-greek text-xl text-fg focus:outline-none focus:ring-2 focus:ring-burgundy/30 dark:focus:ring-gold/40"
        />
      </label>
      <GreekKeyboard value={text} onChange={(next) => { onDraft(next, revealed); setVerdict(null); }} compact hideMarks={false} />

      <div className="flex flex-wrap gap-2">
        <PrimaryButton className="min-h-10 text-xs" disabled={!text.trim()} onClick={check}>
          <Check className="h-4 w-4" /> Verificar resposta
        </PrimaryButton>
        <SecondaryButton className="min-h-10 text-xs" onClick={() => onDraft(text, true)}>
          <Eye className="h-4 w-4" /> Ver forma de referência
        </SecondaryButton>
        {text && <SpeakGreekButton text={text} label="Ouvir a minha resposta" />}
      </div>

      {verdict && verdict.status !== 'empty' && (
        <div className={`rounded-xl border p-3 text-xs leading-relaxed ${
          verdict.status === 'exact' ? 'border-success/50 bg-success-soft/60' : verdict.status === 'incorrect' ? 'border-danger/40 bg-danger-soft/50' : 'border-gold/50 bg-gold/10'
        }`}>
          {verdict.status === 'exact'
            ? <p className="font-semibold text-fg">Correto: <span lang="grc" className="font-greek text-base">{verdict.form}</span> é forma legítima aceite.</p>
            : <p className="text-fg/90">{verdict.message}</p>}
        </div>
      )}

      {revealed && (
        <div className="rounded-xl border border-line bg-card-alt/25 p-3.5 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-fg">Referência: <span lang="grc" className="font-greek text-lg font-bold">{ex.referenceGreek}</span></p>
            <SpeakGreekButton text={ex.referenceGreek} label="Ouvir referência" />
          </div>
          <p className="text-muted">Formas aceites: {ex.acceptedForms.map((f, i) => <span key={f} lang="grc" className="font-greek text-fg">{i > 0 ? ' · ' : ''}{f}</span>)}</p>
          <p className="text-muted leading-relaxed"><GreekRichText text={ex.commentaryPt} /></p>
        </div>
      )}
    </Card>
  );
}

// ─── BLOCO 6C · EXPLICAR-FORMA (TREINO DIDÁTICO) ──────────────────────────────
function ExplainFormCard({
  ex,
  draft,
  onDraft,
  onScore,
}: {
  ex: ExplainFormExercise;
  draft?: DraftValue;
  onDraft: (text: string, revealed?: boolean) => void;
  onScore: (pct: number) => void;
}) {
  const text = draft?.text ?? '';
  const revealed = Boolean(draft?.revealed);
  const [checked, setChecked] = useState<string[]>([]);
  const pct = rubricPct(checked, ex.requiredNotions);

  return (
    <Card className="p-4 sm:p-5 space-y-3" id={ex.id}>
      <Pill tone="burgundy">Explicar-forma · Voz de professor</Pill>
      <p className="text-sm font-semibold text-fg leading-relaxed"><GreekRichText text={ex.promptPt} /></p>
      <Callout title="Pista de estrutura" tone="info">{ex.hintPt}</Callout>
      <textarea
        value={text}
        onChange={(e) => onDraft(e.target.value, revealed)}
        rows={5}
        placeholder="Escreva a sua explicação com regra + exemplo + modo de verificar…"
        className="w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-fg placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-burgundy/30 dark:focus:ring-gold/40"
      />
      {!revealed ? (
        <SecondaryButton className="min-h-10 text-xs" onClick={() => onDraft(text, true)}>
          <Eye className="h-4 w-4" /> Comparar com noções exigidas & resposta-modelo
        </SecondaryButton>
      ) : (
        <div className="space-y-3 pt-2 border-t border-line">
          <p className="text-xs font-bold text-fg">Noções que a sua explicação cobriu:</p>
          {ex.requiredNotions.map((n) => (
            <label key={n.id} className="flex items-start gap-2.5 text-xs text-fg/90 cursor-pointer">
              <input
                type="checkbox"
                checked={checked.includes(n.id)}
                onChange={() => setChecked((p) => (p.includes(n.id) ? p.filter((x) => x !== n.id) : [...p, n.id]))}
                className="mt-0.5 h-4 w-4 accent-burgundy dark:accent-gold"
              />
              <span>{n.labelPt}</span>
            </label>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-36"><ProgressBar value={pct} tone={pct >= 80 ? 'success' : 'gold'} label={`${pct}%`} /></div>
            <PrimaryButton className="min-h-9 px-3 text-xs" onClick={() => onScore(pct)}>Registar {pct}%</PrimaryButton>
          </div>
          <div className="rounded-xl border border-gold/35 bg-gold/[0.07] p-3.5 text-xs leading-relaxed">
            <p className="font-bold text-fg mb-1">Resposta-modelo (não é para decorar palavra por palavra)</p>
            <p className="text-fg/90"><GreekRichText text={ex.modelAnswerPt} /></p>
          </div>
        </div>
      )}
    </Card>
  );
}

export function WorkbookBlockView({
  lesson,
  getDraft,
  onDraft,
  scores,
  onScore,
  onDone,
}: {
  lesson: AcademyLesson;
  getDraft: (kind: AcademyDraftRecord['kind'], itemId: string) => DraftValue | undefined;
  onDraft: (kind: AcademyDraftRecord['kind'], itemId: string, text: string, revealed?: boolean) => void;
  scores: Readonly<Record<string, number>>;
  onScore: (itemId: string, pct: number) => void;
  onDone: () => void;
}) {
  const wb = lesson.blocks.workbook;
  return (
    <div className="space-y-5">
      <Callout title="Workbook · Produção antes da chave" icon={FileText}>
        Traduza primeiro sem consultar; depois revele a rubrica proposicional, assinale apenas o que escreveu realmente e leia as alternativas legítimas e o comentário. Rascunhos ficam no aparelho e entram no Backup v2.
      </Callout>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-fg">A · Grego → Português ({wb.grToPt.length} trechos reais)</h2>
        {wb.grToPt.map((ex) => (
          <GrToPtCard
            key={ex.id}
            ex={ex}
            draft={getDraft('grToPt', ex.id)}
            {...(scores[ex.id] !== undefined ? { savedScore: scores[ex.id] } : {})}
            onDraft={(text, revealed) => onDraft('grToPt', ex.id, text, revealed)}
            onScore={(pct) => onScore(ex.id, pct)}
          />
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-fg">B · Português → Grego ({wb.ptToGr.length} itens)</h2>
        {wb.ptToGr.map((ex) => (
          <PtToGrCard
            key={ex.id}
            ex={ex}
            draft={getDraft('ptToGr', ex.id)}
            onDraft={(text, revealed) => onDraft('ptToGr', ex.id, text, revealed)}
            onScore={(pct) => onScore(ex.id, pct)}
          />
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-fg">C · Explicar a forma a um colega ({wb.explainForm.length} itens)</h2>
        {wb.explainForm.map((ex) => (
          <ExplainFormCard
            key={ex.id}
            ex={ex}
            draft={getDraft('explainForm', ex.id)}
            onDraft={(text, revealed) => onDraft('explainForm', ex.id, text, revealed)}
            onScore={(pct) => onScore(ex.id, pct)}
          />
        ))}
      </div>

      <div className="flex justify-end">
        <PrimaryButton onClick={onDone}>Seguir para Leitura Guiada do NT</PrimaryButton>
      </div>
    </div>
  );
}

// ─── BLOCO 7 · LEITURA GUIADA REAL (LAZY, SEM ALLOWLIST DE 15) ────────────────
function ObservationCard({ task, verse }: { task: GuidedObservationTask; verse: NtVerse }) {
  const candidates = useMemo(() => [...new Set(verse.tokens.map((t) => t.surface.normalize('NFC')))], [verse]);
  const [picked, setPicked] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const expected = useMemo(() => new Set(task.expectedTokens), [task]);
  const pickedSet = new Set(picked);
  const exact = checked && pickedSet.size === expected.size && [...pickedSet].every((x) => expected.has(x));

  return (
    <div className="rounded-xl border border-line p-3.5 space-y-2.5">
      <p className="text-xs font-semibold text-fg">{task.promptPt} <span className="text-muted">({verse.refLabel})</span></p>
      <div className="flex flex-wrap gap-1.5">
        {candidates.map((sf) => {
          const on = picked.includes(sf);
          const showRight = checked && expected.has(sf);
          const showWrong = checked && on && !expected.has(sf);
          return (
            <button
              key={sf}
              type="button"
              disabled={checked}
              aria-pressed={on}
              onClick={() => setPicked((p) => (p.includes(sf) ? p.filter((x) => x !== sf) : [...p, sf]))}
              className={`min-h-8 rounded-lg border px-2 font-greek text-sm ${
                showRight ? 'border-success/60 bg-success-soft text-fg' : showWrong ? 'border-danger/60 bg-danger-soft' : on ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy' : 'border-line text-fg'
              }`}
            >
              {sf}
            </button>
          );
        })}
      </div>
      {!checked ? (
        <SecondaryButton className="min-h-9 text-xs" onClick={() => setChecked(true)}>Conferir observação</SecondaryButton>
      ) : (
        <div className="space-y-1.5 text-xs">
          <p className={`font-bold ${exact ? 'text-success dark:text-emerald-300' : 'text-burgundy dark:text-gold'}`}>{exact ? 'Observação exata.' : 'Compare as formas destacadas.'}</p>
          <p className="text-muted leading-relaxed"><GreekRichText text={task.feedbackPt} /></p>
        </div>
      )}
    </div>
  );
}

export function GuidedReadingBlockView({
  lesson,
  onDone,
}: {
  lesson: AcademyLesson;
  onDone: () => void;
}) {
  const { snapshot, repo } = useProgress();
  const b = lesson.blocks.leitura;
  const [verses, setVerses] = useState<NtVerse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preStudy, setPreStudy] = useState<RareWordSummary[]>([]);
  const [selected, setSelected] = useState<{ token: MorphToken; ref: string } | null>(null);
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => {
    let alive = true;
    void Promise.all(b.verseIds.map((id) => getNativeVerseById(id)))
      .then(async (rows) => {
        const found = rows.filter((v): v is NtVerse => Boolean(v));
        if (!alive) return;
        if (found.length !== b.verseIds.length) {
          setError('Não foi possível carregar todos os versículos desta leitura no repositório local.');
          setVerses(found);
          return;
        }
        setVerses(found);
        const rare = collectChapterRareWords(found, b.rareWordThresholdFreq, { limit: 18 });
        const enriched = await Promise.all(
          rare.map(async (r) => {
            const lex = await getNativeLexiconEntry(r.strongs);
            return lex && (lex.curated || hasReaderGlossPt(r.strongs)) ? { ...r, glossPt: lex.glossPt } : r;
          }),
        );
        if (alive) setPreStudy(enriched);
      })
      .catch((e: unknown) => { if (alive) setError(e instanceof Error ? e.message : 'Falha ao abrir leitura.'); });
    return () => { alive = false; };
  }, [b.verseIds, b.rareWordThresholdFreq]);

  const addPreStudy = async () => {
    for (const r of preStudy) {
      await repo.addWordToSrs({
        lemma: r.lemma, strongs: r.strongs, glossPt: r.glossPt, lexiconDef: r.glossPt,
        pos: r.pos, freqNT: r.freqNT, surface: r.sampleSurface, exampleRef: r.verseIds[0] ?? 'SBLGNT',
      });
    }
    setNoteSaved(true);
  };

  return (
    <div className="space-y-4">
      <Callout title="Leitura guiada · sem teto de 15 versículos" icon={ScrollText}>
        Os versículos desta lição são carregados sob procura do corpus local, com apoio de leitura e análise.
      </Callout>

      {error && <p role="alert" className="text-xs font-semibold text-danger">{error}</p>}
      {!verses && !error && <p role="status" className="py-8 text-center text-sm text-muted">A abrir os versículos da lição no corpus local…</p>}

      {verses && (
        <>
          <Card className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-fg">Pré-estudo de palavras &lt;{b.rareWordThresholdFreq}× no trecho</h2>
                <p className="text-xs text-muted">Olhe para elas 60 segundos antes da leitura corrida; não tente decorar tudo hoje.</p>
              </div>
              {preStudy.length > 0 && (
                <SecondaryButton className="min-h-9 text-xs" disabled={noteSaved} onClick={() => void addPreStudy()}>
                  <BookmarkPlus className="h-4 w-4" /> {noteSaved ? 'Enviadas ao SM-2' : 'Enviar raras ao SM-2'}
                </SecondaryButton>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {preStudy.map((r) => (
                <div key={r.strongs} className="rounded-lg border border-line px-2.5 py-1.5 text-xs">
                  <span lang="grc" className="font-greek font-bold text-fg mr-1.5">{r.lemma}</span>{' '}
                  <span className="text-fg/85">{r.glossPt}</span>{' '}
                  <span className="font-mono text-[10px] text-muted">({r.freqNT}× NT · {r.chapterCount}× aqui)</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 sm:p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-fg">1 · Leitura por blocos de sentido</h2>
            <div className="grid gap-2.5">
              {b.chunks.map((ch) => (
                <div key={ch.id} className="rounded-xl border border-line/80 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span lang="grc" className="font-greek text-xl font-bold text-burgundy dark:text-gold">{ch.greek}</span>
                    <div className="flex gap-1.5">
                      <SpeakGreekButton text={ch.greek} label="Normal" />
                      <SpeakGreekButton text={ch.greek} rate={0.7} label="Lento" />
                    </div>
                  </div>
                  <p className="text-xs text-muted">{ch.taskPt}</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-fg">2 · Texto contínuo com Reader seletivo</h2>
            {verses.map((v) => (
              <Card key={v.id} className="p-4 sm:p-5">
                <ReaderVerseFlow
                  verse={v}
                  ctx={{ thresholdFreq: b.rareWordThresholdFreq, srsCards: snapshot.srsCards }}
                  onSelectToken={(token, verse) => setSelected({ token, ref: verse.refLabel })}
                />
              </Card>
            ))}
          </div>

          {selected && (
            <WordStudyPanel token={selected.token} refLabel={selected.ref} onClose={() => setSelected(null)} compact />
          )}

          <div className="space-y-2.5">
            <h2 className="font-display text-lg font-bold text-fg">3 · Olhar filológico no texto</h2>
            {b.observations.map((task) => {
              const v = verses.find((x) => x.id === task.verseId)!;
              return <ObservationCard key={task.id} task={task} verse={v} />;
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              to={lesson.readingTrackHint ? `/leitura?livro=${lesson.readingTrackHint.bookOrder}&cap=${lesson.readingTrackHint.chapter}` : '/leitura'}
              className="min-h-10 inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy dark:text-gold hover:underline"
            >
              Continuar {lesson.readingTrackHint?.label ?? 'a leitura contínua'} na área Leitura <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {b.verseIds[0] && <Link to={`/leitura?verso=${encodeURIComponent(b.verseIds[0])}`} className="min-h-10 inline-flex items-center text-xs font-semibold text-burgundy dark:text-gold underline">Abrir o capítulo do primeiro versículo da lição →</Link>}
            <PrimaryButton onClick={onDone}>Ir à Avaliação Cumulativa</PrimaryButton>
          </div>
        </>
      )}
    </div>
  );
}

// ─── BLOCO 8 · AVALIAÇÃO POR COMPETÊNCIA + REMEDIAÇÃO DIRIGIDA ────────────────
export function AssessmentBlockView({
  lesson,
  record,
  onReview,
  onSubmit,
}: {
  lesson: AcademyLesson;
  record: AcademyLessonRecord;
  onReview: (block: AcademyBlockId, target?: RemediationTarget) => void;
  onSubmit: (
    result: AssessmentResult,
    remediationPassed: ReadonlySet<string>,
    checkAnswers: Readonly<Record<string, number>>,
  ) => Promise<{ xpAwarded: number; completedNow: boolean }>;
}) {
  const b = lesson.blocks.avaliacao;
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [checkAnswers, setCheckAnswers] = useState<Record<string, number>>({});
  const [passedSet, setPassedSet] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [noteMsg, setNoteMsg] = useState<string | null>(null);

  const answeredCount = b.items.filter((i) => answers[i.id] !== undefined).length;
  const allAnswered = answeredCount === b.items.length;

  const persist = async (
    res: AssessmentResult,
    passed: ReadonlySet<string>,
    checks: Readonly<Record<string, number>>,
  ) => {
    setSaving(true);
    const r = await onSubmit(res, passed, checks);
    if (canCompleteAcademyLesson(res, passed)) {
      setMsg(
        `Lição concluída com domínio: ${res.pct}% global e todas as competências ≥${b.competencyMasteryPct}%.${
          r.xpAwarded > 0 ? ` +${r.xpAwarded} XP registados.` : ' Recorde e domínio atualizados sem duplicar XP.'
        }`,
      );
    } else if (!res.passed) {
      setMsg(`Obtém ${res.pct}% (mínimo global ${b.passPct}%). Reveja as armadilhas indicadas abaixo e faça nova ronda focada nas lacunas.`);
    } else {
      setMsg(`${res.pct}% global. Falta apenas confirmar o(s) check(s) de remediação das competências assinaladas para fechar o domínio.`);
    }
    setSaving(false);
  };

  const grade = () => {
    const res = scoreAssessment(lesson, answers);
    setResult(res);
    void persist(res, new Set(), {});
  };

  const answerCheck = (competencyId: string, checkId: string, optionIdx: number, correctIdx: number) => {
    const nextChecks = { ...checkAnswers, [checkId]: optionIdx };
    setCheckAnswers(nextChecks);
    const nextPassed = new Set(passedSet);
    if (optionIdx === correctIdx) nextPassed.add(competencyId);
    else nextPassed.delete(competencyId);
    setPassedSet(nextPassed);
    if (result) void persist(result, nextPassed, nextChecks);
  };

  const retryMissed = () => {
    if (!result) return;
    const missed = new Set(result.byCompetency.flatMap((c) => c.missedItemIds));
    const kept = Object.fromEntries(Object.entries(answers).filter(([id]) => !missed.has(id)));
    setAnswers(kept);
    setResult(null);
    setCheckAnswers({});
    setPassedSet(new Set());
    setMsg('Nova ronda: responda apenas aos itens que falharam depois de rever as armadilhas.');
  };

  const saveSummaryNote = async () => {
    const lines = Object.entries(record.competencyScores).map(([cid, s]) => `- ${COMPETENCY_MAP.get(cid)?.title ?? cid}: ${s.pct}%`);
    const watch = lesson.summaryWatchPt
      ?? lesson.blocks.exposicao.traps.slice(0, 3).map((t) => `${t.wrong} → ${t.right}`).join('; ');
    await academyRepository.saveNotebookEntry({
      entryId: `lesson-${lesson.id}-sintese`,
      lessonId: lesson.id,
      refId: lesson.blocks.leitura.verseIds[0] ?? 'JHN.1.1',
      title: `Síntese · ${lesson.code}`,
      bodyPt: `${lesson.title}\nMelhor resultado: ${record.bestOverallPct}%.\n${lines.join('\n')}\n\nPontos a vigiar: ${watch}.`,
      tags: [lesson.courseId, 'síntese', 'voz-alta'],
    });
    setNoteMsg('Síntese guardada no Caderno da Bancada.');
  };

  const finished = result ? canCompleteAcademyLesson(result, passedSet) : record.completed;
  const nextLesson = getAdjacentAcademyLesson(ACADEMY_LESSONS, lesson.id, 1);

  return (
    <div className="space-y-4">
      <Card className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-fg">Avaliação cumulativa por competência</h2>
            <p className="text-xs text-muted mt-0.5">
              {b.items.length} itens · mínimo global {b.passPct}% · domínio por competência ≥{b.competencyMasteryPct}% (com check dirigido se necessário).
            </p>
          </div>
          {record.completed && <Pill tone="success"><CheckCircle2 className="h-3 w-3" /> Melhor: {record.bestOverallPct}%</Pill>}
        </div>
        <ProgressBar value={Math.round((answeredCount / b.items.length) * 100)} label={`${answeredCount}/${b.items.length} respondidos`} />
        {record.attempts > 0 && !result && (
          <p className="text-xs text-muted">Tentativas registadas: {record.attempts} · último resultado: {record.lastOverallPct}%.</p>
        )}
      </Card>

      {b.items.map((item, idx) => {
        const chosen = answers[item.id];
        const showFb = Boolean(result && chosen !== undefined);
        const ok = showFb && chosen === item.correctIndex;
        return (
          <Card key={item.id} className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-muted">Questão {idx + 1}/{b.items.length}</span>
              <Pill tone="neutral" className="max-w-full break-words !whitespace-normal">{COMPETENCY_MAP.get(item.competencyId)?.title ?? item.competencyId}</Pill>
            </div>
            {item.greekPrompt && <p lang="grc" className="font-greek text-xl font-bold text-burgundy dark:text-gold">{item.greekPrompt}</p>}
            <p className="text-sm font-semibold text-fg"><GreekRichText text={item.promptPt} /></p>
            <div className="grid gap-2">
              {item.options.map((opt, oi) => {
                const isChosen = chosen === oi;
                const cls = showFb
                  ? oi === item.correctIndex
                    ? 'border-success/60 bg-success-soft text-fg'
                    : isChosen
                      ? 'border-danger/60 bg-danger-soft text-fg'
                      : 'border-line/70 text-muted'
                  : isChosen
                    ? 'border-burgundy bg-burgundy/[0.07] dark:border-gold dark:bg-gold/10 text-fg font-semibold'
                    : 'border-line hover:bg-elevated text-fg';
                return (
                  <button
                    key={oi}
                    type="button"
                    data-testid={`assessment-${item.id}-opt-${oi}`}
                    disabled={showFb}
                    onClick={() => setAnswers((p) => ({ ...p, [item.id]: oi }))}
                    className={`min-h-11 rounded-xl border px-3.5 py-2.5 text-left text-sm leading-snug ${cls}`}
                  >
                    <GreekRichText text={opt} />
                  </button>
                );
              })}
            </div>
            {showFb && (
              <p className={`text-xs leading-relaxed ${ok ? 'text-success dark:text-emerald-300' : 'text-fg/85'}`}>
                <strong>{ok ? 'Correto. ' : 'Reveja: '}</strong><GreekRichText text={item.feedbackPt} />
              </p>
            )}
          </Card>
        );
      })}

      {!result && (
        <div className="flex flex-wrap items-center gap-2">
          <PrimaryButton disabled={!allAnswered || saving} onClick={grade}>
            <Target className="h-4 w-4" /> Corrigir avaliação ({answeredCount}/{b.items.length})
          </PrimaryButton>
          {record.completed && (
            <SecondaryButton disabled={saving} onClick={() => void saveSummaryNote()}>
              <BookOpen className="h-4 w-4" /> Guardar síntese no Caderno
            </SecondaryButton>
          )}
        </div>
      )}

      {result && (
        <Card className="p-5 space-y-4" data-testid="academy-assessment-result">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={finished ? 'success' : result.passed ? 'gold' : 'danger'}>
              {result.correct}/{result.total} · {result.pct}%
            </Pill>
            <Pill tone={finished ? 'success' : 'neutral'}>{finished ? 'Domínio da lição validado' : 'Remediação dirigida necessária'}</Pill>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {result.byCompetency.map((c) => {
              const remedOk = c.mastered || passedSet.has(c.competencyId);
              return (
                <div key={c.competencyId} className="rounded-xl border border-line p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-fg">{COMPETENCY_MAP.get(c.competencyId)?.title ?? c.competencyId}</p>
                    <Pill tone={remedOk ? 'success' : 'danger'}>{remedOk ? '≥80% ✓' : `${c.pct}%`}</Pill>
                  </div>
                  <ProgressBar value={remedOk ? Math.max(80, c.pct) : c.pct} tone={remedOk ? 'success' : 'burgundy'} />
                  <p className="text-[11px] text-muted">{c.correct}/{c.total} na ronda{!c.mastered && remedOk ? ' + check de remediação aprovado' : ''}</p>
                </div>
              );
            })}
          </div>

          {result.needsRemediation.length > 0 && !finished && (
            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-fg flex items-center gap-2"><TriangleAlert className="h-4 w-4 text-burgundy dark:text-gold" /> Plano de remediação dirigido</h3>
              {result.needsRemediation.map((r) => {
                const check = r.check;
                const target = check?.remediation ?? r.items[0]!.remediation;
                return (
                  <div key={r.competencyId} className="rounded-xl border border-gold/45 bg-gold/[0.06] p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-fg">{COMPETENCY_MAP.get(r.competencyId)?.title ?? r.competencyId}</p>
                      <SecondaryButton className="min-h-8 px-2.5 text-[11px]" onClick={() => onReview(target.block, target)}>
                        Rever no bloco «{target.block}»
                      </SecondaryButton>
                    </div>
                    <p className="text-xs text-fg/85">{target.actionPt}</p>
                    {check && (
                      <div className="pt-2 border-t border-gold/25 space-y-2">
                        <p className="text-xs font-semibold text-fg">{check.promptPt}</p>
                        <div className="grid gap-1.5 sm:grid-cols-2">
                          {check.options.map((opt, oi) => {
                            const chosen = checkAnswers[check.id];
                            const answered = chosen !== undefined;
                            const isRight = oi === check.correctIndex;
                            return (
                              <button
                                key={oi}
                                type="button"
                                data-testid={`check-${check.id}-opt-${oi}`}
                                disabled={answered}
                                onClick={() => answerCheck(r.competencyId, check.id, oi, check.correctIndex)}
                                className={`min-h-10 rounded-lg border px-3 py-2 text-left text-xs ${
                                  answered
                                    ? isRight
                                      ? 'border-success/60 bg-success-soft text-fg'
                                      : chosen === oi
                                        ? 'border-danger/60 bg-danger-soft text-fg'
                                        : 'border-line/70 text-muted'
                                    : 'border-line hover:bg-elevated text-fg'
                                }`}
                              >
                                <GreekRichText text={opt} />
                              </button>
                            );
                          })}
                        </div>
                        {checkAnswers[check.id] !== undefined && (
                          <p className="text-[11px] text-muted">{check.feedbackPt}{!passedSet.has(r.competencyId) ? ' Reveja a armadilha e tente uma nova ronda abaixo.' : ''}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {msg && <p role="status" className="text-xs font-semibold text-fg leading-relaxed">{msg}</p>}
          {noteMsg && <p role="status" className="text-xs font-semibold text-success dark:text-emerald-300">{noteMsg}</p>}

          <div className="flex flex-wrap gap-2">
            {!finished && (
              <PrimaryButton disabled={saving} onClick={retryMissed}>
                <RotateCcw className="h-4 w-4" /> Nova ronda nos itens falhados
              </PrimaryButton>
            )}
            {finished && (
              <>
                <SecondaryButton onClick={() => void saveSummaryNote()}>
                  <BookOpen className="h-4 w-4" /> Guardar síntese no Caderno
                </SecondaryButton>
                {nextLesson ? (
                  <Link
                    to={`/academia/${nextLesson.id}/objetivos`}
                    data-testid="academy-next-lesson-link"
                    className="min-h-11 inline-flex items-center gap-1.5 rounded-xl bg-burgundy text-parchment dark:bg-gold dark:text-navy px-4 text-sm font-semibold"
                  >
                    Próxima lição · {nextLesson.code} <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link to="/academia" className="min-h-11 inline-flex items-center gap-1.5 rounded-xl bg-burgundy text-parchment dark:bg-gold dark:text-navy px-4 text-sm font-semibold">
                    Voltar à Academia <Sparkles className="h-4 w-4" />
                  </Link>
                )}
                {nextLesson && (
                  <Link to="/academia" className="min-h-11 inline-flex items-center gap-1.5 rounded-xl border border-line px-4 text-xs font-semibold text-muted hover:text-fg">
                    Ver trilho na Academia
                  </Link>
                )}
              </>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
