import { Suspense, useCallback, useRef, useState } from 'react';
import { Award, RotateCcw, Trophy } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Card, PageHeader, Pill, PrimaryButton, SecondaryButton } from '../components/ui/primitives';
import { useActiveTime } from '../hooks/useActiveTime';
import { useProgress } from '../hooks/useProgress';
import { getGameById } from './registry';
import type { GameMistake } from './types';
import type { GameRunResult } from '../repositories/progressRepository';

export default function GameRunnerPage() {
  const { jogoId } = useParams<{ jogoId: string }>();
  const game = getGameById(jogoId);
  const { repo } = useProgress();
  const [runKey, setRunKey] = useState(0);
  const [result, setResult] = useState<(GameRunResult & { score: number }) | null>(null);
  const submittedRef = useRef(false);
  const { paused, getElapsedSeconds, reset } = useActiveTime(true);

  const handleFinish = useCallback(
    (score: number, mistakes?: GameMistake[]) => {
      if (submittedRef.current || !game) return;
      submittedRef.current = true;
      const durationSec = getElapsedSeconds();
      void repo
        .recordGameRun(game.id, score, durationSec, mistakes)
        .then((res) => setResult({ ...res, score }))
        .catch(() => setResult({ xpAwarded: 0, capped: false, bestScore: score, score }));
    },
    [game, getElapsedSeconds, repo],
  );

  if (!game) {
    return (
      <Card className="p-8 text-center space-y-4 max-w-lg mx-auto">
        <h1 className="font-display text-3xl font-bold text-fg">Jogo não encontrado</h1>
        <p className="text-sm text-muted">
          O jogo “{jogoId}” não existe nesta versão. Veja o catálogo completo e os lançamentos das atualizações v1.2–v1.5.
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

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`${game.category} · Nível recomendado ${game.recommendedLevel}`}
        title={game.title}
        backTo="/jogos"
        right={<Pill tone="gold">v{game.release}</Pill>}
      />

      {result && !game.selfManaged ? (
        <Card className="p-6 sm:p-8 text-center space-y-5 max-w-xl mx-auto">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-gold/20 text-gold-deep dark:text-gold flex items-center justify-center">
            <Trophy className="h-8 w-8" />
          </div>
          <h2 className="font-display text-3xl font-bold text-fg">Partida registada!</h2>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-line bg-card-alt/40 p-3">
              <span className="block text-[11px] text-muted">Pontuação</span>
              <strong className="font-mono text-2xl text-fg tabular-nums">{result.score}</strong>
            </div>
            <div className="rounded-xl border border-line bg-card-alt/40 p-3">
              <span className="block text-[11px] text-muted">Recorde</span>
              <strong className="font-mono text-2xl text-burgundy dark:text-gold tabular-nums">{result.bestScore}</strong>
            </div>
            <div className="rounded-xl border border-line bg-card-alt/40 p-3">
              <span className="block text-[11px] text-muted">XP ganho</span>
              <strong className="font-mono text-2xl text-success dark:text-emerald-300 tabular-nums">+{result.xpAwarded}</strong>
            </div>
          </div>
          {result.capped && (
            <p className="text-xs text-muted">
              Limite diário de XP em jogos atingido para esta partida (máx. 120 XP/jogo e 300 XP/dia em jogos). Continue a treinar livremente — os seus recordes e revisões SM-2 continuam a contar!
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            <SecondaryButton
              onClick={() => {
                submittedRef.current = false;
                setResult(null);
                reset();
                setRunKey((k) => k + 1);
              }}
            >
              <RotateCcw className="h-4 w-4" /> Jogar outra vez
            </SecondaryButton>
            <Link
              to="/jogos"
              className="tap-target inline-flex items-center gap-2 rounded-xl bg-burgundy px-5 text-sm font-semibold text-parchment dark:bg-gold dark:text-navy"
            >
              <Award className="h-4 w-4" /> Escolher outro jogo
            </Link>
          </div>
        </Card>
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
            <GameComponent key={runKey} onFinish={handleFinish} paused={paused} />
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
