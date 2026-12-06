import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Mede segundos ativos de uma partida, pausando quando o separador/app vai para background.
 * Expõe também estado de pausa automática por visibilidade para congelar animações.
 */
export function useActiveTime(autoPause = true) {
  const [manualPaused, setManualPaused] = useState(false);
  const [hiddenPaused, setHiddenPaused] = useState(
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const elapsedRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);

  const paused = manualPaused || (autoPause && hiddenPaused);

  useEffect(() => {
    const onVisibility = () => {
      setHiddenPaused(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (paused) {
      lastTickRef.current = null;
      return;
    }
    lastTickRef.current = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      if (lastTickRef.current !== null) {
        elapsedRef.current += (now - lastTickRef.current) / 1000;
      }
      lastTickRef.current = now;
    }, 500);
    return () => window.clearInterval(id);
  }, [paused]);

  const reset = useCallback(() => {
    elapsedRef.current = 0;
    lastTickRef.current = performance.now();
    setManualPaused(false);
  }, []);

  const getElapsedSeconds = useCallback(() => Math.max(0, Math.round(elapsedRef.current)), []);

  return {
    paused,
    manualPaused,
    hiddenPaused,
    setManualPaused,
    reset,
    getElapsedSeconds,
  };
}
