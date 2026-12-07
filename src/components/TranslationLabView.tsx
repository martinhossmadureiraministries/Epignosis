import { useEffect, useMemo, useState } from 'react';
import {
  ALargeSmall,
  BookMarked,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  FileUp,
  ListOrdered,
  Loader2,
  Minus,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useSearchParams } from 'react-router';
import { BlindTranslationCard } from './BlindTranslationCard';
import { HighlightLegend, HighlightSelect, InterlinearReader, type ReaderMode } from './InterlinearReader';
import { WordStudyPanel } from './study/WordStudyPanel';
import { Card, IconButton, PageHeader, Pill, SegmentedControl, Sheet } from './ui/primitives';
import {
  getNativeChapter,
  getNativeStrongsOccurrences,
  getNativeVerseById,
  searchNativeVerses,
  type NativeVerseSearchHit,
} from '../db/nativeCorpusRepository';
import { stepReaderScale, useSettings } from '../contexts/SettingsContext';
import { formatVerseRanges, getBookByCode, getBookByOrder, NT_BOOK_CATALOG, TOTAL_NT_VERSES } from '../data/ntBooks';
import { useProgress } from '../hooks/useProgress';
import { parseImportedVersesJson, type MorphToken, type NtVerse } from '../lib/morphGntParser';
import type { HighlightFilter } from '../lib/studyText';
import { ttsAdapter } from '../native/tts';

type LabMode = 'read' | 'blind';
type ReadScope = 'verse' | 'chapter';
type BrowseTab = 'nt' | 'anotados';
const EMPTY_VERSES: NtVerse[] = [];

function parseVerseParam(raw: string | null): { bookOrder: number; chapter: number; id: string } {
  const fallback = { bookOrder: 43, chapter: 1, id: 'JHN.1.1' };
  if (!raw) return fallback;
  const parts = raw.split('.');
  if (parts.length === 3) {
    const book = getBookByCode(parts[0]!);
    const ch = Number.parseInt(parts[1]!, 10);
    if (book && ch >= 1 && ch <= book.chapters) {
      return { bookOrder: book.order, chapter: ch, id: raw.toUpperCase() };
    }
  }
  return fallback;
}

