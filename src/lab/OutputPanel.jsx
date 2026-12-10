import React from 'react';

/**
 * Dark monospace console panel for browser-executed Python stdout and errors.
 * Clicking an error's line number jumps to and highlights that line in the editor.
 */
export default function OutputPanel({
  booting,
  running,
  entries,
  onClear,
  onJumpToLine,
}) {
  return (
    <div className="output-console" aria-label="Python execution output">
      <div className="output-console__bar">
        <span className="output-console__title">
          {booting ? 'Starting Python…' : running ? 'Running (5s limit)…' : 'Console'}
        </span>
        <button
          type="button"
          onClick={onClear}
          disabled={running || entries.length === 0}
          className="output-console__clear"
        >
          Clear
        </button>
      </div>

      <div className="output-console__body" role="log" aria-live="polite">
        {booting && (
          <p className="output-console__status">Starting Python…</p>
        )}

        {!booting && running && entries.length === 0 && (
          <p className="output-console__status">Running Python in browser…</p>
        )}

        {!booting && !running && entries.length === 0 && (
          <p className="output-console__empty">Press Run to see output</p>
        )}

        {entries.map((entry, idx) => (
          <div
            key={idx}
            className={`output-line ${entry.kind === 'err' ? 'output-line--err' : 'output-line--out'}`}
          >
            {entry.kind === 'err' && entry.line != null && (
              <button
                type="button"
                onClick={() => onJumpToLine?.(entry.line)}
                className="output-line__jump"
                aria-label={`Jump to line ${entry.line} in editor`}
              >
                Line {entry.line}
              </button>
            )}
            <pre className="output-line__text">{entry.text}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}
