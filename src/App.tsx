import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Gamepad2,
  Languages,
  Moon,
  Sun,
} from 'lucide-react';
import { CourseView } from './components/CourseView';
import { DashboardView } from './components/DashboardView';
import { GamesHubView } from './components/GamesHubView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { TranslationLabView } from './components/TranslationLabView';
import { COURSE_MODULES } from './data/courseData';
import type { LexiconEntry } from './data/lexiconData';
import {
  db,
  ensureDatabaseSeeded,
  recordDailyActivity,
  type BlindTranslationRecord,
  type DailyActivityRecord,
  type GameStatRecord,
  type LessonProgressRecord,
} from './db/koineDb';
import { auth, googleProvider } from './lib/firebase';
import {
  pullAndMergeCloudProgress,
  pushBlindTranslationToCloud,
  pushDailyActivityToCloud,
  pushGameStatToCloud,
  pushLessonProgressToCloud,
  pushSrsCardToCloud,
} from './lib/firebaseSync';
import type { MorphToken, NtVerse } from './lib/morphGntParser';
import { InternalLink, useAppRoute } from './lib/router';
import {
  createInitialSrsState,
  isCardDue,
  normalizeStrongsCode,
  type SrsCardState,
} from './lib/sm2';

const HERO_IMAGE_PATH = '/src/assets/images/koine_manuscript_hero_1796526408334.jpg';

