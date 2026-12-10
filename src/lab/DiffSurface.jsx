import React, { useEffect, useMemo, useState } from 'react';
import { api, friendlyError } from '../api.js';
import { overLineLimit } from '../hooks/useLimits.js';
import CodeSurface from './CodeSurface.jsx';
import FindingItem from './FindingItem.jsx';

const GROUPS = [
  { key: 'fixed', title: 'Fixed', help: 'Present in the old snippet, resolved in the new one.' },
  { key: 'introduced', title: 'New issues', help: 'Introduced in the updated code.' },
  { key: 'unchanged', title: 'Unchanged', help: 'Present in both revisions.' },
];

/** Compare two code revisions via POST /review/diff. Supports pre-filling from auto-fix Undo state. */
export default function DiffSurface({
  language,
  onLanguageChange,
  limits,
  bangla,
  initialOldCode = '',
  initialNewCode = '',
  seedTick = 0,
}) {
  const [oldCode, setOldCode] = useState(initialOldCode);
  const [newCode, setNewCode] = useState(initialNewCode);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!seedTick) return;
    setOldCode(initialOldCode);
    setNewCode(initialNewCode);
    setResult(null);
    setError('');
  }, [seedTick, initialOldCode, initialNewCode]);

  const tooLong = overLineLimit(oldCode, limits) || overLineLimit(newCode, limits);
  const empty = useMemo(() => !oldCode.trim() || !newCode.trim(), [oldCode, newCode]);

  const compare = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      setResult(await api.reviewDiff({ language, oldCode, newCode }));
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="diff-editors">
        <div className="lab-pane">
          <CodeSurface
            id="diff-old-code"
            label="Original version"
            value={oldCode}
            onChange={setOldCode}
            language={language}
            onLanguageChange={onLanguageChange}
            limits={limits}
          />
        </div>
        <div className="lab-pane">
          <CodeSurface
            id="diff-new-code"
            label="Updated version"
            value={newCode}
            onChange={setNewCode}
            language={language}
            showLanguage={false}
            limits={limits}
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="banner banner--error" style={{ marginTop: '16px' }}>
          {error}
        </p>
      )}

      <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
        <button
          type="button"
          onClick={compare}
          disabled={loading || tooLong || empty}
          className="lab-btn lab-btn--primary"
        >
          {loading ? 'Comparing…' : 'Compare Versions'}
        </button>
      </div>

      {result && (
        <div style={{ marginTop: '16px', display: 'grid', gap: '16px' }} aria-label="Diff comparison results">
          <p className="banner banner--notice">{result.summary || 'Comparison complete.'}</p>
          {GROUPS.map(({ key, title, help }) => (
            <section key={key} aria-label={title}>
              <h3 className="finding-group-title" style={{ marginTop: 0 }}>
                {title} ({result[key]?.length || 0}) —{' '}
                <span style={{ fontWeight: 400, textTransform: 'none' }}>{help}</span>
              </h3>
              {(result[key]?.length || 0) === 0 ? (
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--graphite)' }}>
                  None in this group.
                </p>
              ) : (
                <div className="finding-list">
                  {result[key].map((f) => (
                    <FindingItem key={`${key}-${f.id}`} finding={f} bangla={bangla} compact expanded />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
