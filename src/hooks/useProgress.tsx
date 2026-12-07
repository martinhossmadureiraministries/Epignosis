import { liveQuery } from 'dexie';
import { useContext, useEffect, useState, createContext, type ReactNode } from 'react';
import {
  EMPTY_SNAPSHOT,
  progressRepository,
  type ProgressRepository,
  type ProgressSnapshot,
} from '../repositories/progressRepository';
import { ensureDatabaseSeeded } from '../db/koineDb';

interface ProgressContextValue {
  snapshot: ProgressSnapshot;
  error: string | null;
  repo: ProgressRepository;
}

const ProgressContext = createContext<ProgressContextValue>({
  snapshot: EMPTY_SNAPSHOT,
  error: null,
  repo: progressRepository,
});

export function ProgressProvider({
  children,
  repo = progressRepository,
}: {
  children: ReactNode;
  repo?: ProgressRepository;
}) {
  const [snapshot, setSnapshot] = useState<ProgressSnapshot>(EMPTY_SNAPSHOT);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let sub: { unsubscribe: () => void } | null = null;

    // 1) Abre/migra Dexie e faz seed FORA do liveQuery (nunca 'rw' dentro de um querier reativo).
    // 2) Só depois subscreve leituras reativas — sem corrida nem flicker de léxico vazio no arranque.
    void ensureDatabaseSeeded()
      .then(() => {
        if (cancelled) return;
        sub = liveQuery(() => repo.loadSnapshot()).subscribe({
          next: (value) => {
            if (!cancelled) {
              setSnapshot(value);
              setError(null);
            }
          },
          error: (err: unknown) => {
            if (!cancelled) {
              setError(err instanceof Error ? err.message : 'Falha ao abrir a base de dados local.');
            }
          },
        });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Falha ao preparar a base de dados local.');
        }
      });

    return () => {
      cancelled = true;
      sub?.unsubscribe();
    };
  }, [repo]);

  return (
    <ProgressContext.Provider value={{ snapshot, error, repo }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  return useContext(ProgressContext);
}
