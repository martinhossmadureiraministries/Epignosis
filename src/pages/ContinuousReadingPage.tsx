import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  BookmarkPlus,
  ChevronLeft,
  ChevronRight,
  Eye,
  Languages,
  Minus,
  NotebookPen,
  Plus,
  Route,
  Sparkles,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import {
  ReaderVerseFlow,
  type ReaderDisplayMode,
} from '../components/academy/ReaderVerseFlow';
import { WordStudyPanel } from '../components/study/WordStudyPanel';
import { OnlineHumanReading } from '../components/voice/OnlineHumanReading';
import {
  Callout,
  Card,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SegmentedControl,
} from '../components/ui/primitives';
import { stepReaderScale, useSettings } from '../contexts/SettingsContext';
import { ACADEMY_LESSONS } from '../data/academy';
import { LONG_PERIODS } from '../data/academy/bancadaData';
import { hasReaderGlossPt } from '../data/readerGlossPt';
import { getBookByCode, getBookByOrder, NT_BOOK_CATALOG } from '../data/ntBooks';
import { getNativeChapter, getNativeLexiconEntry } from '../db/nativeCorpusRepository';
import { useProgress } from '../hooks/useProgress';
import { getAcademyLessonsForChapter } from '../lib/academy/curriculumProgress';
import { collectChapterRareWords, type RareWordSummary } from '../lib/academy/reader';
import type { ReaderProfile } from '../lib/academy/records';
import type { MorphToken } from '../lib/morphGntParser';
import { academyRepository } from '../repositories/academyRepository';

type Stage = ReaderProfile['stage'];

const STAGE_OPTIONS: ReadonlyArray<{ value: Stage; label: string; threshold: 30 | 20 | 12; desc: string }> = [
  { value: 'year1', label: 'Ano 1 · <30×', threshold: 30, desc: 'Glosa <30× no NT ou lema ainda não dominado no SM-2.' },
  { value: 'sem3', label: 'Sem. 3 · <20×', threshold: 20, desc: 'Menos apoio para 1 João inteiro e Marcos 1–8.' },
  { value: 'sem4a', label: 'Sem. 4 · <12×', threshold: 12, desc: 'Paulo e Marcos 9–16 só com palavras raras/não dominadas.' },
  { value: 'sem4b', label: 'Sem. 4+ · Puro', threshold: 12, desc: 'Entra em grego puro; glosa e morfologia só sob o seu toque.' },
];

const TRACK_BOOKS = [
  { order: 62, label: '1 João', hint: 'Recomendado agora' },
  { order: 41, label: 'Marcos', hint: 'Narrativa · καί / εὐθύς' },
  { order: 50, label: 'Filipenses', hint: 'Sem. 4 · Fp 2:5–11' },
  { order: 48, label: 'Gálatas', hint: 'Sem. 4 · argumentação' },
  { order: 45, label: 'Romanos', hint: 'Sem. 4 · Rm 5 & 8' },
];

function parseVerseParam(verso: string | null): { bookOrder: number; chapter: number } | null {
  if (!verso) return null;
  const [code, ch] = verso.split('.');
  const book = getBookByCode(code ?? '');
  const chapter = Number(ch);
  return book && chapter >= 1 ? { bookOrder: book.order, chapter: Math.min(chapter, book.chapters) } : null;
}

