import React, { useMemo, useState } from 'react';
import { normalizeFindings } from '../lib/finding.js';
import { computeScore, sortFindings, summarize } from '../lib/score.js';
import FindingItem from './FindingItem.jsx';

/**
 * Findings tab content:
 * 1. Clear score + calm chips
 * 2. Collapsed amber skipped-checks note
 * 3. One compact filter row (Severity/Status dropdowns + Source tabs)
 * 4. "Fix all" button for all safe automatic patches
 * 5. Compact accordion findings list (only one card open at a time)
 */
export default function FindingsSurface({
  review,
  findings,
  loading,
  bangla,
  openId,
  onToggleFinding,
  onStatusChange,
  onApplyFix,
  onFixAll,
  onHighlightLine,
}) {
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [warningsOpen, setWarningsOpen] = useState(false);

  const safeFindings = useMemo(() => normalizeFindings(findings), [findings]);
  const summary = useMemo(() => summarize(safeFindings), [safeFindings]);
  const score = useMemo(() => computeScore(safeFindings), [safeFindings]);

  const safeFixCount = useMemo(
    () => safeFindings.filter((f) => (f.status || 'open') === 'open' && Boolean(f.patch)).length,
    [safeFindings],
  );

  const visible = useMemo(() => {
    let list = sortFindings(safeFindings);
    if (severityFilter !== 'all') list = list.filter((f) => f.severity === severityFilter);
    if (statusFilter !== 'all') list = list.filter((f) => (f.status || 'open') === statusFilter);
    if (sourceFilter !== 'all') list = list.filter((f) => f.source === sourceFilter);
    return list;
  }, [safeFindings, severityFilter, statusFilter, sourceFilter]);

  const warningsList = Array.isArray(review?.warnings) ? review.warnings : [];
  const parserErrorInWarnings = warningsList.some((w) => /parser|syntax/i.test(String(w)));
  const isClean = safeFindings.length === 0 && !parserErrorInWarnings;
  const allClosed = safeFindings.length > 0 && summary.open === 0;

  if (loading) {
    return (
      <div className="empty-state" role="status">
        Analyzing code statically…
      </div>
    );
  }

  if (!review) {
    return (
      <div className="empty-state">
        Press <strong>Analyze</strong> to inspect findings without running your code, or press <strong>Run</strong> to execute Python in your browser.
      </div>
    );
  }

  return (
    <>
      {/* 1. Score + calm chips */}
      <div className="score-bar">
        <div className="score-bar__main" aria-label={`Code score ${score} out of 100`}>
          <span className="score-bar__num">{score}</span>
          <span className="score-bar__label">/ 100 Code score</span>
        </div>
        <div className="chips-row" aria-label="Findings summary">
          <span className="chip chip--error">{summary.errors} errors</span>
          <span className="chip chip--warning">{summary.warnings} warnings</span>
          <span className="chip chip--info">{summary.info} info</span>
          <span className="chip chip--mint">{summary.resolved} resolved</span>
        </div>
      </div>

      {/* 2. Collapsed amber note for skipped checks (never green) */}
      {warningsList.length > 0 && (
        <div className="skipped-note" role="note">
          <button
            type="button"
            onClick={() => setWarningsOpen((v) => !v)}
            aria-expanded={warningsOpen}
            className="skipped-note__toggle"
          >
            <span>
              {warningsList.length} check{warningsList.length === 1 ? ' was' : 's were'} skipped. Details
            </span>
            <span aria-hidden="true">{warningsOpen ? '−' : '+'}</span>
          </button>
          {warningsOpen && (
            <p className="skipped-note__details">{warningsList.join(' ')}</p>
          )}
        </div>
      )}

      {/* 3. One compact filter row */}
      <div className="filters-row">
        <div className="filters-row__selects">
          <select
            aria-label="Filter by severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="lab-select"
          >
            <option value="all">All severities</option>
            <option value="error">Errors</option>
            <option value="warning">Warnings</option>
            <option value="info">Info</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="lab-select"
          >
            <option value="all">All statuses</option>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </div>

        <div className="filter-pills" role="group" aria-label="Filter by source">
          {[
            ['all', 'All'],
            ['parser', 'Parser'],
            ['rule', 'Rule'],
            ['ai', 'AI'],
          ].map(([val, label]) => (
            <button
              key={val}
              type="button"
              aria-pressed={sourceFilter === val}
              onClick={() => setSourceFilter(val)}
              className="filter-pill"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Fix all button for safe automatic patches */}
      {safeFixCount > 0 && onFixAll && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--graphite)' }}>
            {safeFixCount} safe automatic fix{safeFixCount === 1 ? '' : 'es'} available
          </span>
          <button type="button" onClick={onFixAll} className="lab-btn lab-btn--primary">
            Fix all ({safeFixCount})
          </button>
        </div>
      )}

      {/* 5. Compact accordion findings list */}
      {isClean && (
        <div className="banner banner--success">
          No issues matched these checks. Static checks never prove absence of bugs.
        </div>
      )}

      {!isClean && safeFindings.length === 0 && parserErrorInWarnings && (
        <p role="alert" className="banner banner--error">
          A parser warning was reported, so this snippet cannot be marked clean.
        </p>
      )}

      {allClosed && (
        <p role="status" className="banner banner--success">
          All findings in this review are resolved or dismissed.
        </p>
      )}

      {safeFindings.length > 0 && visible.length === 0 && (
        <div className="empty-state">Current filters match zero findings.</div>
      )}

      <div className="finding-list">
        {visible.map((f) => (
          <FindingItem
            key={f.id}
            finding={f}
            bangla={bangla}
            expanded={f.id === openId}
            onToggleOpen={onToggleFinding}
            onStatusChange={onStatusChange}
            onApplyFix={onApplyFix}
            onHighlightLine={onHighlightLine}
          />
        ))}
      </div>

      <p style={{ margin: 'auto 0 0', paddingTop: '8px', fontSize: '0.75rem', color: 'var(--graphite)', textAlign: 'center' }}>
        Suggestions only, not proof of a bug. Static checks never run your code.
      </p>
    </>
  );
}
