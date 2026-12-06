import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Eye,
  Layers,
  Plus,
  Search,
  Upload,
  Volume2,
} from 'lucide-react';
import type { LexiconEntry } from '../data/lexiconData';
import type { BlindTranslationRecord } from '../db/koineDb';
import { speakGreek } from '../lib/greekAudio';
import { parseImportedVersesJson, type MorphToken, type NtVerse } from '../lib/morphGntParser';
import { InternalLink } from '../lib/router';
import {
  calculateSM2,
  classifyFrequencyTier,
  createInitialSrsState,
  getTierLabel,
  isCardDue,
  previewNextIntervalDays,
  type FrequencyTier,
  type SrsCardState,
} from '../lib/sm2';

type LabSubTab = 'interlinear' | 'blind' | 'sm2';

interface TranslationLabViewProps {
  verses: NtVerse[];
  lexicon: LexiconEntry[];
  srsCards: Record<string, SrsCardState>;
  blindTranslations: Record<string, BlindTranslationRecord>;
  initialSubTab?: LabSubTab;
  onSaveBlindTranslation: (verseId: string, userText: string) => Promise<void>;
  onUpdateSrsCard: (card: SrsCardState) => Promise<void>;
  onAddWordToSrs: (token: MorphToken) => Promise<void>;
  onImportVerses: (verses: NtVerse[]) => Promise<void>;
}

