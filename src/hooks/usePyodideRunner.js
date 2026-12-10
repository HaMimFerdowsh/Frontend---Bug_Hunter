import { useCallback, useEffect, useRef, useState } from 'react';

const TIMEOUT_MS = 5000;

/**
 * Manages lazy Pyodide execution inside a Web Worker with a hard 5-second timeout.
 * Terminates hung/infinite-loop workers cleanly and resets for the next Run.
 */
export function usePyodideRunner() {
  const workerRef = useRef(null);
  const timerRef = useRef(null);
  const runIdRef = useRef(0);

  const [booting, setBooting] = useState(false);
  const [running, setRunning] = useState(false);
  const [entries, setEntries] = useState([]); // { kind: 'out' | 'err', text: string, line?: number | null }

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => {
    clearTimer();
    workerRef.current?.terminate();
    workerRef.current = null;
  }, []);

  const clearOutput = useCallback(() => {
    setEntries([]);
  }, []);

  const runPython = useCallback((code) => {
    clearTimer();
    runIdRef.current += 1;
    const currentId = runIdRef.current;

    if (!workerRef.current) {
      workerRef.current = new Worker(
        new URL('../workers/pyodideWorker.js', import.meta.url),
        { type: 'module' },
      );
    }

    const worker = workerRef.current;
    setBooting(true);
    setRunning(true);
    setEntries([]);

    worker.onmessage = (event) => {
      const msg = event.data || {};
      if (msg.id !== currentId) return;

      if (msg.type === 'booting') {
        setBooting(true);
        return;
      }

      if (msg.type === 'started') {
        setBooting(false);
        clearTimer();
        timerRef.current = setTimeout(() => {
          if (runIdRef.current !== currentId) return;
          worker.terminate();
          workerRef.current = null;
          setBooting(false);
          setRunning(false);
          setEntries((prev) => [
            ...prev,
            { kind: 'err', text: 'Stopped: took too long.', line: null },
          ]);
        }, TIMEOUT_MS);
        return;
      }

      if (msg.type === 'done') {
        clearTimer();
        setBooting(false);
        setRunning(false);
        const next = [];
        for (const out of msg.stdout || []) {
          next.push({ kind: 'out', text: out, line: null });
        }
        for (const err of msg.stderr || []) {
          next.push({ kind: 'err', text: err.text, line: err.line ?? null });
        }
        if (next.length === 0) {
          next.push({ kind: 'out', text: '(Finished with no printed output)', line: null });
        }
        setEntries(next);
        return;
      }

      if (msg.type === 'error') {
        clearTimer();
        setBooting(false);
        setRunning(false);
        setEntries([{ kind: 'err', text: msg.error, line: msg.line ?? null }]);
      }
    };

    worker.onerror = () => {
      if (runIdRef.current !== currentId) return;
      clearTimer();
      worker.terminate();
      workerRef.current = null;
      setBooting(false);
      setRunning(false);
      setEntries([{ kind: 'err', text: 'Python worker failed to start. Try running again.', line: null }]);
    };

    worker.postMessage({ id: currentId, type: 'run', code });
  }, []);

  return { booting, running, entries, runPython, clearOutput };
}
