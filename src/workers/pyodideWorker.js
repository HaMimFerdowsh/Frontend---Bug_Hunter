/**
 * Web Worker that lazy-loads Pyodide on first Run and executes Python snippets
 * strictly in the browser without blocking the main UI thread.
 */

const PYODIDE_MJS = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.mjs';
const PYODIDE_INDEX = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';

let pyodideInstance = null;

async function ensurePyodide() {
  if (pyodideInstance) return pyodideInstance;
  const { loadPyodide } = await import(/* @vite-ignore */ PYODIDE_MJS);
  pyodideInstance = await loadPyodide({ indexURL: PYODIDE_INDEX });
  return pyodideInstance;
}

function friendlyPythonError(rawError) {
  const text = String(rawError || 'Unknown Python error');

  const modMatch = text.match(/ModuleNotFoundError:\s*No module named ['"]([^'"]+)['"]/);
  if (modMatch) {
    return `Library "${modMatch[1]}" is not available in the browser Python runner. Try built-in Python modules such as math, json, re, or collections.`;
  }

  if (/ImportError:/i.test(text) && /micropip|urllib|socket|ssl|sqlite3|tkinter|subprocess|multiprocessing/i.test(text)) {
    return 'That module or import cannot run inside the browser sandbox.';
  }

  if (/EOFError|input\(\)|Stdin/i.test(text)) {
    return 'Interactive input() is not supported in the browser runner. Try assigning test values directly in code.';
  }

  return text;
}

function extractLineNumber(text) {
  // Match traceback lines referencing user code (<exec> or <string>) or SyntaxError line
  const execMatches = [...String(text).matchAll(/File "(?:<exec>|<string>|<unknown>)", line (\d+)/g)];
  if (execMatches.length > 0) {
    return Number(execMatches[execMatches.length - 1][1]);
  }
  const syntaxMatch = String(text).match(/line (\d+)/i);
  return syntaxMatch ? Number(syntaxMatch[1]) : null;
}

self.onmessage = async (event) => {
  const { id, type, code } = event.data || {};
  if (type !== 'run') return;

  try {
    self.postMessage({ id, type: 'booting' });
    const py = await ensurePyodide();

    // Signal main thread that Pyodide is ready so the 5-second execution timer starts now
    self.postMessage({ id, type: 'started' });

    const stdoutLines = [];
    const stderrLines = [];

    py.setStdout({
      batched: (msg) => {
        stdoutLines.push(msg);
      },
    });
    py.setStderr({
      batched: (msg) => {
        stderrLines.push(msg);
      },
    });

    await py.runPythonAsync(code);

    self.postMessage({
      id,
      type: 'done',
      stdout: stdoutLines,
      stderr: stderrLines.map((line) => ({
        text: friendlyPythonError(line),
        line: extractLineNumber(line),
      })),
    });
  } catch (err) {
    const raw = err?.message || String(err);
    const isLoadError = !pyodideInstance && /fetch|network|import|loadPyodide/i.test(raw);
    self.postMessage({
      id,
      type: 'error',
      error: isLoadError
        ? 'Could not start browser Python (check your connection for the first-time download). Static Analyze still works.'
        : friendlyPythonError(raw),
      line: isLoadError ? null : extractLineNumber(raw),
    });
  }
};