export default function App() {
  const route = useAppRoute();

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('koine-theme') === 'dark';
    }
    return false;
  });

  const [isLoaded, setIsLoaded] = useState(false);
  const [verses, setVerses] = useState<NtVerse[]>([]);
  const [lexicon, setLexicon] = useState<LexiconEntry[]>([]);
  const [srsCards, setSrsCards] = useState<Record<string, SrsCardState>>({});
  const [completedLessons, setCompletedLessons] = useState<
    Record<string, LessonProgressRecord>
  >({});
  const [blindTranslations, setBlindTranslations] = useState<
    Record<string, BlindTranslationRecord>
  >({});
  const [gameStats, setGameStats] = useState<Record<string, GameStatRecord>>({});
  const [dailyActivity, setDailyActivity] = useState<Record<string, DailyActivityRecord>>({});
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Firebase Auth & Sync State
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('koine-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const reloadLocalDb = useCallback(async () => {
    await ensureDatabaseSeeded();
    const [vRows, lRows, sRows, pRows, bRows, gRows, dRows] = await Promise.all([
      db.verses.orderBy('bookOrder').toArray(),
      db.lexicon.toArray(),
      db.srsCards.toArray(),
      db.lessonProgress.toArray(),
      db.blindTranslations.toArray(),
      db.gameStats.toArray(),
      db.dailyActivity.toArray(),
    ]);

    setVerses(vRows);
    setLexicon(lRows);
    setSrsCards(Object.fromEntries(sRows.map((c) => [c.lemma, c])));
    setCompletedLessons(Object.fromEntries(pRows.map((p) => [p.lessonId, p])));
    setBlindTranslations(Object.fromEntries(bRows.map((b) => [b.verseId, b])));
    setGameStats(Object.fromEntries(gRows.map((g) => [g.gameId, g])));
    setDailyActivity(Object.fromEntries(dRows.map((d) => [d.dateKey, d])));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    reloadLocalDb();
  }, [reloadLocalDb]);

  const runCloudSync = useCallback(
    async (user: User) => {
      setSyncing(true);
      setAuthError(null);
      try {
        await ensureDatabaseSeeded();
        const summary = await pullAndMergeCloudProgress(user);
        await reloadLocalDb();
        setLastSyncedAt(summary.syncedAt);
        setSyncMessage('Sincronizado com sucesso entre dispositivos.');
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'Não foi possível sincronizar agora.'
        );
      } finally {
        setSyncing(false);
      }
    },
    [reloadLocalDb]
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthLoading(false);
      if (user && user.emailVerified && navigator.onLine) {
        void runCloudSync(user);
      }
    });
    return unsub;
  }, [runCloudSync]);

  const handleSignInGoogle = async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user && !cred.user.emailVerified) {
        setAuthError('Confirme seu e-mail Google para habilitar a sincronização.');
      }
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Login cancelado antes da conclusão.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('O navegador bloqueou a janela de login. Permita popups e tente novamente.');
      } else {
        setAuthError('Falha ao conectar com a conta Google.');
      }
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setSyncMessage(null);
    await signOut(auth);
  };

  const handleSyncNow = async () => {
    if (!authUser) return;
    await runCloudSync(authUser);
  };

  const handleCompleteLesson = async (
    lessonId: string,
    moduleId: string,
    quizScore: number
  ) => {
    const wasAlreadyCompleted = Boolean(completedLessons[lessonId]?.completed);
    const rec: LessonProgressRecord = {
      lessonId,
      moduleId,
      completed: true,
      quizScore,
      completedAt: Date.now(),
    };
    await db.lessonProgress.put(rec);
    setCompletedLessons((prev) => ({ ...prev, [lessonId]: rec }));

    const dailyRec = await recordDailyActivity({
      lessonsCompleted: wasAlreadyCompleted ? 0 : 1,
    });
    setDailyActivity((prev) => ({ ...prev, [dailyRec.dateKey]: dailyRec }));

    if (authUser) {
      await Promise.all([
        pushLessonProgressToCloud(authUser, rec),
        pushDailyActivityToCloud(authUser, dailyRec),
      ]);
    }
  };

  const handleRecordGameScore = async (gameId: string, score: number) => {
    const existing = gameStats[gameId];
    const next: GameStatRecord = {
      gameId,
      bestScore: Math.max(existing?.bestScore ?? 0, score),
      plays: (existing?.plays ?? 0) + 1,
      lastPlayedAt: Date.now(),
    };
    await db.gameStats.put(next);
    setGameStats((prev) => ({ ...prev, [gameId]: next }));

    const dailyRec = await recordDailyActivity({ gamesPlayed: 1 });
    setDailyActivity((prev) => ({ ...prev, [dailyRec.dateKey]: dailyRec }));

    if (authUser) {
      await Promise.all([
        pushGameStatToCloud(authUser, next),
        pushDailyActivityToCloud(authUser, dailyRec),
      ]);
    }
  };

  const handleSaveBlindTranslation = async (verseId: string, userText: string) => {
    const rec: BlindTranslationRecord = {
      verseId,
      userText,
      updatedAt: Date.now(),
    };
    await db.blindTranslations.put(rec);
    setBlindTranslations((prev) => ({ ...prev, [verseId]: rec }));

    const dailyRec = await recordDailyActivity({ translationsSaved: 1 });
    setDailyActivity((prev) => ({ ...prev, [dailyRec.dateKey]: dailyRec }));

    if (authUser) {
      await Promise.all([
        pushBlindTranslationToCloud(authUser, rec),
        pushDailyActivityToCloud(authUser, dailyRec),
      ]);
    }
  };

  const handleUpdateSrsCard = async (card: SrsCardState) => {
    const matchedLex = lexicon.find((l) => l.lemma === card.lemma);
    const enrichedCard: SrsCardState = {
      ...card,
      strongs: normalizeStrongsCode(card.strongs ?? matchedLex?.strongs),
    };
    await db.srsCards.put(enrichedCard);
    setSrsCards((prev) => ({ ...prev, [enrichedCard.lemma]: enrichedCard }));

    const dailyRec = await recordDailyActivity({ reviewsCount: 1 });
    setDailyActivity((prev) => ({ ...prev, [dailyRec.dateKey]: dailyRec }));

    if (authUser) {
      await Promise.all([
        pushSrsCardToCloud(authUser, enrichedCard, matchedLex?.strongs),
        pushDailyActivityToCloud(authUser, dailyRec),
      ]);
    }
  };

  const handleAddWordToSrs = async (token: MorphToken) => {
    const normStrongs = normalizeStrongsCode(token.strongs);
    const existingLex = lexicon.find((l) => l.lemma === token.lemma);
    if (!existingLex) {
      const newLex: LexiconEntry = {
        lemma: token.lemma,
        strongs: normStrongs,
        transliteration: token.lemma,
        glossPt: token.glossPt,
        definitionPt: token.lexiconDef,
        pos: token.pos,
        freqNT: token.freqNT,
        exampleRef: 'SBLGNT',
        exampleGreek: token.surface,
      };
      await db.lexicon.put(newLex);
      setLexicon((prev) => [...prev, newLex]);
    }
    const card =
      srsCards[token.lemma] ??
      createInitialSrsState(token.lemma, Date.now(), normStrongs);
    const enrichedCard: SrsCardState = {
      ...card,
      strongs: card.strongs ?? normStrongs,
    };
    await db.srsCards.put(enrichedCard);
    setSrsCards((prev) => ({ ...prev, [token.lemma]: enrichedCard }));

    if (authUser) {
      await pushSrsCardToCloud(authUser, enrichedCard, normStrongs);
    }
  };

  const handleImportVerses = async (imported: NtVerse[]) => {
    await db.verses.bulkPut(imported);
    const all = await db.verses.orderBy('bookOrder').toArray();
    setVerses(all);
  };

  const totalLessons = useMemo(
    () => COURSE_MODULES.reduce((acc, m) => acc + m.lessons.length, 0),
    []
  );
  const completedCount = useMemo(
    () => Object.values(completedLessons).filter((l) => l.completed).length,
    [completedLessons]
  );
  const dueFlashcards = useMemo(
    () => lexicon.filter((e) => isCardDue(srsCards[e.lemma])).length,
    [lexicon, srsCards]
  );

  const navItems = [
    { id: 'inicio', href: '/', label: 'Início', mobileLabel: 'Início', Icon: Sun },
    { id: 'dashboard', href: '/dashboard', label: 'Dashboard', mobileLabel: 'Painel', Icon: BarChart3 },
    { id: 'curso', href: '/curso', label: 'Curso', mobileLabel: 'Curso', Icon: BookOpen },
    { id: 'jogos', href: '/jogos', label: 'Jogos', mobileLabel: 'Jogos', Icon: Gamepad2 },
    {
      id: 'laboratorio',
      href: '/laboratorio/interlinear',
      label: 'Laboratório',
      mobileLabel: 'Lab',
      Icon: Languages,
    },
  ] as const;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] dark:bg-[#111318] text-[#1C1917] dark:text-slate-100 pb-20 md:pb-0">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4]/95 dark:bg-[#111318]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single text element Brand wordmark */}
          <InternalLink
            href="/"
            className="font-display text-2xl font-bold tracking-tight text-[#1C1917] dark:text-white whitespace-nowrap shrink-0"
          >
            Koiné Studio
          </InternalLink>

          {/* Zone 2: 5 clean single-line internal hyperlinks */}
          <nav
            aria-label="Navegação Principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E] dark:text-slate-300"
          >
            {navItems.map((item) => {
              const isActive = route.page === item.id;
              return (
                <InternalLink
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#1D4E89] text-[#1C1917] dark:text-white dark:border-blue-400 font-semibold'
                      : 'border-transparent hover:text-[#1C1917] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </InternalLink>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (PWA Install) */}
          <div className="flex items-center shrink-0">
            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-8">
        {!isLoaded ? (
          <div className="py-20 text-center text-sm text-[#57534E] dark:text-slate-400">
            Inicializando banco de dados local IndexedDB...
          </div>
        ) : route.page === 'inicio' ? (
          <div className="space-y-10">
            {/* Hero Two-Column Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#B45309] dark:text-amber-400 truncate">
                      Grego Koiné Bíblico · Offline + Sync Firebase
                    </span>
                    <button
                      type="button"
                      onClick={() => setDarkMode((d) => !d)}
                      aria-label={darkMode ? 'Alternar para tema claro' : 'Alternar para tema escuro'}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-[#57534E] dark:text-slate-300 hover:bg-[#FAF8F4] dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                      {darkMode ? 'Tema Claro' : 'Tema Escuro'}
                    </button>
                  </div>

                  <h1 className="mt-4 font-display text-4xl md:text-5xl font-bold leading-tight text-[#1C1917] dark:text-white [text-wrap:balance]">
                    Do alfabeto à exegese direta nos manuscritos gregos
                  </h1>

                  <p className="mt-4 text-sm md:text-base leading-relaxed text-[#57534E] dark:text-slate-300">
                    Um seminário completo de Grego Koiné no seu navegador e celular: curso teológico em 4 módulos, áudios em pronúncia Erasmiana e Koiné Reconstruída, cinco jogos morfológicos, bancada interlinear SBLGNT com SM-2 Strong e sincronização Firebase entre dispositivos.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <InternalLink
                    href="/curso"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1D4E89] px-5 py-3 text-sm font-semibold text-white hover:bg-[#163C6A] transition-colors"
                  >
                    Começar Módulo 1
                    <ArrowRight className="h-4 w-4" />
                  </InternalLink>
                  <InternalLink
                    href="/laboratorio/interlinear"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#D8D1C5] dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-950 px-5 py-3 text-sm font-semibold text-[#1C1917] dark:text-slate-100 hover:border-[#1D4E89] transition-colors"
                  >
                    Abrir Leitor SBLGNT
                  </InternalLink>
                  <InternalLink
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#D8D1C5] dark:border-slate-700 px-4 py-3 text-sm font-semibold text-[#1D4E89] dark:text-blue-300 hover:border-[#1D4E89] transition-colors"
                  >
                    Dashboard & Sync
                  </InternalLink>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-xl border border-[#E5E0D8] dark:border-slate-800 overflow-hidden bg-[#1C1917] min-h-[280px]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Manuscrito grego antigo aberto sobre mesa de estudo em madeira"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover min-h-[280px] lg:h-full"
                  />
                ) : (
                  <div className="w-full h-full min-h-[280px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#1D4E89] to-[#0F294A] text-[#FAF8F4]">
                    <span className="font-greek text-5xl font-bold">Ἐν ἀρχῇ ἦν ὁ λόγος</span>
                    <span className="mt-2 text-xs text-blue-100/80">Koiné Studio · Arquivo Local</span>
                  </div>
                )}
              </div>
            </section>

            {/* Full-Width 4-Column Progress Strip below Hero */}
            <section
              aria-label="Resumo do Progresso Offline"
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <InternalLink
                href="/curso"
                className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-[#1D4E89] transition-colors"
              >
                <span className="text-xs text-[#57534E] dark:text-slate-400">Lições Concluídas</span>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1C1917] dark:text-white">
                  {completedCount}/{totalLessons}
                </div>
                <span className="mt-1 block text-xs text-[#57534E] dark:text-slate-400">
                  4 módulos progressivos
                </span>
              </InternalLink>

              <InternalLink
                href="/laboratorio/vocabulario-sm2"
                className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-[#1D4E89] transition-colors"
              >
                <span className="text-xs text-[#57534E] dark:text-slate-400">Revisões SM-2 Hoje</span>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#B45309] dark:text-amber-400">
                  {dueFlashcards}
                </div>
                <span className="mt-1 block text-xs text-[#57534E] dark:text-slate-400">
                  de {lexicon.length} vocábulos Strong
                </span>
              </InternalLink>

              <InternalLink
                href="/laboratorio/interlinear"
                className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-[#1D4E89] transition-colors"
              >
                <span className="text-xs text-[#57534E] dark:text-slate-400">Versículos SBLGNT</span>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1C1917] dark:text-white">
                  {verses.length}
                </div>
                <span className="mt-1 block text-xs text-[#57534E] dark:text-slate-400">
                  salvos no IndexedDB local
                </span>
              </InternalLink>

              <InternalLink
                href="/dashboard"
                className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-[#1D4E89] transition-colors"
              >
                <span className="text-xs text-[#57534E] dark:text-slate-400">
                  Painel & Sincronização
                </span>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1D4E89] dark:text-blue-400">
                  {authUser ? 'Conectado' : 'Local'}
                </div>
                <span className="mt-1 block text-xs text-[#57534E] dark:text-slate-400">
                  Ver gráficos, proficiência e emblemas →
                </span>
              </InternalLink>
            </section>

            {/* Three Pillars Quick Access */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
                <div>
                  <BookOpen className="h-5 w-5 text-[#1D4E89] dark:text-blue-400" />
                  <h2 className="mt-3 font-display text-2xl font-bold text-[#1C1917] dark:text-white">
                    1. Arquitetura do Curso
                  </h2>
                  <p className="mt-2 text-sm text-[#57534E] dark:text-slate-400 leading-relaxed">
                    Alfabeto e fonética com áudio Erasmiano/Koiné, tabelas interativas das 3 declinações, sistema verbal completo e sintaxe exegética do NT.
                  </p>
                </div>
                <InternalLink
                  href="/curso"
                  className="mt-5 inline-block text-left text-xs font-bold text-[#1D4E89] dark:text-blue-400 hover:underline"
                >
                  Explorar os 4 módulos →
                </InternalLink>
              </div>

              <div className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
                <div>
                  <Gamepad2 className="h-5 w-5 text-[#B45309] dark:text-amber-400" />
                  <h2 className="mt-3 font-display text-2xl font-bold text-[#1C1917] dark:text-white">
                    2. Cinco Jogos de Fixação
                  </h2>
                  <p className="mt-2 text-sm text-[#57534E] dark:text-slate-400 leading-relaxed">
                    Caça-palavras morfológico, quebra-cabeça SBLGNT, memória de paradigmas, transliteração relâmpago e detetive de raízes etimológicas.
                  </p>
                </div>
                <InternalLink
                  href="/jogos"
                  className="mt-5 inline-block text-left text-xs font-bold text-[#1D4E89] dark:text-blue-400 hover:underline"
                >
                  Abrir arena de jogos →
                </InternalLink>
              </div>

              <div className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
                <div>
                  <Languages className="h-5 w-5 text-[#1D4E89] dark:text-blue-400" />
                  <h2 className="mt-3 font-display text-2xl font-bold text-[#1C1917] dark:text-white">
                    3. Bancada de Tradução
                  </h2>
                  <p className="mt-2 text-sm text-[#57534E] dark:text-slate-400 leading-relaxed">
                    Leitor interlinear palavra por palavra, modo Tradução às Cegas com comparação lado a lado (Literal vs. Almeida) e flashcards SM-2 Strong.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <InternalLink
                    href="/laboratorio/interlinear"
                    className="text-xs font-bold text-[#1D4E89] dark:text-blue-400 hover:underline"
                  >
                    Leitor Interlinear →
                  </InternalLink>
                  <InternalLink
                    href="/laboratorio/traducao-cegas"
                    className="text-xs font-bold text-[#B45309] dark:text-amber-400 hover:underline"
                  >
                    Tradução às Cegas →
                  </InternalLink>
                  <InternalLink
                    href="/laboratorio/vocabulario-sm2"
                    className="text-xs font-bold text-[#1C1917] dark:text-slate-200 hover:underline"
                  >
                    Caderno SM-2 →
                  </InternalLink>
                </div>
              </div>
            </section>
          </div>
        ) : route.page === 'dashboard' ? (
          <DashboardView
            user={authUser}
            authLoading={authLoading}
            syncing={syncing}
            lastSyncedAt={lastSyncedAt}
            syncMessage={syncMessage}
            authError={authError}
            onSignInGoogle={handleSignInGoogle}
            onSignOut={handleSignOut}
            onSyncNow={handleSyncNow}
            lexicon={lexicon}
            srsCards={srsCards}
            completedLessons={completedLessons}
            blindTranslations={blindTranslations}
            gameStats={gameStats}
            dailyActivity={dailyActivity}
          />
        ) : route.page === 'curso' ? (
          <CourseView
            initialModuleId={route.moduleId}
            completedLessons={completedLessons}
            onCompleteLesson={handleCompleteLesson}
          />
        ) : route.page === 'jogos' ? (
          <GamesHubView
            initialGameId={route.gameId}
            gameStats={gameStats}
            onRecordScore={handleRecordGameScore}
          />
        ) : (
          <TranslationLabView
            verses={verses}
            lexicon={lexicon}
            srsCards={srsCards}
            blindTranslations={blindTranslations}
            initialSubTab={route.labMode}
            onSaveBlindTranslation={handleSaveBlindTranslation}
            onUpdateSrsCard={handleUpdateSrsCard}
            onAddWordToSrs={handleAddWordToSrs}
            onImportVerses={handleImportVerses}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (Thumb Zone Ergonomics, 56px + 56px header = 13.2% <= 15% cap) */}
      <nav
        aria-label="Navegação Mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 border-t border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4]/95 dark:bg-[#111318]/95 backdrop-blur-md grid grid-cols-5 items-center"
      >
        {navItems.map(({ id, href, mobileLabel, Icon }) => {
          const active = route.page === id;
          return (
            <InternalLink
              key={id}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`h-full flex flex-col items-center justify-center text-[11px] font-medium whitespace-nowrap ${
                active
                  ? 'text-[#1D4E89] dark:text-blue-400 font-semibold'
                  : 'text-[#57534E] dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5 mb-0.5" />
              <span>{mobileLabel}</span>
            </InternalLink>
          );
        })}
      </nav>

      <OfflineIndicator />
    </div>
  );
}
