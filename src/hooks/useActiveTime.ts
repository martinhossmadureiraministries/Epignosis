import { useCallback, useEffect, useRef, useState } from 'react';

const currentTime = () => performance.now();

/** Mede apenas tempo visível e não pausado, incluindo frações entre intervalos. */
export function useActiveTime(autoPause = true, now = currentTime) {
  const [manualPaused, setManualPaused] = useState(false);
  const [hiddenPaused, setHiddenPaused] = useState(
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const elapsedRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);
  const paused = manualPaused || (autoPause && hiddenPaused);

  const flush = useCallback(() => {
    if (lastTickRef.current !== null) {
      elapsedRef.current += Math.max(0, now() - lastTickRef.current) / 1000;
      lastTickRef.current = null;
    }
  }, [now]);
  useEffect(() => {
    const onVisibility = () => {
      if (autoPause && document.hidden) flush();
      setHiddenPaused(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [autoPause, flush]);
  useEffect(() => {
    if (paused) { flush(); return; }
    lastTickRef.current = now();
    return flush;
  }, [paused, flush, now]);
  const reset = useCallback(() => {
    elapsedRef.current = 0;
    lastTickRef.current = paused ? null : now();
    setManualPaused(false);
  }, [paused, now]);
  const getElapsedSeconds = useCallback(() => {
    const live = lastTickRef.current === null ? 0 : Math.max(0, now() - lastTickRef.current) / 1000;
    return Math.max(0, Math.floor(elapsedRef.current + live));
  }, [now]);
  return { paused, manualPaused, hiddenPaused, setManualPaused, reset, getElapsedSeconds };
}
