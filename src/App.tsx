import { lazy, Suspense, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  Brain,
  Flame,
  Gamepad2,
  Home,
  Moon,
  PenLine,
  ScrollText,
  Settings,
  Sparkles,
  Sun,
  UserRound,
} from 'lucide-react';
import {
  HashRouter,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router';
import CourseView from './components/CourseView';
import DashboardView from './components/DashboardView';
import GamesHubView from './components/GamesHubView';
import TranslationLabView from './components/TranslationLabView';
import { BrandMark } from './components/ui/primitives';
import { SettingsProvider, useSettings } from './contexts/SettingsContext';
import GameRunnerPage from './games/GameRunnerPage';
import { ProgressProvider, useProgress } from './hooks/useProgress';
import { APP_VERSION_LABEL } from './lib/appVersion';
import { calculateStreak } from './lib/dashboardMetrics';
import { initializeNativeShell, useNativeAppShell } from './native/appShell';
import { VoiceNoticeHost } from './components/voice/VoiceNoticeHost';
import { useKeepAwake } from './native/keepAwake';
import PlacementTestPage from './pages/PlacementTestPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import VocabularyPage from './pages/VocabularyPage';

const LessonPlayerPage = lazy(() => import('./pages/LessonPlayerPage'));

const NAV_ITEMS = [
  { to: '/', label: 'Início', icon: Home, end: true },
  { to: '/licoes', label: 'Lições', icon: BookOpen, match: ['/licoes', '/curso', '/nivelamento'] },
  { to: '/jogos', label: 'Jogos', icon: Gamepad2, match: ['/jogos'] },
  { to: '/vocabulario', label: 'Vocabulário', icon: Brain, match: ['/vocabulario', '/traducao'] },
  { to: '/perfil', label: 'Perfil', icon: UserRound, match: ['/perfil', '/definicoes'] },
];

function isItemActive(pathname: string, item: (typeof NAV_ITEMS)[number]): boolean {
  if (item.end) return pathname === '/';
  return (item.match ?? [item.to]).some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function ScrollManager() {
  const { pathname } = useLocation();
  const prevRef = useRef(pathname);
  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = pathname;
    // Dentro da mesma lição, LessonPlayerPage gere o scroll ao mudar de passo
    const sameLesson = prev.startsWith('/curso/') && pathname.startsWith('/curso/') && prev.split('/').slice(0, 5).join('/') === pathname.split('/').slice(0, 5).join('/');
    if (!sameLesson) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { settings, resolvedDark, updateSetting } = useSettings();
  const { snapshot, error } = useProgress();

  const navRef = useRef({ navigate, pathname: location.pathname });
  useEffect(() => {
    navRef.current = { navigate, pathname: location.pathname };
  }, [navigate, location.pathname]);

  const shellNav = useMemo(
    () => ({
      canGoBack: () => navRef.current.pathname !== '/',
      goBack: () => {
        if (navRef.current.pathname === '/') return;
        navRef.current.navigate(-1);
      },
      goHome: () => navRef.current.navigate('/'),
      navigate: (path: string) => navRef.current.navigate(path),
    }),
    [],
  );
  useNativeAppShell(shellNav, resolvedDark);

  const inFocusFlow =
    location.pathname.startsWith('/curso/') ||
    location.pathname === '/vocabulario/sm2' ||
    location.pathname === '/vocabulario/interlinear' ||
    location.pathname === '/traducao';
  useKeepAwake(settings.keepAwakeInLab && inFocusFlow);

  const streak = useMemo(
    () => calculateStreak(snapshot.dailyActivity, new Date()),
    [snapshot.dailyActivity],
  );

  return (
    <div className="min-h-dvh bg-app text-fg flex flex-col md:flex-row">
      <ScrollManager />

      {/* SIDEBAR DESKTOP (md+) */}
      <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col bg-header text-parchment border-r border-white/10 sticky top-0 h-dvh pt-[env(safe-area-inset-top)]">
        <div className="px-5 py-5 border-b border-white/10">
          <BrandMark size={42} />
        </div>

        <nav aria-label="Navegação principal" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(location.pathname, item);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={`min-h-12 rounded-xl px-3.5 flex items-center gap-3 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-gold text-navy shadow-[0_4px_14px_-4px_rgba(212,165,72,0.45)]'
                    : 'text-parchment/80 hover:bg-white/[0.08] hover:text-parchment'
                }`}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.to === '/licoes' && snapshot.placementLevel ? (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${active ? 'bg-navy/10 text-navy' : 'bg-gold/15 text-gold-light'}`}>
                    N{snapshot.placementLevel}
                  </span>
                ) : null}
              </NavLink>
            );
          })}

          <div className="pt-4 mt-4 border-t border-white/10 space-y-1">
            <NavLink
              to="/vocabulario/interlinear"
              className={`min-h-11 rounded-xl px-3.5 flex items-center gap-3 text-xs font-semibold transition-colors ${
                location.pathname === '/vocabulario/interlinear' ? 'text-navy bg-gold-light/90 font-bold' : 'text-gold-light/90 hover:text-parchment hover:bg-white/5'
              }`}
            >
              <ScrollText className="h-4 w-4" /> Bancada Exegética
              <span className="ml-auto text-[9px] uppercase tracking-wider opacity-80">1.2</span>
            </NavLink>
            <NavLink
              to="/traducao"
              className={`min-h-11 rounded-xl px-3.5 flex items-center gap-3 text-xs font-semibold ${
                location.pathname === '/traducao' ? 'text-gold-light bg-white/10' : 'text-on-dark-muted hover:text-parchment hover:bg-white/5'
              }`}
            >
              <PenLine className="h-4 w-4" /> Tradução às Cegas
            </NavLink>
            <NavLink
              to="/definicoes"
              className={`min-h-11 rounded-xl px-3.5 flex items-center gap-3 text-xs font-semibold ${
                location.pathname === '/definicoes' ? 'text-gold-light bg-white/10' : 'text-on-dark-muted hover:text-parchment hover:bg-white/5'
              }`}
            >
              <Settings className="h-4 w-4" /> Definições & Backup
            </NavLink>
          </div>
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white/[0.07] px-3 py-2">
              <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-on-dark-muted">
                <Flame className="h-3 w-3 text-gold-light" /> Sequência
              </span>
              <strong className="font-mono text-lg text-gold-light tabular-nums">{streak}d</strong>
            </div>
            <div className="rounded-xl bg-white/[0.07] px-3 py-2">
              <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-on-dark-muted">
                <Sparkles className="h-3 w-3 text-gold-light" /> XP
              </span>
              <strong className="font-mono text-lg text-gold-light tabular-nums">{snapshot.xpTotal.toLocaleString('pt-PT')}</strong>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-on-dark-muted">NT Grego offline · {APP_VERSION_LABEL}</span>
            <button
              type="button"
              onClick={() => updateSetting('theme', resolvedDark ? 'light' : 'dark')}
              aria-label={resolvedDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
              className="h-10 w-10 rounded-xl border border-white/15 inline-flex items-center justify-center text-gold-light hover:bg-white/10"
            >
              {resolvedDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-[10px] text-on-dark-muted/80">100% local-first · Sem conta obrigatória</p>
        </div>
      </aside>

      {/* COLUNA PRINCIPAL */}
      <div className="flex-1 min-w-0 flex flex-col min-h-dvh">
        {/* TOPBAR MOBILE */}
        <header className="md:hidden sticky top-0 z-30 bg-header text-parchment border-b border-white/10 pt-[env(safe-area-inset-top)]">
          <div className="px-3.5 h-16 flex items-center justify-between gap-2">
            <BrandMark size={34} />
            <div className="flex items-center gap-1.5">
              <span
                title="Sequência de dias"
                className="h-9 inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 text-xs font-bold text-gold-light tabular-nums"
              >
                <Flame className="h-3.5 w-3.5" />
                {streak}
              </span>
              <LinkToXp xp={snapshot.xpTotal} />
              <button
                type="button"
                onClick={() => updateSetting('theme', resolvedDark ? 'light' : 'dark')}
                aria-label={resolvedDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
                className="h-10 w-10 rounded-xl inline-flex items-center justify-center text-gold-light hover:bg-white/10"
              >
                {resolvedDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        {error && (
          <div role="alert" className="mx-4 mt-4 rounded-xl border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger">
            Erro na base de dados local: {error}
          </div>
        )}

        <main
          id="conteudo"
          className="flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-10"
        >
          {!snapshot.ready && !error ? (
            <div className="py-20 flex flex-col items-center justify-center gap-4 text-center" role="status">
              <img src="/brand/epignosis-mark-96.webp" alt="" className="h-16 w-16 rounded-2xl ring-2 ring-gold/50 shadow" />
              <p className="font-display text-2xl font-bold text-fg">A preparar o seu Scriptorium…</p>
              <p className="text-xs text-muted">A abrir o corpus e o caderno SM-2 locais.</p>
            </div>
          ) : (
          <Suspense
            fallback={
              <div className="py-16 text-center text-sm text-muted" role="status">
                A abrir o pergaminho…
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<DashboardView />} />
              <Route path="/licoes" element={<CourseView />} />
              <Route path="/curso/:nivelId/:moduloId/:licaoId/:passo?" element={<LessonPlayerPage />} />
              <Route path="/nivelamento" element={<PlacementTestPage />} />
              <Route path="/jogos" element={<GamesHubView />} />
              <Route path="/jogos/:jogoId" element={<GameRunnerPage />} />
              <Route path="/vocabulario/:aba?" element={<VocabularyPage />} />
              <Route path="/traducao" element={<TranslationLabView initialMode="blind" />} />
              <Route path="/perfil" element={<ProfilePage />} />
              <Route path="/definicoes" element={<SettingsPage />} />
              {/* Rotas antigas mantidas como alias para não quebrar links guardados */}
              <Route path="/curso" element={<Navigate to="/licoes" replace />} />
              <Route path="/laboratorio" element={<Navigate to="/traducao" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          )}
        </main>

        {/* BOTTOM NAV MOBILE — 5 abas */}
        <nav
          aria-label="Navegação principal"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-header text-parchment border-t border-white/10 pb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-5">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(location.pathname, item);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[60px] flex flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold transition-colors ${
                    active ? 'text-gold-light' : 'text-on-dark-muted hover:text-parchment'
                  }`}
                >
                  <span
                    className={`h-7 w-12 rounded-full inline-flex items-center justify-center transition-colors ${
                      active ? 'bg-gold/20 ring-1 ring-gold/35' : ''
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                  </span>
                  <span className="leading-none">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
        <VoiceNoticeHost />
      </div>
    </div>
  );
}

function LinkToXp({ xp }: { xp: number }) {
  return (
    <NavLink
      to="/perfil"
      title="Ver XP e medalhas"
      className="h-9 inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 text-xs font-bold text-gold-light tabular-nums"
    >
      <Sparkles className="h-3.5 w-3.5" />
      {xp >= 1000 ? `${(xp / 1000).toFixed(1)}k` : xp}
    </NavLink>
  );
}

export default function App() {
  useEffect(() => {
    initializeNativeShell();
  }, []);

  return (
    <SettingsProvider>
      <ProgressProvider>
        <HashRouter>
          <AppShell />
        </HashRouter>
      </ProgressProvider>
    </SettingsProvider>
  );
}
