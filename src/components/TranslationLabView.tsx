import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileUp,
  Loader2,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { useSearchParams } from 'react-router';
import { BlindTranslationCard } from './BlindTranslationCard';
import { InterlinearReader } from './InterlinearReader';
import { Card, PageHeader, Pill, PrimaryButton, SecondaryButton } from './ui/primitives';
import {
  getNativeChapter,
  getNativeStrongsOccurrences,
  getNativeVerseById,
  searchNativeVerses,
  type NativeVerseSearchHit,
} from '../db/nativeCorpusRepository';
import { formatVerseRanges, getBookByCode, getBookByOrder, NT_BOOK_CATALOG, TOTAL_NT_VERSES } from '../data/ntBooks';
import { useProgress } from '../hooks/useProgress';
import { parseImportedVersesJson, type NtVerse } from '../lib/morphGntParser';

type LabMode = 'interlinear' | 'blind';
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
  initialMode = 'interlinear',
}: {
  initialMode?: LabMode;
}) {
  const { snapshot, repo } = useProgress();
  const [searchParams] = useSearchParams();
  const initial = useMemo(() => parseVerseParam(searchParams.get('verso')), [searchParams]);

  const [mode, setMode] = useState<LabMode>(initialMode);
  const [browseTab, setBrowseTab] = useState<BrowseTab>('nt');
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [bookOrder, setBookOrder] = useState(initial.bookOrder);
  const [chapter, setChapter] = useState(initial.chapter);
  const [showChapterGrid, setShowChapterGrid] = useState(false);

  const [chapterData, setChapterData] = useState<{ key: string; verses: NtVerse[] }>({ key: '', verses: [] });
  const [selectedVerseId, setSelectedVerseId] = useState<string | null>(initial.id);
  const [externalVerse, setExternalVerse] = useState<NtVerse | null>(null);

  const [searchState, setSearchState] = useState<{
    forQuery: string;
    hits: NativeVerseSearchHit[];
    label: string;
    loading: boolean;
  }>({ forQuery: '', hits: [], label: '', loading: false });

  const [importStatus, setImportStatus] = useState('');

  const book = getBookByOrder(bookOrder) ?? NT_BOOK_CATALOG[3]!;
  const chapterKey = `${bookOrder}:${chapter}`;

  // Carrega o capítulo inteiro do SQLite nativo read-only (ou fallback lazy no browser)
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

  // Pesquisa global FTS5 nos 7.927 versículos (referência PT, grego c/ ou sem acentos, ou Strong G####)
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
            label: `Resultados no Novo Testamento (${TOTAL_NT_VERSES.toLocaleString('pt-PT')} vers.)`,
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

  const openVerseById = async (id: string) => {
    const verse = await getNativeVerseById(id);
    if (!verse) return;
    setQuery('');
    setExternalVerse(verse);
    setSelectedVerseId(verse.id);
    if (verse.bookOrder !== bookOrder || verse.chapter !== chapter) {
      setBookOrder(verse.bookOrder);
      setChapter(verse.chapter);
    }
    setShowChapterGrid(false);
  };

  const selectChapter = (nextBookOrder: number, nextChapter: number, lastVerse = false) => {
    const b = getBookByOrder(nextBookOrder);
    const vNum = lastVerse && b ? (b.versesPerChapter[nextChapter - 1] ?? 1) : 1;
    setExternalVerse(null);
    setBookOrder(nextBookOrder);
    setChapter(nextChapter);
    setSelectedVerseId(b ? `${b.code}.${nextChapter}.${vNum}` : null);
  };

  const stepChapter = (delta: number) => {
    const nextCh = chapter + delta;
    if (nextCh >= 1 && nextCh <= book.chapters) {
      selectChapter(bookOrder, nextCh);
      return;
    }
    const idx = NT_BOOK_CATALOG.findIndex((b) => b.order === bookOrder);
    const nextBook = NT_BOOK_CATALOG[idx + delta];
    if (nextBook) {
      selectChapter(nextBook.order, delta > 0 ? 1 : nextBook.chapters, delta < 0);
    }
  };

  const stepVerse = (delta: number) => {
    if (!activeVerse || chapterVerses.length === 0) return;
    const idx = chapterVerses.findIndex((v) => v.id === activeVerse.id);
    const target = chapterVerses[idx + delta];
    if (target) {
      setExternalVerse(null);
      setSelectedVerseId(target.id);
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
      }
    } catch (e) {
      setImportStatus(e instanceof Error ? `Erro: ${e.message}` : 'Ficheiro inválido.');
    }
  };

  const canPrevChapter = bookOrder > 40 || chapter > 1;
  const canNextChapter = bookOrder < 66 || chapter < book.chapters;
  const inNotebook = activeVerse ? snapshot.verses.some((v) => v.id === activeVerse.id) : false;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Novo Testamento Grego Completo · SBLGNT & MorphGNT"
        title={mode === 'interlinear' ? 'Leitor Interlinear & Análise' : 'Laboratório de Tradução às Cegas'}
        subtitle={
          mode === 'interlinear'
            ? '27 livros · 7.927 versículos · 137.554 palavras analisadas offline no SQLite nativo. Toque numa palavra para ver Strong, parsing e frequência real.'
            : 'Traduza sem espreitar em qualquer versículo do NT. Guarde o rascunho e revele a referência apenas quando estiver pronto (+15 XP na 1ª gravação).'
        }
        right={
          <div className="inline-flex rounded-xl border border-line p-1 bg-card">
            <button
              type="button"
              aria-pressed={mode === 'interlinear'}
              onClick={() => setMode('interlinear')}
              className={`min-h-10 rounded-lg px-3 text-xs font-bold ${
                mode === 'interlinear' ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'text-muted'
              }`}
            >
              Interlinear
            </button>
            <button
              type="button"
              aria-pressed={mode === 'blind'}
              onClick={() => setMode('blind')}
              className={`min-h-10 rounded-lg px-3 text-xs font-bold ${
                mode === 'blind' ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'text-muted'
              }`}
            >
              Tradução às Cegas
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
        {/* Navegador NT + Pesquisa */}
        <Card className="p-3 space-y-3 lg:sticky lg:top-4">
          <label className="relative block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jo 3:16, λογος, ἀγάπη, G3056…"
              aria-label="Pesquisar referência, grego ou Strong em todo o NT"
              className="w-full min-h-11 rounded-xl border border-line bg-parchment-card dark:bg-navy pl-9 pr-3 text-sm text-fg focus:border-burgundy dark:focus:border-gold focus:outline-none"
            />
          </label>

          {!isSearching && (
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-line p-1 bg-card-alt/30">
              <button
                type="button"
                aria-pressed={browseTab === 'nt'}
                onClick={() => setBrowseTab('nt')}
                className={`min-h-9 rounded-lg px-2 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 ${
                  browseTab === 'nt' ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'text-muted'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" /> NT (27 livros)
              </button>
              <button
                type="button"
                aria-pressed={browseTab === 'anotados'}
                onClick={() => setBrowseTab('anotados')}
                className={`min-h-9 rounded-lg px-2 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 ${
                  browseTab === 'anotados' ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'text-muted'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" /> Anotados ({annotatedVerses.length})
              </button>
            </div>
          )}

          <div className="max-h-[58dvh] overflow-y-auto pr-0.5">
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
                {searchHits.map((h) => {
                  const active = activeVerse?.id === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => void openVerseById(h.id)}
                      className={`w-full rounded-xl px-3 py-2 text-left border ${
                        active ? 'border-gold bg-gold/15' : 'border-transparent hover:bg-card-alt/40'
                      }`}
                    >
                      <span className="block text-xs font-bold text-fg">{h.refLabel}</span>
                      <span className="block font-greek text-sm text-muted line-clamp-2 mt-0.5">{h.greekText}</span>
                      {h.literalPt && <span className="block text-[11px] text-muted/80 italic truncate mt-0.5">{h.literalPt}</span>}
                    </button>
                  );
                })}
                {!searchLoading && searchHits.length === 0 && (
                  <p className="p-4 text-xs text-muted text-center">
                    Nenhum versículo encontrado. Experimente sem acentos (ex.: <em>logos</em>, <em>agape</em>) ou uma referência (ex.: <em>Rm 8:28</em>).
                  </p>
                )}
              </div>
            ) : browseTab === 'nt' ? (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between px-1 mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                      {showChapterGrid ? `Capítulos de ${book.name}` : 'Livro & Capítulo'}
                    </span>
                    {showChapterGrid && (
                      <button
                        type="button"
                        onClick={() => setShowChapterGrid(false)}
                        className="text-[11px] font-semibold text-burgundy dark:text-gold"
                      >
                        ← Livros
                      </button>
                    )}
                  </div>

                  {!showChapterGrid ? (
                    <>
                      <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
                        {NT_BOOK_CATALOG.map((b) => {
                          const active = b.order === bookOrder;
                          return (
                            <button
                              key={b.order}
                              type="button"
                              onClick={() => {
                                if (!active) selectChapter(b.order, 1);
                                setShowChapterGrid(true);
                              }}
                              aria-pressed={active}
                              className={`min-h-10 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold border ${
                                active
                                  ? 'border-burgundy bg-burgundy-soft text-burgundy dark:border-gold dark:bg-gold/15 dark:text-gold-light'
                                  : 'border-line/60 bg-card text-fg hover:border-burgundy/40'
                              }`}
                            >
                              <span className="block truncate">{b.name}</span>
                              <span className="block text-[10px] font-normal opacity-70">{b.chapters} cap.</span>
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowChapterGrid(true)}
                        className="mt-2 w-full min-h-9 rounded-lg border border-dashed border-line text-[11px] font-semibold text-muted hover:text-fg"
                      >
                        Escolher capítulo de {book.name} (atual: {chapter}) →
                      </button>
                    </>
                  ) : (
                    <div className="grid grid-cols-6 gap-1.5 max-h-56 overflow-y-auto p-0.5">
                      {Array.from({ length: book.chapters }, (_, i) => i + 1).map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => {
                            selectChapter(bookOrder, ch);
                            setShowChapterGrid(false);
                          }}
                          aria-pressed={ch === chapter}
                          className={`min-h-9 rounded-lg text-xs font-bold border ${
                            ch === chapter
                              ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                              : 'border-line bg-card text-fg'
                          }`}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t border-line pt-2">
                  <div className="flex items-center justify-between px-1 mb-1.5 text-[11px] text-muted">
                    <span className="font-bold text-fg">
                      {book.name} {chapter}
                    </span>
                    <Pill tone="gold">{Object.keys(snapshot.blindTranslations).length} traduzidos</Pill>
                  </div>
                  {chapterKeyLoaded !== chapterKey ? (
                    <div className="flex items-center justify-center py-8 text-muted">
                      <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                  ) : (
                    <div className="space-y-1 max-h-72 overflow-y-auto pr-0.5">
                      {chapterVerses.map((v) => {
                        const active = activeVerse?.id === v.id;
                        const done = Boolean(snapshot.blindTranslations[v.id]);
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              setExternalVerse(null);
                              setSelectedVerseId(v.id);
                            }}
                            aria-pressed={active}
                            className={`w-full rounded-xl px-2.5 py-2 text-left border transition-colors ${
                              active
                                ? 'border-burgundy bg-burgundy-soft dark:border-gold dark:bg-gold/15'
                                : 'border-transparent hover:bg-card-alt/40'
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              <span className="mt-0.5 min-w-5 text-[11px] font-mono font-bold text-burgundy dark:text-gold">
                                {v.verse}
                              </span>
                              <span className="flex-1 font-greek text-sm text-fg leading-snug">{v.greekText}</span>
                              {done && <span className="mt-1.5 h-2 w-2 rounded-full bg-success shrink-0" aria-label="Traduzido" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="px-1 text-[11px] text-muted">
                  Passagens com tradução literal, Almeida e notas exegéticas próprias + os seus versículos importados.
                </p>
                {annotatedVerses.map((v) => {
                  const active = activeVerse?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => void openVerseById(v.id)}
                      aria-pressed={active}
                      className={`w-full rounded-xl px-3 py-2 text-left border ${
                        active
                          ? 'border-burgundy bg-burgundy-soft dark:border-gold dark:bg-gold/15'
                          : 'border-transparent hover:bg-card-alt/40'
                      }`}
                    >
                      <span className="block text-xs font-bold text-fg">{v.refLabel}</span>
                      <span className="block font-greek text-sm text-muted truncate">{v.greekText}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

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
              <SecondaryButton className="w-full min-h-10 text-xs pointer-events-none">
                <FileUp className="h-3.5 w-3.5" /> Importar JSON próprio
              </SecondaryButton>
            </label>
            {importStatus && <p className="mt-1.5 text-[11px] text-muted">{importStatus}</p>}
          </div>
        </Card>

        {/* Área principal de leitura */}
        <div className="space-y-3 min-w-0">
          {/* Barra de navegação de capítulo / versículo */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-card px-3 py-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!canPrevChapter}
                onClick={() => stepChapter(-1)}
                aria-label="Capítulo anterior"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-line text-fg disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setBrowseTab('nt');
                  setShowChapterGrid(true);
                }}
                className="min-h-9 rounded-lg px-3 text-sm font-bold text-fg hover:bg-card-alt/50"
              >
                {book.name} {chapter}
                {activeVerse && activeVerse.chapter === chapter ? `:${activeVerse.verse}` : ''}
              </button>
              <button
                type="button"
                disabled={!canNextChapter}
                onClick={() => stepChapter(1)}
                aria-label="Capítulo seguinte"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-line text-fg disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <SecondaryButton className="min-h-9 px-2.5 text-xs" onClick={() => stepVerse(-1)}>
                ← Vers. anterior
              </SecondaryButton>
              <SecondaryButton className="min-h-9 px-2.5 text-xs" onClick={() => stepVerse(1)}>
                Próx. vers. →
              </SecondaryButton>
            </div>
          </div>

          {omittedHere && (
            <p className="rounded-xl border border-line bg-card-alt/30 px-3.5 py-2 text-[11px] text-muted">
              <strong>Nota textual SBLGNT:</strong> {book.abbr} {chapter}:{formatVerseRanges(omittedHere.verses)}{' '}
              não consta(m) do texto principal do SBLGNT (ausentes nos testemunhos gregos mais antigos; presentes no Textus Receptus/KJV).
            </p>
          )}

          {activeVerse && !inNotebook && (
            <div className="rounded-2xl border border-gold/45 bg-gold/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-fg">
                Lido diretamente do <strong>SQLite imutável do APK</strong> (schema v2 · sem ocupar o seu caderno).
              </p>
              <SecondaryButton
                className="min-h-9 text-xs"
                onClick={() => {
                  void repo.importVerses([activeVerse]).then(() => {
                    setImportStatus(`${activeVerse.refLabel} guardado no seu caderno local.`);
                  });
                }}
              >
                <Plus className="h-3.5 w-3.5" /> Guardar no caderno
              </SecondaryButton>
            </div>
          )}

          {activeVerse ? (
            mode === 'interlinear' ? (
              <InterlinearReader key={activeVerse.id} verse={activeVerse} />
            ) : (
              <BlindTranslationCard key={activeVerse.id} verse={activeVerse} />
            )
          ) : (
            <Card className="p-8 text-center space-y-3">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-burgundy dark:text-gold" />
              <p className="text-sm text-muted">A abrir {book.name} {chapter} a partir do corpus SQLite…</p>
              <PrimaryButton onClick={() => selectChapter(bookOrder, 1)}>Abrir capítulo 1</PrimaryButton>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
