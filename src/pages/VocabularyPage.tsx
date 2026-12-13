import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookmarkPlus, Brain, Check, ChevronRight, Eye, Loader2, RotateCcw, Search, Volume2 } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import TranslationLabView from '../components/TranslationLabView';
import { GreekRichText } from '../components/GreekRichText';
import {
  getNativeLexiconEntry,
  getNativeStrongsOccurrences,
  searchNativeLexicon,
  type NativeLexiconSearchHit,
  type NativeVerseSearchHit,
} from '../db/nativeCorpusRepository';
import { Card, PageHeader, Pill, PrimaryButton, ProgressBar, SecondaryButton, SegmentedControl, Sheet } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import type { LexiconEntry } from '../data/lexiconData';
import { peterChapterKeys, type PeterLetter } from '../data/letters/peterVocabulary';
import { ONE_JOHN_SRS_KEYS, oneJohnChapterKeys } from '../data/letters/oneJohnVocabulary';
import { TWO_JOHN_SRS_KEYS } from '../data/letters/twoJohnVocabulary';
import { getAcademyLessonById } from '../data/academy';
import { useProgress } from '../hooks/useProgress';
import { stripGreekDiacritics } from '../lib/greekPhonetics';
import {
  classifyFrequencyTier,
  getTierLabel,
  previewNextIntervalDays,
  type FrequencyTier,
  type SrsCardState,
} from '../lib/sm2';
import { hapticsAdapter } from '../native/haptics';
import { curatedBandForStrong, isStudyBand, selectReviewQueues, STUDY_BANDS } from '../lib/studyPath';
import { ttsAdapter } from '../native/tts';

type VocabTab = 'sm2' | 'lexico' | 'interlinear';

function normText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function formatPreview(days: number, quality: number): string {
  if (quality < 3) return '10 min';
  if (days <= 0) return '<1d';
  return `${days}d`;
}