export default function ContinuousReadingPage() {
  const { snapshot, repo } = useProgress();
  const { settings, updateSetting } = useSettings();
  const [params, setParams] = useSearchParams();

  const initialSel = useMemo(
    () => {
      const byVerse = parseVerseParam(params.get('verso'));
      if (byVerse) return byVerse;
      const order = Number(params.get('livro'));
      const book = getBookByOrder(order);
      if (!book) return null;
      const ch = Number(params.get('cap') || 1);
      return { bookOrder: book.order, chapter: ch >= 1 ? Math.min(ch, book.chapters) : 1 };
    },
    [params],
  );

  const [restoredSelection, setRestoredSelection] = useState<{ bookOrder: number; chapter: number } | null>(null);
  const selection = initialSel ?? restoredSelection;
  const selectionKey = selection ? `${selection.bookOrder}:${selection.chapter}` : null;
  const [stage, setStage] = useState<Stage>('year1');
  const [mode, setMode] = useState<ReaderDisplayMode>('reader_auto');
  const [showPt, setShowPt] = useState(false);
  const [unassisted, setUnassisted] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const draft = selectionKey ? drafts[selectionKey] ?? '' : '';
  const [preStudyOpen, setPreStudyOpen] = useState(true);
  const [sentRare, setSentRare] = useState(false);

  const [verses, setVerses] = useState<Awaited<ReturnType<typeof getNativeChapter>> | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const chapterReady = Boolean(selectionKey && loadedKey === selectionKey && verses && verses.length > 0);
  const activeVerses = chapterReady ? verses : null;
  const [rareWords, setRareWords] = useState<RareWordSummary[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<{ token: MorphToken; ref: string } | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteMsg, setNoteMsg] = useState<string | null>(null);

  const stageDef = STAGE_OPTIONS.find((s) => s.value === stage) ?? STAGE_OPTIONS[0]!;
  const thresholdFreq = stageDef.threshold;
  const book = selection ? getBookByOrder(selection.bookOrder) : undefined;
  const academyLinks = selection ? getAcademyLessonsForChapter(ACADEMY_LESSONS, selection.bookOrder, selection.chapter) : [];

  // Arranque: restaura o ponto de leitura guardado quando não há parâmetro explícito no URL.
  useEffect(() => {
    if (initialSel) return;
    let alive = true;
    void academyRepository.getReaderProfile().then((p) => {
      if (!alive) return;
      const b = getBookByOrder(p.trackBookOrder) ?? getBookByOrder(62)!;
      setRestoredSelection({ bookOrder: b.order, chapter: Math.max(1, Math.min(p.trackChapter, b.chapters)) });
      setStage(p.stage);
      if (p.stage === 'sem4b') setMode('pure');
    });
    return () => { alive = false; };
  }, [initialSel]);

  // Carregamento lazy do capítulo completo (sem allowlist) + enriquecimento PT das palavras raras.
  useEffect(() => {
    if (!selection) return;
    let alive = true;
    const reqKey = `${selection.bookOrder}:${selection.chapter}`;
    void getNativeChapter(selection.bookOrder, selection.chapter)
      .then(async (rows) => {
        if (!rows.length) throw new Error('Capítulo vazio no repositório local.');
        const rare = collectChapterRareWords(rows, thresholdFreq, { limit: 24 });
        const top = await Promise.all(
          rare.slice(0, 12).map(async (r) => {
            const lex = await getNativeLexiconEntry(r.strongs);
            return lex && (lex.curated || hasReaderGlossPt(r.strongs)) ? { ...r, glossPt: lex.glossPt } : r;
          }),
        );
        const enriched = [...top, ...rare.slice(12)];
        if (!alive) return;
        setVerses(rows);
        setLoadedKey(reqKey);
        setRareWords(enriched);
        setLoadError(null);
        setSentRare(false);
        setSelected(null);
        setNoteOpen(false);
        setNoteMsg(null);
      })
      .catch((e: unknown) => {
        if (!alive) return;
        setVerses([]);
        setLoadError(e instanceof Error ? e.message : 'Falha ao carregar capítulo.');
      });
    return () => { alive = false; };
  }, [selection, thresholdFreq]);

  const persistPosition = (next: { bookOrder: number; chapter: number }, nextStage = stage) => {
    const def = STAGE_OPTIONS.find((s) => s.value === nextStage) ?? STAGE_OPTIONS[0]!;
    void academyRepository.saveReaderProfile({
      stage: nextStage,
      thresholdFreq: def.threshold,
      trackBookOrder: next.bookOrder,
      trackChapter: next.chapter,
    });
  };

  const selectPlace = (bookOrder: number, chapter: number) => {
    const b = getBookByOrder(bookOrder);
    if (!b) return;
    const safeCh = Math.max(1, Math.min(chapter, b.chapters));
    const next = { bookOrder: b.order, chapter: safeCh };
    setVerses(null);
    setLoadedKey(null);
    setRestoredSelection(next);
    setParams({ livro: String(b.order), cap: String(safeCh) }, { replace: true });
    persistPosition(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectStage = (nextStage: Stage) => {
    setStage(nextStage);
    setMode(nextStage === 'sem4b' ? 'pure' : 'reader_auto');
    if (selection) persistPosition(selection, nextStage);
  };

  const sendRareToSrs = async () => {
    for (const r of rareWords) {
      await repo.addWordToSrs({
        lemma: r.lemma,
        strongs: r.strongs,
        glossPt: r.glossPt,
        lexiconDef: r.glossPt,
        pos: r.pos,
        freqNT: r.freqNT,
        surface: r.sampleSurface,
        exampleRef: r.verseIds[0] ?? 'SBLGNT',
      });
    }
    setSentRare(true);
  };

  const saveChapterNote = async () => {
    if (!selection || !book || !noteText.trim()) return;
    const chapterLabel = `${book.name} ${selection.chapter}`;
    await academyRepository.saveNotebookEntry({
      entryId: `reading-${book.code}-${selection.chapter}`,
      refId: `${book.code}.${selection.chapter}.1`,
      title: `Leitura · ${chapterLabel}`,
      bodyPt: noteText.trim(),
      tags: ['leitura', book.abbr, `etapa-${stage}`],
    });
    setNoteMsg(`Nota de ${chapterLabel} guardada na Bancada.`);
    setNoteText('');
    setNoteOpen(false);
  };

  const glossedCount = useMemo(() => {
    if (!activeVerses || unassisted || mode === 'pure') return 0;
    return activeVerses.reduce((sum, v) => sum + v.tokens.filter((t) => {
      if (mode === 'all_glosses') return true;
      const card = t.strongs ? snapshot.srsCards[t.strongs] : undefined;
      const mastered = Boolean(card?.lastReviewed && card.repetitions >= 3 && card.interval >= 7);
      return (t.freqNT > 0 && t.freqNT < thresholdFreq) || !mastered;
    }).length, 0);
  }, [activeVerses, mode, unassisted, snapshot.srsCards, thresholdFreq]);

  const totalTokens = useMemo(() => activeVerses?.reduce((s, v) => s + v.tokens.length, 0) ?? 0, [activeVerses]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Leitura extensiva & intensiva · NT completo sob procura"
        title="Leitura Contínua"
        subtitle="Trilha 1 João → Marcos → Fp · Gl · Rm → períodos longos, com Reader's Edition por etapa: só recebe glosa quem é raro no NT ou ainda não está dominado no seu SM-2."
        right={
          <div className="flex items-center gap-1.5">
            <SecondaryButton
              className="min-h-9 px-2.5"
              aria-label="Diminuir letra grega"
              disabled={settings.readerFontScale === 'compact'}
              onClick={() => void updateSetting('readerFontScale', stepReaderScale(settings.readerFontScale, -1))}
            >
              <Minus className="h-4 w-4" /> Aα
            </SecondaryButton>
            <SecondaryButton
              className="min-h-9 px-2.5"
              aria-label="Aumentar letra grega"
              disabled={settings.readerFontScale === 'xlarge'}
              onClick={() => void updateSetting('readerFontScale', stepReaderScale(settings.readerFontScale, 1))}
            >
              Aα <Plus className="h-4 w-4" />
            </SecondaryButton>
          </div>
        }
      />

      {/* Trilha recomendada + seletor de qualquer livro do NT */}
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5"><Route className="h-4 w-4 text-burgundy dark:text-gold" /> Trilha de leitura</p>
          <Link to="/bancada/periodos" className="text-xs font-semibold text-burgundy dark:text-gold hover:underline min-h-8 inline-flex items-center">
            Períodos longos (Ef 1 · Fp 2 · Rm 5 & 8 · Hb 1) →
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {TRACK_BOOKS.map((tb) => {
            const active = selection?.bookOrder === tb.order;
            const info = getBookByOrder(tb.order)!;
            return (
              <button
                key={tb.order}
                type="button"
                onClick={() => selectPlace(tb.order, active ? selection.chapter : 1)}
                className={`min-h-10 rounded-xl border px-3 py-1.5 text-left transition-colors ${
                  active ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy' : 'border-line hover:border-burgundy/40 text-fg'
                }`}
              >
                <span className="block text-xs font-bold">{tb.label}</span>
                <span className={`block text-[10px] ${active ? 'opacity-80' : 'text-muted'}`}>{info.chapters} caps. · {tb.hint}</span>
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_130px_auto] gap-2 pt-2 border-t border-line/70">
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-muted">Ou qualquer livro do NT (27)</span>
            <select
              value={selection?.bookOrder ?? 62}
              onChange={(e) => selectPlace(Number(e.target.value), 1)}
              className="w-full min-h-11 rounded-xl border border-line bg-card px-3 text-sm text-fg"
            >
              {NT_BOOK_CATALOG.map((b) => <option key={b.order} value={b.order}>{b.name}</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-muted">Capítulo</span>
            <select
              value={selection?.chapter ?? 1}
              onChange={(e) => selectPlace(selection?.bookOrder ?? 62, Number(e.target.value))}
              className="w-full min-h-11 rounded-xl border border-line bg-card px-3 text-sm text-fg"
            >
              {Array.from({ length: book?.chapters ?? 5 }, (_, i) => i + 1).map((c) => <option key={c} value={c}>Cap. {c}</option>)}
            </select>
          </label>
          <div className="flex items-end gap-1.5">
            <SecondaryButton
              className="min-h-11 px-3"
              disabled={!selection || selection.chapter <= 1}
              onClick={() => selection && selectPlace(selection.bookOrder, selection.chapter - 1)}
              aria-label="Capítulo anterior"
            >
              <ChevronLeft className="h-4 w-4" /> Ant.
            </SecondaryButton>
            <SecondaryButton
              className="min-h-11 px-3"
              disabled={!selection || !book || selection.chapter >= book.chapters}
              onClick={() => selection && selectPlace(selection.bookOrder, selection.chapter + 1)}
              aria-label="Capítulo seguinte"
            >
              Seg. <ChevronRight className="h-4 w-4" />
            </SecondaryButton>
          </div>
        </div>
      </Card>

      {selection && book && (
        <OnlineHumanReading
          key={selectionKey}
          bookOrder={selection.bookOrder}
          chapter={selection.chapter}
          bookName={book.name}
        />
      )}

      <Card className="p-4 sm:p-5 space-y-3" data-testid="unassisted-panel">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-fg">Prática de leitura sem apoio</h2>
            <p className="text-xs text-muted">Leia e traduza primeiro; depois volte aos apoios para comparar. Não é uma prova nem mede domínio automaticamente.</p>
          </div>
          <SecondaryButton
            className="min-h-10 text-xs"
            aria-pressed={unassisted}
            onClick={() => { setUnassisted((v) => !v); setSelected(null); setNoteOpen(false); }}
          >{unassisted ? 'Terminar leitura sem apoio' : 'Começar leitura sem apoio'}</SecondaryButton>
        </div>
        {(unassisted || draft) && (
          <div className="space-y-1.5">
            <label htmlFor="unassisted-draft" className="block text-xs font-semibold text-fg">Rascunho livre · {book ? `${book.name} ${selection?.chapter}` : 'capítulo'}</label>
            <textarea id="unassisted-draft" value={draft} onChange={(e) => { if (selectionKey) setDrafts((old) => ({ ...old, [selectionKey]: e.target.value })); }} rows={4}
              placeholder="Escreva a sua tradução ou resumo antes de consultar os apoios."
              className="w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-fg" />
            <p className="text-xs text-muted">Rascunho temporário por capítulo: copie-o para guardar. É apagado ao sair da leitura ou recarregar a página.</p>
          </div>
        )}
        {unassisted && <p role="status" className="text-xs text-muted">Sem glossas, tradução, pré-estudo ou análise ao toque. O áudio continua disponível. Termine para voltar a consultar os apoios.</p>}
      </Card>

      {/* Etapa de Reader + modo de exibição */}
      {!unassisted && <Card className="p-4 sm:p-5 space-y-3">
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="space-y-2 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">Etapa do Reader</span>
            <SegmentedControl
              value={stage}
              onChange={selectStage}
              ariaLabel="Etapa do Reader's Edition"
              size="sm"
              scrollable
              options={STAGE_OPTIONS.map((s) => ({ value: s.value, label: s.label }))}
            />
            <p className="text-xs text-muted">{stageDef.desc}</p>
          </div>
          <div className="space-y-2 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">Apoio visível neste capítulo</span>
            <SegmentedControl
              value={mode}
              onChange={setMode}
              ariaLabel="Modo de glossas"
              size="sm"
              scrollable
              options={[
                { value: 'reader_auto', label: 'Reader seletivo' },
                { value: 'all_glosses', label: 'Todas as glossas' },
                { value: 'pure', label: 'Grego puro' },
              ]}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span>{totalTokens} formas · <strong className="text-fg">{glossedCount}</strong> com glosa visível</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer min-h-8">
                <input type="checkbox" checked={showPt} onChange={(e) => setShowPt(e.target.checked)} className="h-4 w-4 accent-burgundy dark:accent-gold" />
                Mostrar Almeida sob cada versículo
              </label>
            </div>
          </div>
        </div>
      </Card>}

      {loadError && !chapterReady && <Callout title="Não foi possível abrir este capítulo" tone="burgundy">{loadError}</Callout>}
      {!chapterReady && !loadError && (
        <div role="status"><Card className="p-8 text-center text-sm text-muted">A abrir {book ? `${book.name} ${selection?.chapter}` : 'o seu ponto de leitura'}…</Card></div>
      )}

      {chapterReady && activeVerses && book && selection && (
        <>
          {/* Pré-estudo de palavras raras do capítulo */}
          {!unassisted && <Card className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button type="button" aria-expanded={preStudyOpen} onClick={() => setPreStudyOpen((v) => !v)} className="min-h-9 flex items-center gap-2 text-left">
                <Sparkles className="h-4 w-4 text-burgundy dark:text-gold" />
                <span className="font-display text-lg font-bold text-fg">Pré-estudo · {rareWords.length} lemas &lt;{thresholdFreq}× neste capítulo</span>
              </button>
              <div className="flex items-center gap-2">
                {rareWords.length > 0 && (
                  <SecondaryButton className="min-h-9 text-xs" disabled={sentRare} onClick={() => void sendRareToSrs()}>
                    <BookmarkPlus className="h-4 w-4" /> {sentRare ? 'Na fila SM-2' : 'Enviar raros ao SM-2'}
                  </SecondaryButton>
                )}
              </div>
            </div>
            {preStudyOpen && (
              rareWords.length === 0 ? (
                <p className="text-xs text-muted">Nenhum lema abaixo de {thresholdFreq}× neste capítulo — excelente trecho para leitura em voz alta contínua.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {rareWords.map((r) => (
                    <div key={r.strongs} className="rounded-lg border border-line px-2.5 py-1.5 text-xs">
                      <span lang="grc" className="font-greek font-bold text-burgundy dark:text-gold mr-1.5">{r.lemma}</span>{' '}
                      <span className="text-fg">{r.glossPt}</span>{' '}
                      <span className="font-mono text-[10px] text-muted">({r.freqNT}× NT · {r.chapterCount}× cap.)</span>
                    </div>
                  ))}
                </div>
              )
            )}
          </Card>}

          {/* Fluxo de leitura */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-fg">{book.name} {selection.chapter} <span className="text-sm font-normal text-muted">· SBLGNT · {activeVerses.length} versículos</span></h2>
              <div className="flex items-center gap-2">
                {noteMsg && <span role="status" className="text-xs font-semibold text-success dark:text-emerald-300">{noteMsg}</span>}
                {!unassisted && <SecondaryButton className="min-h-9 text-xs" onClick={() => setNoteOpen((v) => !v)}>
                  <NotebookPen className="h-4 w-4" /> Nota exegética do capítulo
                </SecondaryButton>}
              </div>
            </div>

            {!unassisted && noteOpen && (
              <Card className="p-4 space-y-2.5">
                <label className="block text-xs font-semibold text-fg">Observações de {book.name} {selection.chapter} (formas difíceis, conectivos, dúvidas de tradução)</label>
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  rows={3}
                  placeholder="Ex.: reparar na alternância φῶς / σκοτία e no perf. ἀκηκόαμεν…"
                  className="w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-fg"
                />
                <div className="flex gap-2">
                  <PrimaryButton className="min-h-9 text-xs" disabled={!noteText.trim()} onClick={() => void saveChapterNote()}>
                    <BookMarked className="h-4 w-4" /> Guardar no Caderno da Bancada
                  </PrimaryButton>
                  <Link to="/bancada/caderno" className="min-h-9 inline-flex items-center text-xs font-semibold text-muted hover:text-fg px-2">Abrir Caderno →</Link>
                </div>
              </Card>
            )}

            <Card className="p-4 sm:p-6 space-y-6 divide-y divide-line/60">
              {activeVerses.map((v) => (
                <div key={v.id} className="pt-5 first:pt-0 space-y-3">
                  <ReaderVerseFlow
                    verse={v}
                    ctx={{ thresholdFreq, srsCards: snapshot.srsCards }}
                    mode={mode}
                    unassisted={unassisted}
                    onSelectToken={(token, verse) => setSelected({ token, ref: verse.refLabel })}
                  />
                  {!unassisted && showPt && (
                    <p data-testid="reader-translation" className="text-xs text-muted leading-relaxed pl-3 border-l-2 border-gold/40">
                      <strong className="text-fg/80">{v.verse}.</strong> {v.almeidaPt}
                    </p>
                  )}
                </div>
              ))}
            </Card>

            {!unassisted && selected && (
              <div className="sticky bottom-20 md:bottom-4 z-10">
                <WordStudyPanel token={selected.token} refLabel={selected.ref} compact onClose={() => setSelected(null)} />
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <SecondaryButton className="min-h-10 text-xs" disabled={selection.chapter <= 1} onClick={() => selectPlace(selection.bookOrder, selection.chapter - 1)}>
                <ChevronLeft className="h-4 w-4" /> {book.abbr} {selection.chapter - 1}
              </SecondaryButton>
              {selection.chapter < book.chapters ? (
                <PrimaryButton className="min-h-10 text-xs" onClick={() => selectPlace(selection.bookOrder, selection.chapter + 1)}>
                  Seguir para {book.abbr} {selection.chapter + 1} <ChevronRight className="h-4 w-4" />
                </PrimaryButton>
              ) : (
                <Link to="/leitura" className="text-xs text-muted inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> Fim de {book.name}</Link>
              )}
            </div>
          </div>

          {academyLinks.length > 0 && (
            <Callout
              title={
                academyLinks.length > 2
                  ? `Ligado à Academia · ${academyLinks.length} lições (${academyLinks[0]!.lesson.code} – ${academyLinks[academyLinks.length - 1]!.lesson.code})`
                  : `Ligado à Academia · ${academyLinks.map((x) => x.lesson.code).join(' · ')}`
              }
              icon={Languages}
            >
              Este capítulo liga-se à Leitura Guiada de{' '}
              {academyLinks.map((x, i) => (
                <span key={x.lesson.id}>
                  {i > 0 ? (i === academyLinks.length - 1 ? ' e ' : ', ') : ''}
                  <Link
                    to={`/academia/${x.lesson.id}/leitura`}
                    data-testid={`reader-academy-link-${x.lesson.id}`}
                    className="font-bold underline"
                  >
                    {x.lesson.code}{x.spanLabel ? ` (${x.spanLabel})` : ''}
                  </Link>
                </span>
              ))}
              . Depois de ler por blocos de sentido, experimente o modo «Grego puro» e toque apenas onde hesitar.
              {selection?.bookOrder === 62 && selection.chapter === 1 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {LONG_PERIODS.slice(0, 2).map((p) => (
                    <Link key={p.verseId} to="/bancada/periodos" className="text-[11px] font-semibold text-burgundy dark:text-gold underline">{p.label}</Link>
                  ))}
                </div>
              )}
            </Callout>
          )}
        </>
      )}
    </div>
  );
}
