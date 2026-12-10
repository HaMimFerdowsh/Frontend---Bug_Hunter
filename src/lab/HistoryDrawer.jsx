import React, { useEffect } from 'react';
import { computeScore, summarize } from '../lib/score.js';
import RankSummary from './RankSummary.jsx';

/** History drawer displaying up to 20 reviews persisted in localStorage. */
export default function HistoryDrawer({ open, onClose, history, onRestore, onDelete, onClearAll }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="overlay-root" role="dialog" aria-modal="true" aria-label="Review history" data-lenis-prevent>
      <button type="button" aria-label="Close review history" onClick={onClose} className="overlay-backdrop" />
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 400 }}>
              Local History
            </h2>
            <p style={{ margin: '0.15rem 0 0', fontSize: '0.78rem', color: 'var(--graphite)' }}>
              Stored on this device only (latest 20).
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close review history" className="btn btn-secondary btn-sm">
            ✕
          </button>
        </div>

        <div className="drawer-body">
          <RankSummary history={history} />

          {history.length === 0 && (
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--graphite)' }}>
              No saved reviews yet. Run your first snippet review to record it here.
            </p>
          )}

          {history.map((entry) => {
            const s = summarize(entry.findings || []);
            const score = computeScore(entry.findings || []);
            const date = entry.createdAt ? new Date(entry.createdAt) : null;
            return (
              <article
                key={entry.id}
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-hairline)',
                  background: 'var(--surface-ivory)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onRestore(entry)}
                  style={{ width: '100%', border: 0, padding: 0, background: 'transparent', textAlign: 'left', cursor: 'pointer' }}
                  aria-label={`Restore review from ${date ? date.toLocaleString() : 'unknown date'}`}
                >
                  <div className="chips-row">
                    <span className="line-tag">{entry.language}</span>
                    <span className="chip">Score {score}/100</span>
                    <span style={{ fontSize: '0.74rem', color: 'var(--graphite)' }}>
                      {date ? date.toLocaleString() : ''}
                    </span>
                  </div>
                  <p style={{ margin: '0.45rem 0 0', fontSize: '0.76rem', color: 'var(--graphite)' }}>
                    {s.errors} errors · {s.warnings} warnings · {s.info} info · {s.resolved} resolved
                  </p>
                  <pre className="consent-pre" style={{ height: 'auto', maxHeight: '64px', overflow: 'hidden' }}>
                    {(entry.sourceCode || '').split('\n').slice(0, 3).join('\n')}
                  </pre>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(entry.id)}
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: '0.55rem' }}
                >
                  Delete
                </button>
              </article>
            );
          })}
        </div>

        {history.length > 0 && (
          <div className="drawer-footer">
            <button type="button" onClick={onClearAll} className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
              Clear all history
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