export default function TranslationLabView({
  initialMode = 'read',
}: {
  initialMode?: LabMode | 'interlinear';
}) {
  const { snapshot, repo } = useProgress();
  const { settings, updateSetting } = useSettings();
  const [searchParams] = useSearchParams();
  const initial = useMemo(() => parseVerseParam(searchParams.get('verso')), [searchParams]);

  const [mode, setMode] = useState<LabMode>(initialMode === 'interlinear' ? 'read' : initialMode);
  const [scope, setScope] = useState<ReadScope>('chapter');
  const [readerMode, setReaderMode] = useState<ReaderMode>('flow');
  const [highlight, setHighlight] = useState<HighlightFilter>('none');
  const [showTranslit, setShowTranslit] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [moreToolsOpen, setMoreToolsOpen] = useState(false);
  const [browseTab, setBrowseTab] = useState<BrowseTab>('nt');
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [bookOrder, setBookOrder] = useState(initial.bookOrder);
  const [chapter, setChapter] = useState(initial.chapter);
  const [pickerStep, setPickerStep] = useState<'books' | 'chapters'>('chapters');

  const [chapterData, setChapterData] = useState<{ key: string; verses: NtVerse[] }>({ key: '', verses: [] });
  const [selectedVerseId, setSelectedVerseId] = useState<string | null>(initial.id);
  const [externalVerse, setExternalVerse] = useState<NtVerse | null>(null);
  const [selectedWord, setSelectedWord] = useState<{ token: MorphToken; verse: NtVerse; idx: number } | null>(null);
  const [notebookMsg, setNotebookMsg] = useState('');

  const [searchState, setSearchState] = useState<{
    forQuery: string;
    hits: NativeVerseSearchHit[];
    label: string;
    loading: boolean;
  }>({ forQuery: '', hits: [], label: '', loading: false });

  const [importStatus, setImportStatus] = useState('');

  const book = getBookByOrder(bookOrder) ?? NT_BOOK_CATALOG[3]!;
  const chapterKey = `${bookOrder}:${chapter}`;

  useEffect(() => {
    let cancelled = false;
    const key = `${bookOrder}:${chapter}`;
    void getNativeChapter(bookOrder, chapter).then((verses) => {
      if (!cancelled) setChapterData({ key, verses });
    });
    return () => {
      cancelled = true;
    };
  }, [bookOrder, chapter]);

  const chapterKeyLoaded = chapterData.key;
  const chapterVerses = chapterData.key === chapterKey ? chapterData.verses : EMPTY_VERSES;
  const activeVerse: NtVerse | null = useMemo(() => {
    if (externalVerse && externalVerse.id === selectedVerseId) {
      const inCh = chapterVerses.find((v) => v.id === externalVerse.id);
      return inCh ?? externalVerse;
    }
    if (selectedVerseId) {
      const inCh = chapterVerses.find((v) => v.id === selectedVerseId);
      if (inCh) return inCh;
    }
    return chapterVerses[0] ?? null;
  }, [chapterVerses, externalVerse, selectedVerseId]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setSearchState((s) => ({ ...s, loading: true }));
      const strongMatch = trimmed.match(/^[Gg](\d{1,5})$/);
      const promise = strongMatch
        ? getNativeStrongsOccurrences(`G${Number.parseInt(strongMatch[1], 10)}`, 40).then((hits) => ({
            hits,
            label: `Ocorrências de ${trimmed.toUpperCase()} no NT`,
          }))
        : searchNativeVerses(trimmed, 40).then((hits) => ({
            hits,
            label: `Resultados no NT (${TOTAL_NT_VERSES.toLocaleString('pt-PT')} vers.)`,
          }));
      void promise
        .then(({ hits, label }) => {
          if (!cancelled) setSearchState({ forQuery: trimmed, hits, label, loading: false });
        })
        .catch(() => {
          if (!cancelled) setSearchState({ forQuery: trimmed, hits: [], label: 'Erro na pesquisa', loading: false });
        });
    }, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const isSearching = query.trim().length >= 2;
  const searchHits = isSearching && searchState.forQuery === query.trim() ? searchState.hits : [];
  const searchLoading = isSearching && (searchState.loading || searchState.forQuery !== query.trim());

  const annotatedVerses = useMemo(
    () => snapshot.verses.filter((v) => Boolean(v.literalPt) || v.corpusId !== 'nt'),
    [snapshot.verses],
  );

  const openVerseById = async (id: string, closePicker = false) => {
    const verse = await getNativeVerseById(id);
    if (!verse) return;
    setQuery('');
    setExternalVerse(verse);
    setSelectedVerseId(verse.id);
    setSelectedWord(null);
    if (verse.bookOrder !== bookOrder || verse.chapter !== chapter) {
      setBookOrder(verse.bookOrder);
      setChapter(verse.chapter);
    }
    if (closePicker) setPickerOpen(false);
    window.scrollTo({ top: 0, behavior: settings.reduceMotion ? 'auto' : 'smooth' });
  };

  const selectChapter = (nextBookOrder: number, nextChapter: number, lastVerse = false) => {
    const b = getBookByOrder(nextBookOrder);
    const vNum = lastVerse && b ? (b.versesPerChapter[nextChapter - 1] ?? 1) : 1;
    setExternalVerse(null);
    setBookOrder(nextBookOrder);
    setChapter(nextChapter);
    setSelectedVerseId(b ? `${b.code}.${nextChapter}.${vNum}` : null);
    setSelectedWord(null);
  };

  const stepChapter = (delta: number) => {
    const nextCh = chapter + delta;
    if (nextCh >= 1 && nextCh <= book.chapters) {
      selectChapter(bookOrder, nextCh);
    } else {
      const idx = NT_BOOK_CATALOG.findIndex((b) => b.order === bookOrder);
      const nextBook = NT_BOOK_CATALOG[idx + delta];
      if (nextBook) selectChapter(nextBook.order, delta > 0 ? 1 : nextBook.chapters, delta < 0);
    }
    window.scrollTo({ top: 0, behavior: settings.reduceMotion ? 'auto' : 'smooth' });
  };

  const stepVerse = (delta: number) => {
    if (!activeVerse || chapterVerses.length === 0) return;
    const idx = chapterVerses.findIndex((v) => v.id === activeVerse.id);
    const target = chapterVerses[idx + delta];
    if (target) {
      setExternalVerse(null);
      setSelectedVerseId(target.id);
      setSelectedWord(null);
    } else {
      stepChapter(delta);
    }
  };

  const omittedHere = book.omittedVerses.find((o) => o.chapter === chapter);

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const verses = parseImportedVersesJson(text);
      await repo.importVerses(verses);
      setImportStatus(`${verses.length} versículos MorphGNT guardados no seu caderno local.`);
      if (verses[0]) {
        setBrowseTab('anotados');
        setExternalVerse(verses[0]);
        setSelectedVerseId(verses[0].id);
        setPickerOpen(false);
      }
    } catch (e) {
      setImportStatus(e instanceof Error ? `Erro: ${e.message}` : 'Ficheiro inválido.');
    }
  };

  const canPrevChapter = bookOrder > 40 || chapter > 1;
  const canNextChapter = bookOrder < 66 || chapter < book.chapters;
  const inNotebook = activeVerse ? snapshot.verses.some((v) => v.id === activeVerse.id) : false;

  const handleSelectToken = (idx: number | null, token: MorphToken, verse: NtVerse) => {
    if (idx === null) {
      setSelectedWord(null);
      return;
    }
    setSelectedWord({ token, verse, idx });
  };

  const openPicker = (step: 'books' | 'chapters' = 'chapters') => {
    setQuery('');
    setPickerStep(step);
    setPickerOpen(true);
  };

  const navigatorContent = (
    <div className="space-y-3">
      <label className="relative block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Jo 3:16, λογος, ἀγάπη, G3056…"
          aria-label="Pesquisar referência, grego ou Strong em todo o NT"
          className="w-full min-h-11 rounded-xl border border-line bg-elevated pl-9 pr-3 text-sm text-fg placeholder:text-muted/70 focus:border-burgundy dark:focus:border-gold focus:outline-none"
        />
      </label>

      {!isSearching && (
        <SegmentedControl<BrowseTab>
          ariaLabel="Origem da passagem"
          size="sm"
          className="w-full grid grid-cols-2"
          value={browseTab}
          onChange={setBrowseTab}
          options={[
            { value: 'nt', label: 'NT · 27 livros', icon: BookOpen },
            { value: 'anotados', label: `Anotados (${annotatedVerses.length})`, icon: Sparkles },
          ]}
        />
      )}

      {isSearching ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1 text-[11px] text-muted">
            <span className="truncate">{searchState.label || 'A pesquisar no NT inteiro…'}</span>
            {searchLoading && <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />}
          </div>
          {!searchLoading && (
            <p className="px-1 text-[10px] text-muted">
              {searchHits.length} resultado(s){searchHits.length === 40 ? ' (primeiros 40)' : ''}
            </p>
          )}
          {searchHits.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => void openVerseById(h.id, true)}
              className={`w-full min-h-12 rounded-xl px-3 py-2 text-left border ${
                activeVerse?.id === h.id ? 'border-gold bg-gold/15' : 'border-line/50 bg-elevated/40 hover:border-burgundy/40'
              }`}
            >
              <span className="block text-xs font-bold text-fg">{h.refLabel}</span>
              <span className="block font-greek text-sm text-muted line-clamp-2 mt-0.5">{h.greekText}</span>
            </button>
          ))}
          {!searchLoading && searchHits.length === 0 && (
            <p className="p-4 text-xs text-muted text-center">
              Nenhum versículo encontrado. Experimente sem acentos (<em>logos</em>) ou uma referência (<em>Rm 8:28</em>).
            </p>
          )}
        </div>
      ) : browseTab === 'nt' ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              {pickerStep === 'chapters' ? `Capítulos de ${book.name}` : 'Os 27 livros do NT'}
            </p>
            <button
              type="button"
              onClick={() => setPickerStep((s) => (s === 'chapters' ? 'books' : 'chapters'))}
              className="min-h-8 px-2 text-[11px] font-semibold text-burgundy dark:text-gold hover:underline"
            >
              {pickerStep === 'chapters' ? '← Trocar livro' : 'Ver capítulos →'}
            </button>
          </div>

          {pickerStep === 'books' ? (
            <div className="grid grid-cols-2 gap-1.5">
              {NT_BOOK_CATALOG.map((b) => {
                const active = b.order === bookOrder;
                return (
                  <button
                    key={b.order}
                    type="button"
                    onClick={() => {
                      if (!active) selectChapter(b.order, 1);
                      setPickerStep('chapters');
                    }}
                    aria-pressed={active}
                    className={`min-h-12 rounded-xl px-3 py-1.5 text-left text-xs font-semibold border transition-colors ${
                      active
                        ? 'border-burgundy bg-burgundy-soft text-burgundy dark:border-gold dark:bg-gold/15 dark:text-gold-light'
                        : 'border-line/70 bg-elevated/40 text-fg hover:border-burgundy/40'
                    }`}
                  >
                    <span className="block truncate">{b.name}</span>
                    <span className="block text-[10px] font-normal opacity-75">{b.chapters} cap.</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-6 sm:grid-cols-7 gap-1.5">
                {Array.from({ length: book.chapters }, (_, i) => i + 1).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => selectChapter(bookOrder, ch)}
                    aria-pressed={ch === chapter}
                    className={`min-h-11 rounded-xl text-xs font-bold border transition-colors ${
                      ch === chapter
                        ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                        : 'border-line bg-elevated/50 text-fg hover:border-burgundy/40'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
              <div className="border-t border-line pt-2.5">
                <p className="text-[11px] font-semibold text-muted mb-1.5">
                  Saltar para versículo em {book.name} {chapter}:
                </p>
                {chapterKeyLoaded !== chapterKey ? (
                  <div className="flex items-center justify-center py-6 text-muted">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                ) : (
                  <div className="space-y-1 max-h-60 overflow-y-auto thin-scrollbar pr-1">
                    {chapterVerses.map((v) => {
                      const active = activeVerse?.id === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            setExternalVerse(null);
                            setSelectedVerseId(v.id);
                            setSelectedWord(null);
                            setPickerOpen(false);
                            if (scope === 'chapter') {
                              window.setTimeout(() => {
                                document.getElementById(`verse-row-${v.id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                              }, 60);
                            }
                          }}
                          aria-pressed={active}
                          className={`w-full min-h-11 rounded-xl px-2.5 py-1.5 text-left border transition-colors ${
                            active ? 'border-burgundy bg-burgundy-soft dark:border-gold dark:bg-gold/15' : 'border-transparent hover:bg-card-alt/50'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <span className="mt-0.5 min-w-5 text-[11px] font-mono font-bold text-burgundy dark:text-gold">{v.verse}</span>
                            <span className="flex-1 font-greek text-sm text-fg leading-snug line-clamp-2">{v.greekText}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-1.5">
          <p className="px-1 text-[11px] text-muted">
            15 perícopes com tradução literal, Almeida e notas exegéticas + versículos importados.
          </p>
          {annotatedVerses.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => void openVerseById(v.id, true)}
              aria-pressed={activeVerse?.id === v.id}
              className={`w-full min-h-12 rounded-xl px-3 py-2 text-left border ${
                activeVerse?.id === v.id ? 'border-burgundy bg-burgundy-soft dark:border-gold dark:bg-gold/15' : 'border-line/60 bg-elevated/40'
              }`}
            >
              <span className="block text-xs font-bold text-fg">{v.refLabel}</span>
              <span className="block font-greek text-sm text-muted truncate mt-0.5">{v.greekText}</span>
            </button>
          ))}
        </div>
      )}

      <div className="pt-2 border-t border-line">
        <label className="cursor-pointer block">
          <span className="sr-only">Importar JSON MorphGNT</span>
          <input
            type="file"
            accept=".json,application/json"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImportJson(f);
              e.target.value = '';
            }}
          />
          <span className="min-h-10 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line-strong text-[11px] font-semibold text-muted hover:text-fg">
            <FileUp className="h-3.5 w-3.5" /> Importar JSON MorphGNT próprio
          </span>
        </label>
        {(importStatus || notebookMsg) && (
          <p className="mt-2 text-[11px] text-success dark:text-emerald-300 font-medium">{notebookMsg || importStatus}</p>
        )}
      </div>
    </div>
  );

  const renderExtraTools = () => (
    <>
      <button
        type="button"
        aria-pressed={showTranslit}
        onClick={() => setShowTranslit((v) => !v)}
        className={`h-8 px-2 rounded-lg border text-[10px] font-bold ${
          showTranslit
            ? 'border-burgundy/45 bg-burgundy-soft text-burgundy dark:border-gold/50 dark:bg-gold/15 dark:text-gold-light'
            : 'border-line bg-card text-muted'
        }`}
        title="Mostrar transliteração"
      >
        Aα
      </button>
      <IconButton
        label="Diminuir tamanho do grego"
        disabled={settings.readerFontScale === 'compact'}
        onClick={() => void updateSetting('readerFontScale', stepReaderScale(settings.readerFontScale, -1))}
        className="h-8 w-8 rounded-lg"
      >
        <Minus className="h-3.5 w-3.5" />
      </IconButton>
      <span className="inline-flex items-center text-muted px-0.5" title="Tamanho do texto grego">
        <ALargeSmall className="h-3.5 w-3.5" />
      </span>
      <IconButton
        label="Aumentar tamanho do grego"
        disabled={settings.readerFontScale === 'xlarge'}
        onClick={() => void updateSetting('readerFontScale', stepReaderScale(settings.readerFontScale, 1))}
        className="h-8 w-8 rounded-lg"
      >
        <Plus className="h-3.5 w-3.5" />
      </IconButton>
      {activeVerse && (
        <IconButton
          label={`Ouvir ${book.name} ${chapter}`}
          onClick={() => {
            const text =
              scope === 'chapter' && chapterVerses.length > 0
                ? chapterVerses.map((v) => v.greekText).join(' ')
                : activeVerse.greekText;
            void ttsAdapter.speak({ text: text.slice(0, 3500), lang: 'el-GR', fallbackSystem: settings.pronunciation });
          }}
          className="h-8 w-8 rounded-lg"
        >
          <Volume2 className="h-3.5 w-3.5" />
        </IconButton>
      )}
    </>
  );

  return (
    <div className="space-y-3.5 sm:space-y-5">
      <PageHeader
        compact
        eyebrow="Bancada Exegética · SBLGNT & MorphGNT"
        title="Bancada Exegética"
        subtitle="7.927 versículos e 137.554 palavras offline. Toque numa palavra para abrir o parsing, léxico e frequência."
        right={
          <SegmentedControl<LabMode>
            ariaLabel="Modo da bancada"
            size="sm"
            value={mode}
            onChange={(m) => {
              setMode(m);
              if (m === 'blind') setScope('verse');
            }}
            options={[
              { value: 'read', label: 'Leitura exegética' },
              { value: 'blind', label: 'Às cegas' },
            ]}
          />
        }
      />

      {/* Seletor compacto + barra de ferramentas sticky — o texto aparece imediatamente abaixo */}
      <div className="lg:sticky lg:top-3 z-20 space-y-2 rounded-2xl border border-line glass-surface shadow-card p-2 sm:p-2.5">
        <div className="flex items-center gap-1.5">
          <IconButton
            label="Capítulo anterior"
            disabled={!canPrevChapter}
            onClick={() => stepChapter(-1)}
          >
            <ChevronLeft className="h-4.5 w-4.5" />
          </IconButton>
          <button
            type="button"
            onClick={() => openPicker('chapters')}
            className="flex-1 min-w-0 min-h-10 inline-flex items-center justify-between gap-2 rounded-xl border border-burgundy/25 dark:border-gold/35 bg-card px-3 text-left hover:border-burgundy/60 dark:hover:border-gold/60 transition-colors"
            aria-haspopup="dialog"
          >
            <span className="min-w-0">
              <span className="block font-display text-lg font-bold text-fg leading-none truncate">
                {book.name} {chapter}
                {mode === 'blind' || (scope === 'verse' && activeVerse?.chapter === chapter) ? `:${activeVerse?.verse ?? 1}` : ''}
              </span>
              <span className="block text-[9.5px] uppercase tracking-wider text-muted mt-0.5 truncate">
                {scope === 'chapter' && mode === 'read' ? `${chapterVerses.length || book.versesPerChapter[chapter - 1]} vers. · capítulo contínuo` : `Versículo ${activeVerse?.verse ?? 1}`}
              </span>
            </span>
            <BookOpen className="h-4 w-4 text-burgundy dark:text-gold shrink-0" />
          </button>
          <IconButton
            label="Capítulo seguinte"
            disabled={!canNextChapter}
            onClick={() => stepChapter(1)}
          >
            <ChevronRight className="h-4.5 w-4.5" />
          </IconButton>
          <IconButton
            label="Pesquisar livro, capítulo ou palavra"
            onClick={() => openPicker('books')}
            className="lg:hidden"
          >
            <Search className="h-4 w-4" />
          </IconButton>
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          {mode === 'read' ? (
            <>
              <div className="flex items-center gap-1.5 min-w-0">
                <SegmentedControl<ReadScope>
                  ariaLabel="Âmbito de leitura"
                  size="sm"
                  value={scope}
                  onChange={setScope}
                  options={[
                    { value: 'chapter', label: <><span className="sm:hidden">Cap.</span><span className="hidden sm:inline">Capítulo</span></> },
                    { value: 'verse', label: <><span className="sm:hidden">Vers.</span><span className="hidden sm:inline">Versículo</span></> },
                  ]}
                />
                <SegmentedControl<ReaderMode>
                  ariaLabel="Apresentação do grego"
                  size="sm"
                  value={readerMode}
                  onChange={setReaderMode}
                  options={[
                    { value: 'flow', label: 'Texto' },
                    { value: 'gloss', label: 'Glossas' },
                    { value: 'raw', label: 'Puro' },
                  ]}
                />
              </div>
              <div className="hidden sm:flex items-center gap-1">
                {renderExtraTools()}
              </div>
              <div className="relative sm:hidden">
                <IconButton
                  label="Opções de leitura (tamanho, transliteração, áudio)"
                  active={moreToolsOpen || showTranslit}
                  onClick={() => setMoreToolsOpen((v) => !v)}
                  className="h-8 w-8 rounded-lg"
                  aria-expanded={moreToolsOpen}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </IconButton>
                {moreToolsOpen && (
                  <div className="absolute right-0 top-10 z-30 flex items-center gap-1 rounded-xl border border-line bg-elevated p-1.5 shadow-pop animate-pop-in">
                    {renderExtraTools()}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between w-full gap-2">
              <p className="text-[11px] text-muted">
                <span className="font-bold text-fg">{Object.keys(snapshot.blindTranslations).length}</span> vers. com rascunho guardado · +15 XP na 1ª gravação
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => stepVerse(-1)}
                  className="h-8 px-2.5 rounded-lg border border-line bg-card text-[11px] font-semibold text-muted hover:text-fg"
                >
                  ← Ant.
                </button>
                <button
                  type="button"
                  onClick={() => stepVerse(1)}
                  className="h-8 px-2.5 rounded-lg border border-line bg-card text-[11px] font-semibold text-muted hover:text-fg"
                >
                  Próx. →
                </button>
              </div>
            </div>
          )}
        </div>

        {mode === 'read' && (
          <div className="pt-1 border-t border-line/60 overflow-x-auto no-scrollbar">
            <HighlightSelect value={highlight} onChange={setHighlight} className="flex-nowrap min-w-max" />
          </div>
        )}
      </div>

      {omittedHere && (
        <p className="rounded-xl border border-gold/35 bg-gold/[0.08] px-3.5 py-2 text-[11px] text-muted leading-relaxed">
          <strong className="text-fg">Nota textual SBLGNT:</strong> {book.abbr} {chapter}:{formatVerseRanges(omittedHere.verses)}{' '}
          não consta(m) do texto principal do SBLGNT (presentes no Textus Receptus/KJV).
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] xl:grid-cols-[300px_1fr] gap-5 items-start">
        {/* Navegador lateral — apenas desktop (no mobile vive no bottom-sheet) */}
        <Card className="hidden lg:block p-3.5 sticky top-[9.5rem] max-h-[calc(100dvh-11rem)] overflow-y-auto thin-scrollbar">
          {navigatorContent}
        </Card>

        {/* Coluna de leitura + inspetor */}
        <div className="grid grid-cols-1 2xl:grid-cols-[1fr_300px] gap-4 items-start min-w-0">
          <div className="space-y-3 min-w-0">
            {chapterKeyLoaded !== chapterKey ? (
              <Card className="p-10 text-center space-y-3">
                <Loader2 className="h-6 w-6 animate-spin mx-auto text-burgundy dark:text-gold" />
                <p className="text-sm text-muted">A abrir {book.name} {chapter} a partir do corpus local…</p>
              </Card>
            ) : mode === 'blind' ? (
              activeVerse && (
                <BlindTranslationCard key={activeVerse.id} verse={activeVerse} />
              )
            ) : scope === 'chapter' ? (
              <Card className="overflow-hidden">
                <div className="px-4 sm:px-6 py-3 border-b border-line bg-card-alt/25">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-fg">
                        {book.name} {chapter}
                      </h2>
                      <p className="text-[11px] text-muted">
                        {book.abbr} · {chapterVerses.length} versículos · SBLGNT
                      </p>
                    </div>
                    {activeVerse && (
                      <button
                        type="button"
                        disabled={inNotebook}
                        onClick={() => {
                          if (!activeVerse) return;
                          void repo.importVerses([activeVerse]).then(() => {
                            setNotebookMsg(`${activeVerse.refLabel} guardado no caderno.`);
                          });
                        }}
                        className="inline-flex shrink-0 items-center gap-1.5 min-h-9 px-2.5 rounded-lg border border-line bg-card text-[11px] font-semibold text-muted hover:text-fg disabled:opacity-70 whitespace-nowrap"
                      >
                        {inNotebook ? <Check className="h-3.5 w-3.5 text-success" /> : <BookMarked className="h-3.5 w-3.5" />}
                        {inNotebook ? 'No caderno' : 'Guardar vers. ativo'}
                      </button>
                    )}
                  </div>
                  {highlight !== 'none' && <HighlightLegend highlight={highlight} />}
                </div>
                <div className="divide-y divide-line/50">
                  {chapterVerses.map((v) => {
                    const isActive = v.id === activeVerse?.id;
                    const hasSelected = selectedWord?.verse.id === v.id;
                    return (
                      <div
                        key={v.id}
                        id={`verse-row-${v.id}`}
                        onClickCapture={() => {
                          if (!isActive) setSelectedVerseId(v.id);
                        }}
                        className={`flex items-start gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 transition-colors ${
                          isActive ? 'bg-gold/[0.06]' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedVerseId(v.id);
                            setScope('verse');
                          }}
                          title={`Focar apenas ${v.refLabel}`}
                          aria-label={`Focar versículo ${v.verse}`}
                          className={`mt-4 w-8 h-9 shrink-0 rounded-lg text-[11px] font-mono font-bold tabular-nums transition-colors ${
                            isActive
                              ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy'
                              : 'text-muted hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                        >
                          {v.verse}
                        </button>
                        <div className="flex-1 min-w-0 py-1.5">
                          <InterlinearReader
                            verse={v}
                            compact
                            mode={readerMode}
                            highlight={highlight}
                            showTranslit={showTranslit}
                            hideToolbar
                            externalInspector
                            selectedIdx={hasSelected ? selectedWord.idx : null}
                            onSelectToken={handleSelectToken}
                            showReferenceDetails={false}
                            bare
                          />
                          {hasSelected && (
                            <div className="mt-2 2xl:hidden">
                              <WordStudyPanel
                                token={selectedWord.token}
                                refLabel={v.refLabel}
                                onClose={() => setSelectedWord(null)}
                                compact
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-line bg-card-alt/20">
                  <button
                    type="button"
                    disabled={!canPrevChapter}
                    onClick={() => stepChapter(-1)}
                    className="min-h-10 inline-flex items-center gap-1 text-xs font-bold text-burgundy dark:text-gold disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" /> Cap. anterior
                  </button>
                  <span className="text-[11px] text-muted font-medium">{book.name} {chapter}</span>
                  <button
                    type="button"
                    disabled={!canNextChapter}
                    onClick={() => stepChapter(1)}
                    className="min-h-10 inline-flex items-center gap-1 text-xs font-bold text-burgundy dark:text-gold disabled:opacity-35"
                  >
                    Cap. seguinte <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            ) : (
              activeVerse && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Pill tone="gold">
                      <ListOrdered className="h-3 w-3" /> Versículo {activeVerse.verse} de {chapterVerses.length}
                    </Pill>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => stepVerse(-1)}
                        className="min-h-9 px-2.5 rounded-lg border border-line bg-card text-[11px] font-semibold text-muted hover:text-fg"
                      >
                        ← Anterior
                      </button>
                      <button
                        type="button"
                        onClick={() => stepVerse(1)}
                        className="min-h-9 px-2.5 rounded-lg border border-line bg-card text-[11px] font-semibold text-muted hover:text-fg"
                      >
                        Seguinte →
                      </button>
                    </div>
                  </div>
                  <InterlinearReader
                    verse={activeVerse}
                    mode={readerMode}
                    highlight={highlight}
                    showTranslit={showTranslit}
                    hideToolbar
                    externalInspector
                    selectedIdx={selectedWord?.verse.id === activeVerse.id ? selectedWord.idx : null}
                    onSelectToken={handleSelectToken}
                  />
                  {selectedWord?.verse.id === activeVerse.id && (
                    <div className="2xl:hidden">
                      <WordStudyPanel
                        token={selectedWord.token}
                        refLabel={activeVerse.refLabel}
                        onClose={() => setSelectedWord(null)}
                      />
                    </div>
                  )}
                </div>
              )
            )}
          </div>

          {/* Inspetor lateral sticky em XL */}
          {mode === 'read' && (
            <aside className="hidden 2xl:block sticky top-[11.5rem] max-h-[calc(100dvh-13rem)] overflow-y-auto thin-scrollbar">
              {selectedWord ? (
                <WordStudyPanel
                  token={selectedWord.token}
                  refLabel={selectedWord.verse.refLabel}
                  onClose={() => setSelectedWord(null)}
                  compact
                />
              ) : (
                <Card className="p-4 space-y-2.5 bg-card-alt/25">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">Inspetor exegético</p>
                  <p className="font-display text-xl font-bold text-fg leading-tight">Selecione qualquer palavra grega</p>
                  <p className="text-xs text-muted leading-relaxed">
                    Veja aqui o lema, código Strong, análise morfológica completa, frequência real no NT e adicione-a num toque à revisão SM-2.
                  </p>
                  <div className="pt-2 border-t border-line text-[11px] text-muted space-y-1.5">
                    <p>• <strong className="text-fg">Texto:</strong> parágrafo contínuo com pontuação crítica original.</p>
                    <p>• <strong className="text-fg">Glossas:</strong> grelha alinhada com o sentido principal.</p>
                    <p>• <strong className="text-fg">Realce:</strong> verbos, casos, particípios e conectores.</p>
                  </div>
                </Card>
              )}
            </aside>
          )}
        </div>
      </div>

      {/* Bottom-sheet de navegação no telemóvel (diálogo em sm+) */}
      <div className="lg:hidden">
        <Sheet
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          title="Livro, capítulo & pesquisa"
          subtitle="27 livros · 7.927 versículos · pesquisa FTS5 offline"
          wide
        >
          {navigatorContent}
        </Sheet>
      </div>
    </div>
  );
}
