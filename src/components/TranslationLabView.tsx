import { useEffect, useMemo, useState } from 'react';
import { Database, FileUp, Plus, Search } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { BlindTranslationCard } from './BlindTranslationCard';
import { InterlinearReader } from './InterlinearReader';
import { Card, PageHeader, Pill, SecondaryButton } from './ui/primitives';
import { getNativeVerseById, searchNativeVerses, type NativeVerseSearchHit } from '../db/nativeCorpusRepository';
import { useProgress } from '../hooks/useProgress';
import { parseImportedVersesJson, type NtVerse } from '../lib/morphGntParser';
import { stripGreekDiacritics } from '../lib/greekPhonetics';
import { isNativeApp } from '../native/platform';

type LabMode = 'interlinear' | 'blind';

function normalizeSearch(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function TranslationLabView({
  initialMode = 'interlinear',
}: {
  initialMode?: LabMode;
}) {
  const { snapshot, repo } = useProgress();
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<LabMode>(initialMode);
  const [query, setQuery] = useState(
    () => searchParams.get('q') ?? (searchParams.get('verso') ? searchParams.get('verso')! : ''),
  );
  const [selectedId, setSelectedId] = useState<string>(
    () => searchParams.get('verso') ?? 'JHN.1.1',
  );
  const [importStatus, setImportStatus] = useState<string>('');
  const [nativeSearch, setNativeSearch] = useState<{ forQuery: string; hits: NativeVerseSearchHit[] }>({
    forQuery: '',
    hits: [],
  });
  const [nativePreview, setNativePreview] = useState<NtVerse | null>(null);

  // Pesquisa FTS5 no SQLite read-only empacotado (Android) com debounce
  useEffect(() => {
    if (!isNativeApp() || query.trim().length < 2) return;
    let cancelled = false;
    const capturedQuery = query;
    const timer = window.setTimeout(() => {
      void searchNativeVerses(capturedQuery).then((hits) => {
        if (!cancelled) setNativeSearch({ forQuery: capturedQuery, hits });
      });
    }, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const nativeHits =
    isNativeApp() && query.trim().length >= 2 && nativeSearch.forQuery === query
      ? nativeSearch.hits
      : [];

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) return snapshot.verses;
    return snapshot.verses.filter((v) => {
      const inGreek = stripGreekDiacritics(v.greekText).includes(stripGreekDiacritics(query));
      return (
        inGreek ||
        normalizeSearch(v.refLabel).includes(q) ||
        normalizeSearch(v.literalPt).includes(q) ||
        normalizeSearch(v.id).includes(q) ||
        v.tokens.some((t) => normalizeSearch(t.lemma).includes(q) || normalizeSearch(t.strongs).includes(q))
      );
    });
  }, [snapshot.verses, query]);

  const activeVerse =
    nativePreview ?? filtered.find((v) => v.id === selectedId) ?? filtered[0] ?? snapshot.verses[0];

  const openNativeHit = async (id: string) => {
    const verse = await getNativeVerseById(id);
    if (verse) {
      setNativePreview(verse);
      setSelectedId(id);
    }
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const verses = parseImportedVersesJson(text);
      await repo.importVerses(verses);
      setImportStatus(`${verses.length} versículos MorphGNT importados para o seu corpus local.`);
      if (verses[0]) setSelectedId(verses[0].id);
    } catch (e) {
      setImportStatus(e instanceof Error ? `Erro: ${e.message}` : 'Ficheiro inválido.');
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Exegese no Texto Original · SBLGNT & MorphGNT"
        title={mode === 'interlinear' ? 'Leitor Interlinear & Análise' : 'Laboratório de Tradução às Cegas'}
        subtitle={
          mode === 'interlinear'
            ? 'Toque em qualquer palavra para ver lema Strong, parsing MorphGNT real, frequência no NT e adicionar ao SM-2.'
            : 'Traduza sem espreitar. Guarde o rascunho e revele o gabarito apenas quando estiver pronto (+15 XP na 1ª gravação por versículo).'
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

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-5 items-start">
        {/* Navegador de versículos */}
        <Card className="p-3 space-y-3 lg:sticky lg:top-4">
          <label className="relative block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jo 1:1, logos, λόγος, G3056…"
              aria-label="Pesquisar versículo ou lema"
              className="w-full min-h-11 rounded-xl border border-line bg-parchment-card dark:bg-navy pl-9 pr-3 text-sm text-fg focus:border-burgundy dark:focus:border-gold focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-between text-xs text-muted px-1">
            <span>{filtered.length} versículos</span>
            <Pill tone="gold">{Object.keys(snapshot.blindTranslations).length} traduzidos</Pill>
          </div>

          <div className="max-h-72 lg:max-h-[52dvh] overflow-y-auto space-y-1 pr-0.5">
            {filtered.map((v) => {
              const active = activeVerse?.id === v.id;
              const done = Boolean(snapshot.blindTranslations[v.id]);
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setNativePreview(null);
                    setSelectedId(v.id);
                  }}
                  aria-pressed={active}
                  className={`w-full min-h-12 rounded-xl px-3 py-2 text-left border transition-colors ${
                    active
                      ? 'border-burgundy bg-burgundy-soft dark:border-gold dark:bg-gold/15'
                      : 'border-transparent hover:bg-card-alt/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-fg">{v.refLabel}</span>
                    {done && <span className="h-2 w-2 rounded-full bg-success" aria-label="Já traduzido" />}
                  </div>
                  <span className="block font-greek text-sm text-muted truncate mt-0.5">{v.greekText}</span>
                </button>
              );
            })}
            {filtered.length === 0 && nativeHits.length === 0 && (
              <p className="p-4 text-xs text-muted text-center">Nenhum versículo corresponde à pesquisa.</p>
            )}

            {nativeHits.length > 0 && (
              <div className="pt-2 mt-2 border-t border-line space-y-1">
                <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-burgundy dark:text-gold inline-flex items-center gap-1">
                  <Database className="h-3 w-3" /> Corpus SQLite nativo (FTS5)
                </p>
                {nativeHits.map((h) => (
                  <button
                    key={`native-${h.id}`}
                    type="button"
                    onClick={() => void openNativeHit(h.id)}
                    className={`w-full min-h-12 rounded-xl px-3 py-2 text-left border ${
                      nativePreview?.id === h.id
                        ? 'border-gold bg-gold/15'
                        : 'border-transparent hover:bg-card-alt/40'
                    }`}
                  >
                    <span className="block text-xs font-bold text-fg">{h.refLabel}</span>
                    <span className="block font-greek text-sm text-muted truncate">{h.greekText}</span>
                  </button>
                ))}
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
                <FileUp className="h-3.5 w-3.5" /> Importar JSON MorphGNT
              </SecondaryButton>
            </label>
            {importStatus && <p className="mt-1.5 text-[11px] text-muted">{importStatus}</p>}
          </div>
        </Card>

        {/* Área principal */}
        <div className="space-y-4 min-w-0">
          {nativePreview && !snapshot.verses.some((v) => v.id === nativePreview.id) && (
            <div className="rounded-2xl border border-gold/45 bg-gold/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-fg">
                <strong>{nativePreview.refLabel}</strong> lido diretamente do SQLite imutável (sem alterar o seu caderno).
              </p>
              <SecondaryButton
                className="min-h-10 text-xs"
                onClick={() => {
                  void repo.importVerses([nativePreview]).then(() => {
                    setNativePreview(null);
                    setImportStatus(`${nativePreview.refLabel} adicionado ao seu caderno local.`);
                  });
                }}
              >
                <Plus className="h-3.5 w-3.5" /> Guardar no meu caderno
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
            <Card className="p-6 text-center text-sm text-muted">Sem versículos disponíveis.</Card>
          )}
        </div>
      </div>
    </div>
  );
}