export const TranslationLabView: React.FC<TranslationLabViewProps> = ({
  verses,
  lexicon,
  srsCards,
  blindTranslations,
  initialSubTab = 'interlinear',
  onSaveBlindTranslation,
  onUpdateSrsCard,
  onAddWordToSrs,
  onImportVerses,
}) => {
  const [subTab, setSubTab] = useState<LabSubTab>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVerseId, setSelectedVerseId] = useState<string>(verses[0]?.id ?? 'JHN.1.1');
  const [selectedToken, setSelectedToken] = useState<MorphToken | null>(
    verses[0]?.tokens[0] ?? null
  );
  const [addedFeedback, setAddedFeedback] = useState<string>('');
  const [importStatus, setImportStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Blind translation state
  const activeVerse = useMemo(
    () => verses.find((v) => v.id === selectedVerseId) ?? verses[0],
    [verses, selectedVerseId]
  );

  const [blindDraft, setBlindDraft] = useState<string>(
    blindTranslations[selectedVerseId]?.userText ?? ''
  );
  const [revealedVerses, setRevealedVerses] = useState<Record<string, boolean>>({});
  const [blindError, setBlindError] = useState<string>('');

  // SM-2 state
  const [tierFilter, setTierFilter] = useState<'all' | FrequencyTier>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  const filteredVerses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return verses;
    return verses.filter(
      (v) =>
        v.refLabel.toLowerCase().includes(q) ||
        v.greekText.toLowerCase().includes(q) ||
        v.almeidaPt.toLowerCase().includes(q)
    );
  }, [verses, searchQuery]);

  const handleSelectVerse = (v: NtVerse) => {
    setSelectedVerseId(v.id);
    setSelectedToken(v.tokens[0] ?? null);
    setBlindDraft(blindTranslations[v.id]?.userText ?? '');
    setBlindError('');
  };

  const handleSubmitBlind = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVerse) return;
    const trimmed = blindDraft.trim();
    if (trimmed.length < 3) {
      setBlindError('Digite sua tradução em português antes de comparar.');
      return;
    }
    setBlindError('');
    await onSaveBlindTranslation(activeVerse.id, trimmed);
    setRevealedVerses((prev) => ({ ...prev, [activeVerse.id]: true }));
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedVersesJson(text);
      await onImportVerses(parsed);
      setImportStatus({
        ok: true,
        msg: `${parsed.length} versículo(s) importado(s) para o IndexedDB offline.`,
      });
    } catch (err) {
      setImportStatus({
        ok: false,
        msg: err instanceof Error ? err.message : 'Erro ao importar JSON.',
      });
    } finally {
      e.target.value = '';
    }
  };

  // SM-2 Deck filtering
  const filteredLexicon = useMemo(() => {
    const sorted = [...lexicon].sort((a, b) => b.freqNT - a.freqNT);
    if (tierFilter === 'all') return sorted;
    return sorted.filter((entry) => classifyFrequencyTier(entry.freqNT) === tierFilter);
  }, [lexicon, tierFilter]);

  const dueCount = useMemo(
    () => filteredLexicon.filter((e) => isCardDue(srsCards[e.lemma])).length,
    [filteredLexicon, srsCards]
  );

  const currentLexEntry =
    filteredLexicon[cardIndex % Math.max(1, filteredLexicon.length)] ?? lexicon[0];
  const currentSrsState = currentLexEntry
    ? srsCards[currentLexEntry.lemma] ??
      createInitialSrsState(currentLexEntry.lemma, Date.now(), currentLexEntry.strongs)
    : undefined;

  const handleRateSm2 = async (quality: 1 | 3 | 4 | 5) => {
    if (!currentLexEntry || !currentSrsState) return;
    const stateWithStrongs: SrsCardState = {
      ...currentSrsState,
      strongs: currentSrsState.strongs ?? currentLexEntry.strongs,
    };
    const updated = calculateSM2(stateWithStrongs, quality);
    await onUpdateSrsCard(updated);
    setCardFlipped(false);
    setCardIndex((idx) => (idx + 1) % Math.max(1, filteredLexicon.length));
  };

  return (
    <div className="space-y-8">
      {/* Header & Sub-tab Navigation */}
      <div className="border-b border-[#E5E0D8] dark:border-slate-800 pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#B45309] dark:text-amber-400">
            Bancada Exegética 100% Offline (SBLGNT + IndexedDB)
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#1C1917] dark:text-white mt-1">
            Laboratório de Tradução Bíblica
          </h1>
        </div>

        <nav
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-1"
          aria-label="Modos do Laboratório"
        >
          <InternalLink
            href="/laboratorio/interlinear"
            onClick={() => setSubTab('interlinear')}
            aria-current={subTab === 'interlinear' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'interlinear'
                ? 'bg-[#1D4E89] text-white'
                : 'text-[#57534E] dark:text-slate-300 hover:text-[#1C1917] dark:hover:text-white'
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            Leitor Interlinear
          </InternalLink>
          <InternalLink
            href="/laboratorio/traducao-cegas"
            onClick={() => setSubTab('blind')}
            aria-current={subTab === 'blind' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'blind'
                ? 'bg-[#1D4E89] text-white'
                : 'text-[#57534E] dark:text-slate-300 hover:text-[#1C1917] dark:hover:text-white'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Tradução às Cegas
          </InternalLink>
          <InternalLink
            href="/laboratorio/vocabulario-sm2"
            onClick={() => setSubTab('sm2')}
            aria-current={subTab === 'sm2' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'sm2'
                ? 'bg-[#1D4E89] text-white'
                : 'text-[#57534E] dark:text-slate-300 hover:text-[#1C1917] dark:hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Caderno SM-2 ({dueCount} para revisar)
          </InternalLink>
        </nav>
      </div>

      {/* Verse Picker + Offline JSON Import (Shared for Interlinear & Blind) */}
      {(subTab === 'interlinear' || subTab === 'blind') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Passage List */}
          <aside className="lg:col-span-4 rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Filtrar passagens do Novo Testamento"
                placeholder="Buscar livro ou palavra (ex.: João, λόγος)..."
                className="w-full rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-[#1C1917] dark:text-slate-100 focus:outline-none focus:border-[#1D4E89]"
              />
            </div>

            <div className="max-h-[380px] overflow-y-auto space-y-1.5 pr-1">
              {filteredVerses.length === 0 ? (
                <p className="text-xs text-[#78716C] py-6 text-center">
                  Nenhuma passagem encontrada para “{searchQuery}”.
                </p>
              ) : (
                filteredVerses.map((v) => {
                  const isActive = activeVerse?.id === v.id;
                  const hasBlind = Boolean(blindTranslations[v.id]?.userText);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSelectVerse(v)}
                      className={`w-full text-left rounded-lg border p-3 transition-colors ${
                        isActive
                          ? 'border-[#1D4E89] bg-[#EEF4FB] dark:bg-blue-950/30 dark:border-blue-500'
                          : 'border-transparent hover:bg-[#FAF8F4] dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#1C1917] dark:text-white">
                          {v.refLabel}
                        </span>
                        {hasBlind && (
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400"
                            aria-label="Tradução salva"
                          />
                        )}
                      </div>
                      <p className="mt-1 font-greek text-sm text-[#57534E] dark:text-slate-400 truncate">
                        {v.greekText}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            <div className="pt-3 border-t border-[#E5E0D8] dark:border-slate-800">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileImport}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#D8D1C5] dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#1C1917] dark:text-slate-200 hover:bg-[#EFECE4] dark:hover:bg-slate-800"
              >
                <Upload className="h-3.5 w-3.5" />
                Importar SBLGNT / MorphGNT (.json)
              </button>
              {importStatus && (
                <p
                  className={`mt-2 text-xs ${
                    importStatus.ok
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {importStatus.msg}
                </p>
              )}
            </div>
          </aside>

          {/* Right Workspace */}
          {activeVerse && subTab === 'interlinear' && (
            <div className="lg:col-span-8 space-y-5">
              {/* Interactive Greek Verse Tokens */}
              <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] dark:border-slate-800 pb-4">
                  <div>
                    <span className="text-xs text-[#57534E] dark:text-slate-400">
                      Texto Crítico SBLGNT · Toque em qualquer palavra
                    </span>
                    <h2 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white">
                      {activeVerse.refLabel}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakGreek(activeVerse.greekText, 'erasmian')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D1C5] dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-[#1D4E89] dark:text-blue-300 hover:bg-[#EEF4FB] dark:hover:bg-slate-800"
                  >
                    <Volume2 className="h-4 w-4" />
                    Ouvir Versículo
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5 leading-loose">
                  {activeVerse.tokens.map((tok, idx) => {
                    const isSel =
                      selectedToken?.surface === tok.surface &&
                      selectedToken?.morphCode === tok.morphCode;
                    return (
                      <button
                        key={`${tok.surface}-${idx}`}
                        type="button"
                        onClick={() => {
                          setSelectedToken(tok);
                          setAddedFeedback('');
                          speakGreek(tok.surface, 'erasmian');
                        }}
                        className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                          isSel
                            ? 'border-[#1D4E89] bg-[#1D4E89] text-white'
                            : 'border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950 hover:border-[#1D4E89]'
                        }`}
                      >
                        <div className="font-greek text-xl font-bold leading-none">
                          {tok.surface}
                        </div>
                        <div
                          className={`mt-1 text-[11px] ${
                            isSel ? 'text-blue-100' : 'text-[#57534E] dark:text-slate-400'
                          }`}
                        >
                          {tok.glossPt}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeVerse.notesPt && (
                  <p className="mt-5 pt-4 border-t border-[#E5E0D8] dark:border-slate-800 text-xs leading-relaxed text-[#57534E] dark:text-slate-400">
                    <strong>Nota Exegética:</strong> {activeVerse.notesPt}
                  </p>
                )}
              </section>

              {/* Bottom Morphological & Lexical Card */}
              {selectedToken && (
                <section
                  data-testid="morph-inspector-card"
                  className="rounded-xl border border-[#1D4E89]/30 bg-[#EEF4FB] dark:bg-blue-950/30 dark:border-blue-800 p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-baseline gap-3">
                        <span className="font-greek text-3xl font-bold text-[#1C1917] dark:text-white">
                          {selectedToken.surface}
                        </span>
                        <span className="text-sm text-[#57534E] dark:text-slate-300">
                          Lema:{' '}
                          <strong className="font-greek text-lg text-[#1D4E89] dark:text-blue-300">
                            {selectedToken.lemma}
                          </strong>
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-mono text-[#57534E] dark:text-slate-400">
                        <span>Strong: {selectedToken.strongs}</span>
                        <span aria-hidden="true">·</span>
                        <span>Código: {selectedToken.morphCode}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          Frequência no NT: {selectedToken.freqNT}×
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={async () => {
                        await onAddWordToSrs(selectedToken);
                        setAddedFeedback(`“${selectedToken.lemma}” enviado para o Caderno SM-2.`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4E89] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163C6A]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Adicionar ao Caderno SM-2
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#1D4E89]/15">
                    <div>
                      <div className="text-xs font-semibold text-[#1D4E89] dark:text-blue-300">
                        Análise Morfológica Completa
                      </div>
                      <p className="mt-1 text-sm font-semibold text-[#1C1917] dark:text-white">
                        {selectedToken.parsingLabel}
                      </p>
                      <p className="mt-1 text-xs text-[#44403C] dark:text-slate-300">
                        Glosa contextual: <strong>{selectedToken.glossPt}</strong>
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#1D4E89] dark:text-blue-300">
                        Definição Léxica (Strong / Thayer)
                      </div>
                      <p className="mt-1 text-sm text-[#1C1917] dark:text-slate-200 leading-relaxed">
                        {selectedToken.lexiconDef}
                      </p>
                    </div>
                  </div>

                  {addedFeedback && (
                    <p className="mt-3 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      {addedFeedback}
                    </p>
                  )}
                </section>
              )}
            </div>
          )}

          {/* Blind Translation Mode */}
          {activeVerse && subTab === 'blind' && (
            <div className="lg:col-span-8 space-y-5">
              <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] dark:border-slate-800 pb-4">
                  <div>
                    <span className="text-xs text-[#57534E] dark:text-slate-400">
                      Modo Tradução às Cegas · Sem auxílio em português
                    </span>
                    <h2 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white">
                      {activeVerse.refLabel}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakGreek(activeVerse.greekText, 'erasmian')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D1C5] dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Ouvir Grego
                  </button>
                </div>

                <p className="mt-5 font-greek text-2xl md:text-3xl leading-relaxed text-[#1C1917] dark:text-white">
                  {activeVerse.greekText}
                </p>

                <form onSubmit={handleSubmitBlind} className="mt-6 space-y-3">
                  <label
                    htmlFor="blind-translation-input"
                    className="block text-sm font-semibold text-[#1C1917] dark:text-slate-200"
                  >
                    Sua tradução em português:
                  </label>
                  <textarea
                    id="blind-translation-input"
                    rows={3}
                    value={blindDraft}
                    onChange={(e) => setBlindDraft(e.target.value)}
                    placeholder="Traduza diretamente do grego observando casos, tempos verbais e conjunções..."
                    className="w-full rounded-lg border border-[#D8D1C5] dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-950 p-3.5 text-sm text-[#1C1917] dark:text-white focus:outline-none focus:border-[#1D4E89]"
                  />
                  {blindError && (
                    <p className="text-xs font-semibold text-red-700 dark:text-red-400">
                      {blindError}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#1D4E89] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163C6A]"
                    >
                      Confirmar e Comparar Traduções
                    </button>
                    {(revealedVerses[activeVerse.id] || Boolean(blindTranslations[activeVerse.id])) && (
                      <button
                        type="button"
                        onClick={() => {
                          setRevealedVerses((prev) => ({ ...prev, [activeVerse.id]: false }));
                          setBlindDraft('');
                        }}
                        className="rounded-lg border border-[#D8D1C5] dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-[#57534E] dark:text-slate-300 hover:bg-[#FAF8F4] dark:hover:bg-slate-800"
                      >
                        Nova Tentativa
                      </button>
                    )}
                    {blindTranslations[activeVerse.id]?.updatedAt && (
                      <span className="text-xs text-[#57534E] dark:text-slate-400">
                        Salva localmente no IndexedDB
                      </span>
                    )}
                  </div>
                </form>

                {(revealedVerses[activeVerse.id] || Boolean(blindTranslations[activeVerse.id])) && (
                  <div
                    data-testid="blind-comparison-panel"
                    className="mt-6 pt-6 border-t border-[#E5E0D8] dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4"
                  >
                    <div className="rounded-lg border border-[#1D4E89]/30 bg-[#EEF4FB] dark:bg-blue-950/30 p-4">
                      <div className="text-xs font-bold text-[#1D4E89] dark:text-blue-300">
                        Sua Tradução
                      </div>
                      <p className="mt-2 text-sm text-[#1C1917] dark:text-slate-100 leading-relaxed">
                        {blindTranslations[activeVerse.id]?.userText || blindDraft}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950 p-4">
                      <div className="text-xs font-bold text-[#B45309] dark:text-amber-400">
                        Tradução Literal (Morfossintática)
                      </div>
                      <p className="mt-2 text-sm text-[#1C1917] dark:text-slate-200 leading-relaxed">
                        {activeVerse.literalPt}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950 p-4">
                      <div className="text-xs font-bold text-[#57534E] dark:text-slate-400">
                        Tradução Clássica (Almeida)
                      </div>
                      <p className="mt-2 text-sm text-[#1C1917] dark:text-slate-200 leading-relaxed">
                        {activeVerse.almeidaPt}
                      </p>
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      )}

      {/* 3. Caderno de Vocabulário por Frequência (SM-2) */}
      {subTab === 'sm2' && (
        <div className="space-y-6">
          {/* Frequency Tier Filter */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                'all',
                'core_50plus',
                'frequent_20_49',
                'intermediate_10_19',
                'rare_2_9',
                'hapax',
              ] as const
            ).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => {
                  setTierFilter(tier);
                  setCardIndex(0);
                  setCardFlipped(false);
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  tierFilter === tier
                    ? 'border-[#1D4E89] bg-[#1D4E89] text-white'
                    : 'border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 text-[#57534E] dark:text-slate-300 hover:border-[#1D4E89]'
                }`}
              >
                {tier === 'all' ? `Todas (${lexicon.length})` : getTierLabel(tier)}
              </button>
            ))}
          </div>

          {currentLexEntry && currentSrsState ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Active SM-2 Flashcard */}
              <section className="lg:col-span-7 rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E] dark:text-slate-400">
                  <span>
                    {getTierLabel(classifyFrequencyTier(currentLexEntry.freqNT))} ·{' '}
                    <span className="font-mono">{currentLexEntry.freqNT}× no NT</span>
                  </span>
                  <span className="font-mono">
                    {currentLexEntry.strongs} · Repetições: {currentSrsState.repetitions} · EF:{' '}
                    {currentSrsState.easeFactor.toFixed(2)}
                  </span>
                </div>

                <div className="my-8 text-center">
                  <div className="font-greek text-5xl font-bold text-[#1C1917] dark:text-white">
                    {currentLexEntry.lemma}
                  </div>
                  <div className="mt-2 font-mono text-sm text-[#57534E] dark:text-slate-400">
                    {currentLexEntry.transliteration} · {currentLexEntry.pos}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakGreek(currentLexEntry.lemma, 'erasmian')}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#D8D1C5] dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-[#1D4E89] dark:text-blue-300 hover:bg-[#EEF4FB] dark:hover:bg-slate-800"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Pronunciar
                  </button>
                </div>

                {!cardFlipped ? (
                  <button
                    type="button"
                    onClick={() => setCardFlipped(true)}
                    className="w-full rounded-lg bg-[#1D4E89] py-3 text-sm font-semibold text-white hover:bg-[#163C6A]"
                  >
                    Revelar Significado e Definição
                  </button>
                ) : (
                  <div className="space-y-5 border-t border-[#E5E0D8] dark:border-slate-800 pt-5">
                    <div>
                      <div className="text-xs font-semibold text-[#B45309] dark:text-amber-400">
                        Significado em Português
                      </div>
                      <p className="mt-1 font-display text-2xl font-bold text-[#1C1917] dark:text-white">
                        {currentLexEntry.glossPt}
                      </p>
                      <p className="mt-2 text-sm text-[#44403C] dark:text-slate-300 leading-relaxed">
                        {currentLexEntry.definitionPt}
                      </p>
                      <p className="mt-2 text-xs text-[#57534E] dark:text-slate-400">
                        Ocorrência ({currentLexEntry.exampleRef}):{' '}
                        <span className="font-greek text-sm font-semibold text-[#1C1917] dark:text-white">
                          {currentLexEntry.exampleGreek}
                        </span>
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#57534E] dark:text-slate-400 mb-2">
                        Avalie sua lembrança (Algoritmo SM-2):
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <button
                          type="button"
                          onClick={() => handleRateSm2(1)}
                          className="rounded-lg border border-red-700/30 bg-red-50 dark:bg-red-950/30 py-2.5 px-3 text-xs font-semibold text-red-900 dark:text-red-200 hover:bg-red-100"
                        >
                          Esqueci ({previewNextIntervalDays(currentSrsState, 1)}d)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRateSm2(3)}
                          className="rounded-lg border border-amber-700/30 bg-amber-50 dark:bg-amber-950/30 py-2.5 px-3 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100"
                        >
                          Difícil ({previewNextIntervalDays(currentSrsState, 3)}d)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRateSm2(4)}
                          className="rounded-lg border border-[#1D4E89]/30 bg-[#EEF4FB] dark:bg-blue-950/40 py-2.5 px-3 text-xs font-semibold text-[#1D4E89] dark:text-blue-200 hover:bg-blue-100"
                        >
                          Bom ({previewNextIntervalDays(currentSrsState, 4)}d)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRateSm2(5)}
                          className="rounded-lg border border-emerald-700/30 bg-emerald-50 dark:bg-emerald-950/30 py-2.5 px-3 text-xs font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100"
                        >
                          Fácil ({previewNextIntervalDays(currentSrsState, 5)}d)
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* Frequency Vocabulary Index */}
              <aside className="lg:col-span-5 rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E0D8] dark:border-slate-800">
                  <h3 className="text-sm font-bold text-[#1C1917] dark:text-white">
                    Vocabulário por Frequência ({filteredLexicon.length})
                  </h3>
                  <span className="font-mono text-xs text-[#57534E] dark:text-slate-400">
                    {dueCount} pendentes
                  </span>
                </div>
                <div className="mt-2 max-h-[380px] overflow-y-auto divide-y divide-[#E5E0D8]/60 dark:divide-slate-800">
                  {filteredLexicon.map((item, idx) => {
                    const cardState = srsCards[item.lemma];
                    const due = isCardDue(cardState);
                    const isCurrent = item.lemma === currentLexEntry.lemma;
                    return (
                      <button
                        key={item.lemma}
                        type="button"
                        onClick={() => {
                          setCardIndex(idx);
                          setCardFlipped(false);
                        }}
                        className={`w-full text-left py-2.5 px-2.5 rounded-lg flex items-center justify-between gap-2 transition-colors ${
                          isCurrent
                            ? 'bg-[#EEF4FB] dark:bg-blue-950/30'
                            : 'hover:bg-[#FAF8F4] dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="font-greek text-base font-bold text-[#1C1917] dark:text-white">
                            {item.lemma}
                          </span>
                          <span className="ml-2 text-xs text-[#57534E] dark:text-slate-400 truncate">
                            {item.glossPt}
                          </span>
                        </div>
                        <div className="text-right shrink-0 font-mono text-[11px] tabular-nums">
                          <span className="text-[#57534E] dark:text-slate-400">
                            {item.freqNT}×
                          </span>
                          <span
                            className={`ml-2 ${
                              due
                                ? 'text-[#B45309] dark:text-amber-400 font-semibold'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {due ? 'Revisar' : `${cardState?.interval ?? 1}d`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </aside>
            </div>
          ) : (
            <p className="text-sm text-[#57534E]">Nenhuma palavra encontrada nesta faixa.</p>
          )}
        </div>
      )}
    </div>
  );
};
