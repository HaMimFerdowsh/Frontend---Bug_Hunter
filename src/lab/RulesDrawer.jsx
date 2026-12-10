import React, { useEffect, useMemo } from 'react';
import { LANGUAGES, SEVERITY_META } from '../config.js';

/** Rule toggles drawer grouped by language, saved in localStorage. */
export default function RulesDrawer({ open, onClose, rules, toggles, onToggle }) {
  const grouped = useMemo(() => {
    const map = new Map();
    for (const r of rules || []) {
      if (!map.has(r.language)) map.set(r.language, []);
      map.get(r.language).push(r);
    }
    return map;
  }, [rules]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const langLabel = (code) => LANGUAGES.find((l) => l.value === code)?.label || code;

  return (
    <div className="overlay-root" role="dialog" aria-modal="true" aria-label="Rule settings" data-lenis-prevent>
      <button type="button" aria-label="Close rule settings" onClick={onClose} className="overlay-backdrop" />
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 400 }}>
              Rule Checks
            </h2>
            <p style={{ margin: '0.15rem 0 0', fontSize: '0.78rem', color: 'var(--graphite)' }}>
              Toggle static checks per language. Saved on this device.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close rule settings" className="btn btn-secondary btn-sm">
            ✕
          </button>
        </div>

        <div className="drawer-body">
          {(!rules || rules.length === 0) && (
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--graphite)' }}>
              No rules loaded yet. Start the backend API and reopen Rules to configure checks.
            </p>
          )}

          {[...grouped.entries()].map(([lang, list]) => (
            <section key={lang} aria-label={`${langLabel(lang)} rules`}>
              <h3 className="finding-group-title">{langLabel(lang)}</h3>
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                {list.map((r) => {
                  const enabled = toggles?.[r.ruleId] ?? r.enabledByDefault;
                  return (
                    <div
                      key={`${lang}-${r.ruleId}`}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.75rem',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-hairline)',
                        background: 'var(--surface-ivory)',
                      }}
                    >
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={`${enabled ? 'Disable' : 'Enable'} rule ${r.ruleId}: ${r.title}`}
                        onClick={() => onToggle(r.ruleId, !enabled)}
                        className="switch-btn"
                      >
                        <span className="switch-btn__thumb" />
                      </button>
                      <div style={{ minWidth: 0 }}>
                        <div className="chips-row">
                          <span className="line-tag">{r.ruleId}</span>
                          <span className={`chip chip--${r.severity || 'info'}`}>
                            {SEVERITY_META[r.severity]?.label || r.severity}
                          </span>
                        </div>
                        <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', fontWeight: 700 }}>{r.title}</p>
                        <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: 'var(--graphite)' }}>
                          {r.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </aside>
    </div>
  );
}
