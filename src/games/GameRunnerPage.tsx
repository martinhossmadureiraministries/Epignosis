import { Suspense, useCallback, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  ChevronDown,
  Info,
  ListChecks,
  RotateCcw,
  Trophy,
  Volume2,
} from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router';
import { GreekRichText } from '../components/GreekRichText';
import { RunLessonSuggestions } from '../components/LessonSuggestionCard';
import { saveRematchStrongs } from '../components/game/GameUi';
import { Card, Pill, PrimaryButton, SecondaryButton } from '../components/ui/primitives';
import { useSettings } from '../contexts/SettingsContext';
import { useActiveTime } from '../hooks/useActiveTime';
import { useProgress } from '../hooks/useProgress';
import { getGameRelatedLessons, lessonPathFor } from '../lib/lessonRemediation';
import { ttsAdapter } from '../native/tts';
import type { GameRunResult } from '../repositories/progressRepository';
import { getGameById } from './registry';
import { GAME_GUIDES } from './gameGuide';
import type { GameMistake } from './types';

export default function GameRunnerPage() {
  const { jogoId } = useParams<{ jogoId: string }>();
  return <GameRunner key={jogoId} />;
}

function GameRunner() {
  const location = useLocation();
  const { jogoId } = useParams<{ jogoId: string }>();
  const game = getGameById(jogoId);
  const { repo, snapshot } = useProgress();
  const { settings } = useSettings();
  const [runKey, setRunKey] = useState(0);
  const [result, setResult] = useState<(GameRunResult & { score: number; durationSec: number; saved: boolean }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [lastMistakes, setLastMistakes] = useState<GameMistake[]>([]);
  const [rematchCount, setRematchCount] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const [showRunMistakes, setShowRunMistakes] = useState(false);
  const submittedRef = useRef(false);
  const { paused, getElapsedSeconds, reset } = useActiveTime(true);

  const handleFinish = useCallback(
    (score: number, mistakes?: GameMistake[]) => {
      if (submittedRef.current || !game) return;
      submittedRef.current = true;
      setSaving(true);
      const durationSec = getElapsedSeconds();
      const missed = mistakes ?? [];
      setLastMistakes(missed);
      setRematchCount(saveRematchStrongs(game.id, missed.map((m) => m.strongs)));
      void repo
        .recordGameRun(game.id, score, durationSec, missed)
        .then((res) => setResult({ ...res, score, durationSec, saved: true }))
        .catch(() => setResult({ xpAwarded: 0, capped: false, bestScore: 0, score, durationSec, saved: false }))
        .finally(() => setSaving(false));
    },
    [game, getElapsedSeconds, repo],
  );

  if (!game) {
    return (
      <Card className="p-8 text-center space-y-4 max-w-lg mx-auto">
        <h1 className="font-display text-3xl font-bold text-fg">Jogo não encontrado</h1>
        <p className="text-sm text-muted">
          O jogo “{jogoId}” não existe nesta versão. Consulte os jogos disponíveis no catálogo.
        </p>
        <Link
          to="/jogos"
          className="tap-target inline-flex items-center justify-center rounded-xl bg-burgundy px-5 text-sm font-semibold text-parchment dark:bg-gold dark:text-navy"
        >
          Voltar à Arena de Jogos
        </Link>
      </Card>
    );
  }

  const GameComponent = game.component;
  const relatedLessons = getGameRelatedLessons(game.id, 3);
  const guide = GAME_GUIDES[game.id];
  const stats = snapshot.gameStats[game.id];
  const isPlaying = !(result && !game.selfManaged);

  const replay = () => {
    submittedRef.current = false;
    setResult(null);
    setLastMistakes([]);
    setShowRunMistakes(false);
    reset();
    setRunKey((k) => k + 1);
  };

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* Barra compacta de jogo: mantém o tabuleiro e as opções acima da dobra no telemóvel */}
      <header className="flex items-center gap-2.5 sm:gap-3 pb-2.5 border-b border-line/80">
        <Link
          to="/jogos"
          aria-label="Voltar à Arena de Jogos"
          className="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl border border-line bg-card text-fg hover:border-burgundy/40 hover:text-burgundy dark:hover:border-gold/50 dark:hover:text-gold transition-colors"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-burgundy dark:text-gold truncate">
            <span className="hidden sm:inline">{game.category} · </span>N{game.recommendedLevel}+
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-fg leading-tight truncate">
            {game.shortTitle}
          </h1>
        </div>
        {relatedLessons.length > 0 && (
          <button
            type="button"
            onClick={() => setShowInfo((v) => !v)}
            aria-expanded={showInfo}
            aria-label="Ver lições ligadas a este jogo"
            className={`min-h-10 shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-xs font-bold transition-colors ${
              showInfo
                ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy'
                : 'border-line bg-card text-burgundy hover:border-burgundy/40 dark:text-gold dark:hover:border-gold/50'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Lições</span>
            <span className="hidden sm:inline text-[11px] opacity-80">
              {relatedLessons.map((l) => l.lesson.code).join(' · ')}
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowInfo((v) => !v)}
          aria-expanded={showInfo}
          aria-label="Como jogar e regras"
          title="Como jogar"
          className="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl border border-line bg-card text-muted hover:text-fg transition-colors"
        >
          <Info className="h-4 w-4" />
        </button>
      </header>

      <button type="button" onClick={() => setShowInfo(value => !value)} aria-expanded={showInfo} className="min-h-10 text-sm font-bold underline text-burgundy dark:text-gold">{showInfo ? 'Ocultar regras e dicas' : 'Como jogar · regras, dicas e progresso'}</button>
      {showInfo && (
        <Card className="p-4 space-y-2.5 animate-pop-in border-burgundy/20 dark:border-gold/25">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Como jogar · v{game.release}</p>
            <Pill tone="gold">N{game.recommendedLevel}+</Pill>
          </div>
          <p className="text-sm text-fg/90 leading-relaxed">{game.description}</p>
          {guide && <div className="space-y-2 text-sm"><ol className="list-decimal pl-5 space-y-1">{guide.steps.map(step => <li key={step}>{step}</li>)}</ol><p><strong>Dica:</strong> {guide.tip}</p><p><strong>Progresso:</strong> {guide.progress}</p></div>}
          {!game.selfManaged && <p className="text-xs text-muted">Histórico guardado: {stats?.plays ?? 0} partidas · recorde {stats?.bestScore ?? 0}{stats?.lastPlayedAt ? ` · última partida ${new Date(stats.lastPlayedAt).toLocaleDateString('pt-PT')}` : ''}. Este histórico não mede domínio.</p>}
          {game.id !== 'leituras' && game.id !== 'memory' && <p className="text-xs text-muted">N{game.recommendedLevel}+ é uma recomendação de estudo, não um seletor de dificuldade. Níveis configuráveis estão disponíveis na Memória e no Desafio de Leitura.</p>}
          {relatedLessons.length > 0 && (
            <div className="pt-1 space-y-1.5">
              <p className="text-[11px] font-bold text-fg">Lições ligadas:</p>
              <div className="flex flex-wrap gap-1.5">
                {relatedLessons.map((loc) => (
                  <Link
                    key={loc.lesson.code}
                    to={`${lessonPathFor(loc)}?fromGame=${game.id}`}
                    className="min-h-9 inline-flex items-center gap-1.5 rounded-lg border border-burgundy/20 bg-burgundy/[0.04] px-2.5 text-xs font-semibold text-burgundy hover:bg-burgundy/10 dark:border-gold/30 dark:bg-gold/[0.06] dark:text-gold dark:hover:bg-gold/15 transition-colors"
                  >
                    <span className="font-bold">{loc.lesson.code}</span>
                    <span className="opacity-90">{loc.lesson.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {result && !game.selfManaged ? (
        <div className="max-w-xl mx-auto space-y-4 pt-1">
          <Card className="p-5 sm:p-7 text-center space-y-4">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-gold/20 text-gold-deep dark:text-gold flex items-center justify-center">
              <Trophy className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-display text-3xl font-bold text-fg">{result.saved ? 'Partida registada!' : 'Partida concluída'}</h2>
              {!result.saved && <p role="alert" className="text-sm text-danger mt-2">Não foi possível confirmar o registo da partida. Pontos são apenas desta sessão; XP e recorde não foram confirmados.</p>}
              <p className="text-xs text-muted mt-0.5">
                {game.shortTitle} · {lastMistakes.length === 0 ? 'Sem erros' : `${lastMistakes.length} ${lastMistakes.length === 1 ? 'ponto a rever' : 'pontos a rever'}`}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-line bg-card-alt/40 p-3">
                <span className="block text-[11px] text-muted">Pontuação</span>
                <strong className="font-mono text-2xl text-fg tabular-nums">{result.score}</strong>
              </div>
              <div className="rounded-xl border border-line bg-card-alt/40 p-3">
                <span className="block text-[11px] text-muted">Recorde</span>
                <strong className="font-mono text-2xl text-burgundy dark:text-gold tabular-nums">{result.saved ? result.bestScore : '—'}</strong>
              </div>
              <div className="rounded-xl border border-line bg-card-alt/40 p-3">
                <span className="block text-[11px] text-muted">XP ganho</span>
                <strong className="font-mono text-2xl text-success dark:text-emerald-300 tabular-nums">{result.saved ? `+${result.xpAwarded}` : '—'}</strong>
              </div>
            </div>

            {result.saved && result.capped && result.durationSec >= 4 && (
              <p className="text-xs text-muted text-left rounded-lg bg-card-alt/50 px-3 py-2">
                Limite diário de XP em jogos atingido (máx. 120 XP/jogo e 300 XP/dia). Continue a treinar: os erros podem sugerir lições e ajustar cartões já existentes.
              </p>
            )}
            {result.saved && result.xpAwarded === 0 && result.score > 0 && (
              <p className="text-xs text-muted text-left rounded-lg bg-card-alt/50 px-3 py-2">
                {result.durationSec < 4
                  ? 'Partida abaixo de 4 s: pela regra anti-automação não atribui XP, mas a partida e os erros foram registados; cartões existentes elegíveis podem ser ajustados.'
                  : 'XP em jogos = ⌊pontos ÷ 4⌋ (ou teto diário já atingido). Os erros podem sugerir lições e ajustar cartões existentes elegíveis.'}
              </p>
            )}

            {lastMistakes.length > 0 && (
              <div className="rounded-xl border border-line overflow-hidden text-left">
                <button
                  type="button"
                  onClick={() => setShowRunMistakes((v) => !v)}
                  aria-expanded={showRunMistakes}
                  className="w-full min-h-11 px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-bold text-fg bg-card-alt/35 hover:bg-card-alt/60 transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <ListChecks className="h-4 w-4 text-burgundy dark:text-gold" />
                    Rever os {lastMistakes.length} {lastMistakes.length === 1 ? 'erro' : 'erros'} desta partida
                  </span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${showRunMistakes ? 'rotate-180' : ''}`} />
                </button>
                {showRunMistakes && (
                  <ul className="divide-y divide-line/60 max-h-64 overflow-y-auto thin-scrollbar">
                    {lastMistakes.map((m, i) => (
                      <li key={`${m.prompt}-${i}`} className="px-3.5 py-2.5 flex items-start justify-between gap-2 text-xs">
                        <span className="min-w-0 leading-relaxed text-fg/90">
                          {m.strongs && <span className="font-mono text-[10px] text-muted mr-1.5">{m.strongs}</span>}
                          <GreekRichText text={m.prompt} />
                        </span>
                        {m.strongs && (
                          <button
                            type="button"
                            onClick={() => {
                              const greekWord = m.prompt.match(/[\u0370-\u03ff\u1f00-\u1fff]+/u)?.[0];
                              if (greekWord) {
                                void ttsAdapter.speak({ text: greekWord, lang: 'el-GR', fallbackSystem: settings.pronunciation });
                              }
                            }}
                            aria-label="Ouvir palavra grega do erro"
                            className="h-8 w-8 shrink-0 inline-flex items-center justify-center rounded-lg text-burgundy hover:bg-burgundy/10 dark:text-gold dark:hover:bg-gold/10"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-2 pt-1">
              <SecondaryButton onClick={replay} className="w-full sm:w-auto justify-center">
                <RotateCcw className="h-4 w-4" />
                {rematchCount > 0 ? `Treinar de novo (foco em ${rematchCount} ${rematchCount === 1 ? 'erro' : 'erros'})` : 'Jogar outra vez'}
              </SecondaryButton>
              <Link
                to="/jogos"
                className="tap-target w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-burgundy px-5 text-sm font-semibold text-parchment dark:bg-gold dark:text-navy"
              >
                <Award className="h-4 w-4" /> Escolher outro jogo
              </Link>
            </div>
          </Card>

          <RunLessonSuggestions gameId={game.id} mistakes={lastMistakes} limit={2} />
        </div>
      ) : saving && !game.selfManaged ? (
        <Card className="p-6 text-center text-sm"><p role="status">A guardar a partida…</p></Card>
      ) : (
        <>
          {paused && !game.selfManaged && (
            <div className="rounded-xl border border-gold/40 bg-gold/15 px-4 py-2 text-xs font-semibold text-fg text-center">
              Partida pausada automaticamente enquanto a app esteve em segundo plano. Toque no jogo para retomar.
            </div>
          )}
          <Suspense
            fallback={
              <Card className="p-10 text-center text-sm text-muted">A preparar o pergaminho do jogo…</Card>
            }
          >
            <div className={isPlaying ? 'animate-fade-in' : ''}>
              <GameComponent key={`${runKey}-${game.id === 'palavra-do-dia' ? location.search : ''}`} onFinish={handleFinish} paused={paused} />
            </div>
          </Suspense>
          {game.selfManaged && (
            <div className="flex justify-center">
              <PrimaryButton onClick={() => setRunKey((k) => k + 1)} className="hidden">
                Reiniciar
              </PrimaryButton>
            </div>
          )}
        </>
      )}
    </div>
  );
}