function SrsReviewPanel() {
  const { snapshot, repo } = useProgress();
  const { settings } = useSettings();
  const [params] = useSearchParams();
  const rawBand = params.get('faixa');
  const band = isStudyBand(rawBand) ? rawBand : null;
  const bandLabel = STUDY_BANDS.find((item) => item.id === band)?.title;
  const lessonParam = params.get('licao');
  const candidate = getAcademyLessonById(lessonParam ?? undefined);
  const lesson = candidate?.id === lessonParam ? candidate : undefined;
  const letterParam = params.get('carta');
  const isTwoJohn = letterParam === '2joao';
  const isOneJohn = letterParam === '1joao';
  const isPeter = letterParam === '1pedro' || letterParam === '2pedro';
  const chapterParam = params.get('capitulo');
  const chapterValid = chapterParam === null || ((isOneJohn || letterParam === '1pedro') && /^[1-5]$/.test(chapterParam)) || (letterParam === '2pedro' && /^[1-3]$/.test(chapterParam));
  const invalidFilter = Boolean((params.has('faixa') && !band) || (params.has('licao') && !lesson) || (params.has('carta') && !isTwoJohn && !isOneJohn && !isPeter) || !chapterValid);
  const allowedKeys = useMemo(() => {
    if (invalidFilter) return new Set<string>();
    const letterKeys = isTwoJohn ? TWO_JOHN_SRS_KEYS : isOneJohn ? (chapterParam ? oneJohnChapterKeys(Number(chapterParam)) : ONE_JOHN_SRS_KEYS) : isPeter ? peterChapterKeys(letterParam as PeterLetter, chapterParam ? Number(chapterParam) : undefined) : undefined;
    if (lesson && letterKeys) return new Set(lesson.blocks.lexico.items.map(item => item.strongs).filter(key => letterKeys.has(key)));
    return lesson ? new Set(lesson.blocks.lexico.items.map(item => item.strongs)) : letterKeys;
  }, [invalidFilter, lesson, isTwoJohn, isOneJohn, isPeter, letterParam, chapterParam]);
  const [direction, setDirection] = useState<'gr-pt' | 'pt-gr'>('gr-pt');
  const [includeNew, setIncludeNew] = useState(true);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [sessionStats, setSessionStats] = useState({ done: 0, hits: 0, lapses: 0 });
  const [startXp, setStartXp] = useState(0);

  const { dueReviews, newEntries } = useMemo(
    () => selectReviewQueues(snapshot.lexicon, snapshot.srsCards, band, undefined, allowedKeys),
    [snapshot.lexicon, snapshot.srsCards, band, allowedKeys],
  );
  const mastered = useMemo(
    () => Object.values(snapshot.srsCards).filter((c) => c.repetitions >= 2 && c.interval >= 6 && (!band || curatedBandForStrong(c.strongs) === band) && (!allowedKeys || allowedKeys.has(c.strongs))).length,
    [snapshot.srsCards, band, allowedKeys],
  );

  const startSession = () => {
    const dueKeys = dueReviews.map((c) => c.strongs);
    const newKeys = includeNew ? newEntries.slice(0, 10).map((e) => e.strongs) : [];
    const combined = [...dueKeys, ...newKeys];
    if (combined.length === 0) return;
    setStartXp(snapshot.xpTotal);
    setQueue(combined);
    setQIdx(0);
    setRevealed(false);
    setSessionStats({ done: 0, hits: 0, lapses: 0 });
  };

  const activeKey = queue?.[qIdx];
  const activeCard: SrsCardState | undefined = activeKey ? snapshot.srsCards[activeKey] : undefined;
  const activeEntry: LexiconEntry | undefined = activeKey
    ? snapshot.lexicon.find((e) => e.strongs === activeKey)
    : undefined;

  const gradeCard = useCallback(
    async (quality: 0 | 3 | 4 | 5) => {
      if (!revealed || !activeCard || !queue) return;
      void hapticsAdapter.selection();
      await repo.reviewSrsCard(activeCard, quality);
      const ok = quality >= 3;
      setSessionStats((s) => ({ done: s.done + 1, hits: s.hits + (ok ? 1 : 0), lapses: s.lapses + (ok ? 0 : 1) }));
      setRevealed(false);

      if (!ok) {
        // Reaparece no fim da fila atual para reaprendizagem imediata (uma vez)
        const alreadyRequeued = queue.filter((k) => k === activeCard.strongs).length > 1;
        if (!alreadyRequeued && queue.length < 80) {
          setQueue((q) => (q ? [...q, activeCard.strongs] : q));
        }
      }
      setQIdx((i) => i + 1);
    },
    [revealed, activeCard, queue, repo],
  );

  // Atalhos: Espaço revela; 1=Errei, 2=Difícil, 3=Bom, 4=Fácil
  useEffect(() => {
    if (!queue) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.matches('input, textarea, select')) return;
      if (e.code === 'Space' && !revealed) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed) {
        if (e.key === '1') void gradeCard(0);
        else if (e.key === '2') void gradeCard(3);
        else if (e.key === '3') void gradeCard(4);
        else if (e.key === '4') void gradeCard(5);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [queue, revealed, gradeCard]);

  if (queue) {
    if (!activeKey || !activeCard) {
      return (
        <Card className="p-6 sm:p-8 text-center space-y-4 max-w-xl mx-auto">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-200 flex items-center justify-center">
            <Check className="h-8 w-8" />
          </div>
          <h2 className="font-display text-3xl font-bold text-fg">Sessão concluída!</h2>
          <p className="text-sm text-muted">
            {sessionStats.done} revisões · {sessionStats.hits} recordadas · {sessionStats.lapses} reaprendidas.
            {snapshot.xpTotal > startXp
              ? ` Ganhou +${snapshot.xpTotal - startXp} XP nesta sessão.`
              : ' Limite diário de XP em revisões SM-2 já atingido (máx. 120 XP/dia).'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <SecondaryButton onClick={() => setQueue(null)}>Voltar ao resumo</SecondaryButton>
            <Link
              to="/jogos/tinta"
              className="tap-target inline-flex items-center rounded-xl bg-burgundy px-5 text-sm font-semibold text-parchment dark:bg-gold dark:text-navy"
            >
              Jogar Tinta do Escriba →
            </Link>
          </div>
        </Card>
      );
    }

    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Pill tone="burgundy">
            Cartão {Math.min(qIdx + 1, queue.length)}/{queue.length}
          </Pill>
          {isPeter && <Link to={`/academia/cartas/${letterParam}/vocabulario`} className="min-h-9 text-xs font-semibold text-burgundy dark:text-gold underline inline-flex items-center">Voltar a {letterParam === '1pedro' ? '1 Pedro' : '2 Pedro'}</Link>}
          {isOneJohn && <Link to="/academia/cartas/1joao/vocabulario" className="min-h-9 text-xs font-semibold text-burgundy dark:text-gold underline inline-flex items-center">Voltar a 1 João</Link>}
          {isTwoJohn && <Link to="/academia/cartas/2joao/revisao" className="min-h-9 text-xs font-semibold text-burgundy dark:text-gold underline inline-flex items-center">Voltar a 2 João</Link>}
          {lesson && <Link to={`/academia/${lesson.id}/lexico`} className="min-h-9 text-xs font-semibold text-burgundy dark:text-gold underline inline-flex items-center">Voltar à lição</Link>}
          <button
            type="button"
            onClick={() => setQueue(null)}
            className="min-h-9 text-xs font-semibold text-muted underline"
          >
            Terminar sessão
          </button>
        </div>
        <ProgressBar value={qIdx} max={queue.length} tone="burgundy" />

        <Card className="overflow-hidden">
          <div className="bg-navy text-parchment p-6 sm:p-8 text-center min-h-[200px] flex flex-col items-center justify-center relative">
            <span className="absolute top-3 left-4 text-[10px] uppercase tracking-widest text-on-dark-muted">
              {direction === 'gr-pt' ? 'Grego → Português' : 'Português → Grego'} · {activeCard.strongs}
            </span>
            {direction === 'gr-pt' ? (
              <h2 className="font-greek text-5xl sm:text-6xl font-bold text-gold-light leading-tight">{activeCard.lemma}</h2>
            ) : (
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-gold-light leading-tight">
                {activeEntry?.glossPt ?? 'Lema grego?'}
              </h2>
            )}
            <p className="text-xs text-on-dark-muted mt-3">{activeEntry?.pos ?? ''}</p>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            {!revealed ? (
              <PrimaryButton className="w-full min-h-14 text-base" onClick={() => setRevealed(true)}>
                <Eye className="h-5 w-5" /> Revelar resposta <span className="hidden sm:inline opacity-70 text-xs">(Espaço)</span>
              </PrimaryButton>
            ) : (
              <>
                <div className="text-center space-y-2">
                  {direction === 'pt-gr' && (
                    <p className="font-greek text-4xl font-bold text-burgundy dark:text-gold">{activeCard.lemma}</p>
                  )}
                  <p className="font-display italic text-lg text-muted">
                    {activeEntry?.transliteration ?? ''}
                  </p>
                  <p className="font-display text-2xl font-bold text-fg">{activeEntry?.glossPt ?? activeCard.lemma}</p>
                  {activeEntry?.definitionPt && (
                    <p className="text-sm text-fg/85 max-w-lg mx-auto leading-relaxed">{activeEntry.definitionPt}</p>
                  )}
                  {activeEntry?.exampleGreek && (
                    <p className="text-sm text-muted pt-1">
                      <strong>{activeEntry.exampleRef}:</strong>{' '}
                      <span className="font-greek text-lg text-fg">{activeEntry.exampleGreek}</span>
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      void ttsAdapter.speak({
                        text: activeEntry?.exampleGreek || activeCard.lemma,
                        lang: 'el-GR',
                        fallbackSystem: settings.pronunciation,
                      })
                    }
                    className="min-h-10 inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy dark:text-gold"
                  >
                    <Volume2 className="h-4 w-4" /> Ouvir pronúncia
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-line">
                  {(
                    [
                      { q: 0 as const, label: 'Errei', key: '1', cls: 'border-danger/40 text-danger hover:bg-danger-soft' },
                      { q: 3 as const, label: 'Difícil', key: '2', cls: 'border-gold/50 text-gold-deep dark:text-gold hover:bg-gold/10' },
                      { q: 4 as const, label: 'Bom', key: '3', cls: 'border-burgundy/40 text-burgundy dark:text-gold-light hover:bg-burgundy/5' },
                      { q: 5 as const, label: 'Fácil', key: '4', cls: 'border-success/40 text-success dark:text-emerald-300 hover:bg-success-soft' },
                    ] as const
                  ).map((b) => (
                    <button
                      key={b.q}
                      type="button"
                      onClick={() => void gradeCard(b.q)}
                      className={`min-h-14 rounded-xl border-2 bg-card px-2 py-2 text-center font-semibold transition-colors ${b.cls}`}
                    >
                      <span className="block text-sm font-bold">{b.label}</span>
                      <span className="block font-mono text-[11px] opacity-80 mt-0.5">
                        {formatPreview(previewNextIntervalDays(activeCard, b.q), b.q)}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {invalidFilter && <p role="alert" className="rounded-xl border border-line p-3 text-sm">Filtro não reconhecido; nenhuma sessão será iniciada. <Link to="/vocabulario/sm2" className="font-bold underline">Abrir revisão geral</Link>.</p>}
      {lesson && <p className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm">Léxico da lição <strong>{lesson.code}</strong>: só entram palavras desta lição que já tenham cartão. <Link to={`/academia/${lesson.id}/lexico`} className="font-bold underline text-burgundy dark:text-gold">Voltar à lição e adicionar os lemas</Link>.</p>}
      {isPeter && !invalidFilter && <p className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm">Seleção de <strong>{letterParam === '1pedro' ? '1 Pedro' : '2 Pedro'}{chapterParam ? ` · capítulo ${chapterParam}` : ''}</strong>: só entram cartões já existentes, devidos ou ainda não iniciados. <Link to={`/academia/cartas/${letterParam}/vocabulario`} className="font-bold underline text-burgundy dark:text-gold">Voltar à carta</Link>.</p>}
      {isOneJohn && <p className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm">Seleção de <strong>1 João{chapterParam ? ` · capítulo ${chapterParam}` : ''}</strong>: só entram cartões já existentes, devidos ou ainda não iniciados. <Link to="/academia/cartas/1joao/vocabulario" className="font-bold underline text-burgundy dark:text-gold">Voltar à carta</Link>.</p>}
      {isTwoJohn && <p className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm">Seleção de <strong>2 João</strong>: só entram cartões já existentes, devidos ou ainda não iniciados. <Link to="/academia/cartas/2joao/revisao" className="font-bold underline text-burgundy dark:text-gold">Voltar à carta</Link>.</p>}
      {bandLabel && <p className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm">Sessão filtrada: <strong>{bandLabel}</strong> · apenas o vocabulário curado desta faixa. <Link to="/vocabulario/sm2" className="underline font-bold text-burgundy dark:text-gold">Remover filtro</Link></p>}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Devidos hoje</p>
          <p className="font-display text-4xl font-bold text-burgundy dark:text-gold mt-1 tabular-nums">{dueReviews.length}</p>
          <p className="text-xs text-muted">Cartões já estudados na data de revisão</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Novos no léxico</p>
          <p className="font-display text-4xl font-bold text-fg mt-1 tabular-nums">{newEntries.length}</p>
          <p className="text-xs text-muted">Ordenados por frequência no NT (até 10/sessão)</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Revisão ≥ 6 dias</p>
          <p className="font-display text-4xl font-bold text-success dark:text-emerald-300 mt-1 tabular-nums">{mastered}</p>
          <p className="text-xs text-muted">Intervalo ≥ 6 dias e repetição ≥ 2; não comprova domínio</p>
        </Card>
      </div>

      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-fg">Sessão de Repetição Espaçada</h2>
            <p className="text-sm text-muted mt-0.5">
              Algoritmo SM-2 por código Strong. +2 XP por revisão (máx. 120 XP/dia).
            </p>
          </div>
          <Brain className="h-7 w-7 text-burgundy dark:text-gold" />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-line p-1 bg-card-alt/30">
            <button
              type="button"
              aria-pressed={direction === 'gr-pt'}
              onClick={() => setDirection('gr-pt')}
              className={`min-h-10 rounded-lg px-3 text-xs font-semibold ${
                direction === 'gr-pt' ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'text-muted'
              }`}
            >
              Grego → Português
            </button>
            <button
              type="button"
              aria-pressed={direction === 'pt-gr'}
              onClick={() => setDirection('pt-gr')}
              className={`min-h-10 rounded-lg px-3 text-xs font-semibold ${
                direction === 'pt-gr' ? 'bg-burgundy text-parchment dark:bg-gold dark:text-navy' : 'text-muted'
              }`}
            >
              Português → Grego
            </button>
          </div>

          <label className="min-h-11 inline-flex items-center gap-2 text-sm text-fg cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeNew}
              onChange={(e) => setIncludeNew(e.target.checked)}
              className="h-4 w-4 accent-burgundy dark:accent-gold"
            />
            Incluir até 10 palavras novas
          </label>
        </div>

        <PrimaryButton onClick={startSession} disabled={dueReviews.length === 0 && (!includeNew || newEntries.length === 0)}>
          <RotateCcw className="h-4 w-4" />
          {dueReviews.length === 0 && !includeNew
            ? 'Nenhuma revisão devida agora'
            : `Iniciar sessão (${dueReviews.length + (includeNew ? Math.min(10, newEntries.length) : 0)} cartões)`}
        </PrimaryButton>
      </Card>
    </div>
  );
}

const TIER_FILTERS: Array<{ id: FrequencyTier | 'all'; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'core_50plus', label: 'Núcleo 50+' },
  { id: 'frequent_20_49', label: '20–49×' },
  { id: 'intermediate_10_19', label: '10–19×' },
  { id: 'rare_2_9', label: '2–9×' },
  { id: 'hapax', label: 'Hapax (1×)' },
];

type LexScope = 'curated' | 'all' | 'srs';

const EMPTY_LEX_HITS: NativeLexiconSearchHit[] = [];
const EMPTY_OCCS: NativeVerseSearchHit[] = [];

function LexiconBrowser() {
  const { snapshot, repo } = useProgress();
  const { settings } = useSettings();
  const [searchParams] = useSearchParams();
  const initialLemma = searchParams.get('lemma');
  const initialMatch = initialLemma
    ? snapshot.lexicon.find((e) => e.lemma === initialLemma)?.strongs
    : undefined;
  const [query, setQuery] = useState(() => (initialLemma && !initialMatch ? initialLemma : ''));
  const [scope, setScope] = useState<LexScope>(() =>
    initialLemma && !snapshot.lexicon.some((e) => e.lemma === initialLemma && e.curated !== false) ? 'all' : 'curated',
  );
  const [tier, setTier] = useState<FrequencyTier | 'all'>('all');
  const [pos, setPos] = useState<string>('all');
  const [selectedStrongs, setSelectedStrongs] = useState<string>(
    () => searchParams.get('strongs') ?? initialMatch ?? 'G3056',
  );
  const [detailOpen, setDetailOpen] = useState(() => Boolean(searchParams.get('lemma') || searchParams.get('strongs')));
  const [nativeLex, setNativeLex] = useState<{ key: string; hits: NativeLexiconSearchHit[]; loading: boolean }>({
    key: '',
    hits: EMPTY_LEX_HITS,
    loading: false,
  });
  const [loadedEntry, setLoadedEntry] = useState<{ strongs: string; entry: LexiconEntry | null }>({
    strongs: '',
    entry: null,
  });
  const [occState, setOccState] = useState<{ strongs: string; hits: NativeVerseSearchHit[] }>({
    strongs: '',
    hits: EMPTY_OCCS,
  });
  const [justAdded, setJustAdded] = useState<string | null>(null);

  // Pesquisa SQLite FTS5 em todos os 5.332 Strong quando scope === 'all'
  useEffect(() => {
    if (scope !== 'all') return;
    let cancelled = false;
    const captured = query;
    const timer = window.setTimeout(() => {
      setNativeLex((s) => ({ ...s, loading: true }));
      void searchNativeLexicon(captured, 120, false).then((hits) => {
        if (!cancelled) setNativeLex({ key: captured, hits, loading: false });
      });
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [scope, query]);

  const posOptions = useMemo(() => {
    const source =
      scope === 'all'
        ? [...snapshot.lexicon.map((e) => e.pos), 'Preposição', 'Partícula', 'Advérbio', 'Numeral']
        : snapshot.lexicon.map((e) => e.pos);
    return [...new Set(source)].sort((a, b) => a.localeCompare(b, 'pt'));
  }, [scope, snapshot.lexicon]);

  type BrowserRow = {
    strongs: string;
    lemma: string;
    glossPt: string;
    freqNT: number;
    pos: string;
    curated: boolean;
  };

  const rows: BrowserRow[] = useMemo(() => {
    if (scope === 'all') {
      const hits = nativeLex.key === query ? nativeLex.hits : EMPTY_LEX_HITS;
      return hits.filter(
        (h) =>
          (tier === 'all' || classifyFrequencyTier(h.freqNT) === tier) &&
          (pos === 'all' || h.pos === pos || h.pos.startsWith(pos)),
      );
    }
    const rawQ = query.trim();
    const q = normText(rawQ);
    const strongQ = rawQ.replace(/^[Gg]/, '');
    return snapshot.lexicon
      .filter((e) => {
        if (scope === 'srs' && !snapshot.srsCards[e.strongs]) return false;
        if (tier !== 'all' && classifyFrequencyTier(e.freqNT) !== tier) return false;
        if (pos !== 'all' && e.pos !== pos) return false;
        if (!q) return true;
        return (
          stripGreekDiacritics(e.lemma).includes(stripGreekDiacritics(rawQ)) ||
          (stripGreekDiacritics(e.exampleGreek).includes(stripGreekDiacritics(rawQ)) && /[\u0370-\u03ff]/i.test(rawQ)) ||
          normText(e.glossPt).includes(q) ||
          normText(e.definitionPt).includes(q) ||
          normText(e.transliteration).includes(q) ||
          e.strongs.toLowerCase().includes(q) ||
          (/^\d+$/.test(strongQ) && e.strongs === `G${Number.parseInt(strongQ, 10)}`)
        );
      })
      .map((e) => ({
        strongs: e.strongs,
        lemma: e.lemma,
        glossPt: e.glossPt,
        freqNT: e.freqNT,
        pos: e.pos,
        curated: e.curated !== false,
      }));
  }, [scope, nativeLex, query, tier, pos, snapshot.lexicon, snapshot.srsCards]);

  const deepLinkedKey = searchParams.get('strongs') ?? (initialLemma ? selectedStrongs : null);
  const activeKey =
    (deepLinkedKey && selectedStrongs === deepLinkedKey) || rows.some((r) => r.strongs === selectedStrongs)
      ? selectedStrongs
      : (rows[0]?.strongs ?? selectedStrongs);

  useEffect(() => {
    if (!activeKey) return;
    let cancelled = false;
    if (!snapshot.lexicon.some((e) => e.strongs === activeKey)) {
      void getNativeLexiconEntry(activeKey).then((entry) => {
        if (!cancelled) setLoadedEntry({ strongs: activeKey, entry });
      });
    }
    void getNativeStrongsOccurrences(activeKey, 3).then((hits) => {
      if (!cancelled) setOccState({ strongs: activeKey, hits });
    });
    return () => {
      cancelled = true;
    };
  }, [activeKey, snapshot.lexicon]);

  const selected: LexiconEntry | undefined =
    snapshot.lexicon.find((e) => e.strongs === activeKey) ??
    (loadedEntry.strongs === activeKey ? (loadedEntry.entry ?? undefined) : undefined);

  const selectedCard = selected ? snapshot.srsCards[selected.strongs] : undefined;
  const occurrences = occState.strongs === activeKey ? occState.hits : EMPTY_OCCS;
  const totalLabel =
    scope === 'all' ? '5.332 Strong no NT' : scope === 'srs' ? `${Object.keys(snapshot.srsCards).length} no baralho` : `${snapshot.lexicon.length} curados PT`;

  const addSelectedToSrs = async () => {
    if (!selected || selectedCard) return;
    const card = await repo.addWordToSrs({
      lemma: selected.lemma,
      strongs: selected.strongs,
      glossPt: selected.glossPt,
      lexiconDef: selected.definitionPt,
      pos: selected.pos,
      freqNT: selected.freqNT,
      surface: selected.exampleGreek || selected.lemma,
      exampleRef: selected.exampleRef,
    });
    if (card) {
      void hapticsAdapter.success();
      setJustAdded(card.strongs);
      window.setTimeout(() => setJustAdded(null), 1800);
    }
  };

  const detailBody = selected ? (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold">
            {selected.strongs} · {selected.pos}
          </p>
          <h2 lang="grc" className="font-greek text-4xl sm:text-5xl font-bold text-fg mt-1 leading-tight">
            {selected.lemma}
          </h2>
          <p className="font-display italic text-lg text-muted">{selected.transliteration}</p>
        </div>
        <button
          type="button"
          onClick={() => void ttsAdapter.speak({ text: selected.lemma, lang: 'el-GR', fallbackSystem: settings.pronunciation })}
          aria-label={`Ouvir ${selected.lemma}`}
          className="tap-target rounded-xl border border-line bg-elevated text-burgundy dark:text-gold inline-flex items-center justify-center shrink-0"
        >
          <Volume2 className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {selected.curated !== false ? (
          <Pill tone="success">Curado em português</Pill>
        ) : (
          <Pill tone="neutral">Base Strong/Dodson (EN)</Pill>
        )}
        <Pill tone="gold">{getTierLabel(classifyFrequencyTier(selected.freqNT))}</Pill>
        {selected.root && <Pill tone="neutral">Raiz: {selected.root}</Pill>}
        {selectedCard?.lastReviewed ? (
          <Pill tone="success">SM-2: rep {selectedCard.repetitions} · EF {selectedCard.easeFactor.toFixed(2)}</Pill>
        ) : selectedCard ? (
          <Pill tone="burgundy">No baralho SM-2</Pill>
        ) : (
          <Pill tone="neutral">Fora do seu baralho</Pill>
        )}
      </div>

      <div>
        <p className="font-display text-2xl font-bold text-fg">{selected.glossPt}</p>
        <p className="text-sm text-fg/90 leading-relaxed mt-1.5">
          <GreekRichText text={selected.definitionPt} />
        </p>
      </div>

      <div className="rounded-xl border border-line bg-card-alt/25 p-4 space-y-2">
        <p className="text-xs font-bold text-burgundy dark:text-gold">Primeira ocorrência · {selected.exampleRef}</p>
        <p lang="grc" className="font-greek text-xl text-fg leading-relaxed">{selected.exampleGreek}</p>
        {occurrences.length > 0 && (
          <div className="pt-2 border-t border-line space-y-1">
            <p className="text-[11px] font-semibold text-muted">Ocorrências reais no NT ({selected.freqNT}× no total):</p>
            {occurrences.map((o) => (
              <Link
                key={o.id}
                to={`/traducao?verso=${encodeURIComponent(o.id)}`}
                className="block rounded-lg px-2 py-1.5 hover:bg-black/5 dark:hover:bg-white/5"
              >
                <span className="block text-[11px] font-bold text-fg">{o.refLabel}</span>
                <span className="block font-greek text-sm text-muted truncate">{o.greekText}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {justAdded === selected.strongs ? (
          <Pill tone="success" className="min-h-10 px-3">
            <Check className="h-3.5 w-3.5" /> Adicionado ao SM-2!
          </Pill>
        ) : (
          !selectedCard && (
            <PrimaryButton className="min-h-10 text-xs" onClick={() => void addSelectedToSrs()}>
              <BookmarkPlus className="h-3.5 w-3.5" /> Adicionar ao SM-2
            </PrimaryButton>
          )
        )}
        <Link
          to={`/traducao?q=${encodeURIComponent(selected.strongs)}`}
          className="min-h-10 inline-flex items-center rounded-xl border border-line bg-card px-4 text-xs font-semibold text-fg hover:border-burgundy/50"
        >
          Ver todas no NT →
        </Link>
      </div>
    </div>
  ) : null;

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-2">
        <label className="relative block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              scope === 'all'
                ? 'Pesquisar nos 5.332 Strong (grego, PT, EN, G5443)…'
                : 'Pesquisar lema, glosa PT, transliteração ou Strong…'
            }
            aria-label="Pesquisar no léxico Strong"
            className="w-full min-h-11 rounded-xl border border-line bg-card pl-10 pr-3 text-sm text-fg placeholder:text-muted/70 focus:border-burgundy dark:focus:border-gold focus:outline-none"
          />
        </label>
        <select
          value={pos}
          onChange={(e) => setPos(e.target.value)}
          aria-label="Filtrar por classe gramatical"
          className="min-h-11 rounded-xl border border-line bg-card px-3 text-sm text-fg"
        >
          <option value="all">Todas as classes</option>
          {posOptions.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl<LexScope>
          ariaLabel="Âmbito do léxico"
          size="sm"
          scrollable
          value={scope}
          onChange={setScope}
          options={[
            { value: 'curated', label: `Curado PT (${snapshot.lexicon.filter((e) => e.curated !== false).length})` },
            { value: 'all', label: 'NT completo (5.332)' },
            { value: 'srs', label: `Baralho (${Object.keys(snapshot.srsCards).length})` },
          ]}
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
        {TIER_FILTERS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tier === t.id}
            onClick={() => setTier(t.id)}
            className={`min-h-9 shrink-0 rounded-xl px-3 text-[11px] font-semibold border transition-colors ${
              tier === t.id
                ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                : 'border-line bg-card text-muted hover:text-fg'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] gap-4 items-start">
        <Card className="overflow-hidden">
          <div className="px-4 py-2.5 bg-card-alt/30 border-b border-line flex items-center justify-between text-xs font-semibold text-muted">
            <span>
              {rows.length} resultado(s) · {totalLabel}
            </span>
            {scope === 'all' && nativeLex.loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          </div>
          <div className="max-h-[62dvh] overflow-y-auto thin-scrollbar divide-y divide-line/80">
            {rows.map((e) => {
              const active = activeKey === e.strongs;
              const card = snapshot.srsCards[e.strongs];
              return (
                <button
                  key={e.strongs}
                  type="button"
                  onClick={() => {
                    setSelectedStrongs(e.strongs);
                    setDetailOpen(true);
                    void hapticsAdapter.selection();
                  }}
                  aria-pressed={active}
                  className={`w-full min-h-14 px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors ${
                    active ? 'bg-burgundy-soft/70 dark:bg-gold/15' : 'hover:bg-card-alt/30'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span lang="grc" className="font-greek text-2xl font-bold text-fg">{e.lemma}</span>
                      <span className="font-mono text-[10px] text-muted">{e.strongs}</span>
                      {!e.curated && <span className="text-[9px] uppercase font-bold text-muted border border-line rounded px-1">EN</span>}
                    </div>
                    <p className="text-xs text-muted truncate mt-0.5">{e.glossPt}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <span className="block font-mono text-[11px] text-fg tabular-nums">{e.freqNT}×</span>
                      {card?.lastReviewed ? (
                        <span className="text-[10px] text-success dark:text-emerald-300 font-semibold">rep {card.repetitions}</span>
                      ) : card ? (
                        <span className="text-[10px] text-burgundy dark:text-gold font-semibold">SM-2</span>
                      ) : (
                        <span className="text-[10px] text-muted">novo</span>
                      )}
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted/60 lg:hidden" />
                  </div>
                </button>
              );
            })}
            {rows.length === 0 && (
              <p className="p-6 text-sm text-muted text-center">
                {scope === 'all' && nativeLex.loading ? 'A pesquisar no SQLite…' : 'Nenhum lema corresponde aos filtros.'}
              </p>
            )}
          </div>
        </Card>

        {selected && <Card className="hidden lg:block p-5 lg:sticky lg:top-4">{detailBody}</Card>}
      </div>

      <div className="lg:hidden">
        <Sheet
          open={detailOpen && Boolean(selected)}
          onClose={() => setDetailOpen(false)}
          title={selected ? `${selected.strongs} · ${selected.pos}` : 'Ficha do lema'}
          subtitle={selected ? `${selected.freqNT}× no Novo Testamento · Use o altifalante para ouvir` : undefined}
        >
          {detailBody}
        </Sheet>
      </div>
    </div>
  );
}

export default function VocabularyPage() {
  const { aba } = useParams<{ aba?: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  if (!aba) return <Navigate to="/vocabulario/sm2" replace />;
  const tab: VocabTab = aba === 'lexico' || aba === 'interlinear' ? aba : 'sm2';

  if (tab === 'interlinear') return <TranslationLabView initialMode="read" />;

  return (
    <div className="space-y-4">
      <PageHeader
        compact
        eyebrow="Léxico Strong & Frequência no NT"
        title={tab === 'sm2' ? 'Revisão Espaçada (SM-2)' : 'Léxico Grego–Português'}
        subtitle="Cada cartão usa o código Strong canónico — formas homógrafas nunca colidem."
        right={
          <SegmentedControl<VocabTab>
            ariaLabel="Secção de vocabulário"
            size="sm"
            value={tab}
            onChange={(t) => void navigate(t === 'interlinear' ? '/vocabulario/interlinear' : `/vocabulario/${t}`)}
            options={[
              { value: 'sm2', label: 'Revisão SM-2' },
              { value: 'lexico', label: 'Dicionário Strong' },
            ]}
          />
        }
      />
      {tab === 'sm2' ? <SrsReviewPanel key={params.toString()} /> : <LexiconBrowser />}
    </div>
  );
}
