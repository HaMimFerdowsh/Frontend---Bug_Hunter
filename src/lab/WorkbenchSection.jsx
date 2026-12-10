import React, { useMemo } from 'react';
import { normalizeFindings } from '../lib/finding.js';
import { sampleFor } from '../samples.js';
import CodeSurface from './CodeSurface.jsx';
import DiffSurface from './DiffSurface.jsx';
import FindingsSurface from './FindingsSurface.jsx';
import OutputPanel from './OutputPanel.jsx';

const SEV_RANK = { error: 3, warning: 2, info: 1 };

/**
 * Equal-height two-column analyzer on desktop, 3-tab switcher on mobile (Code | Findings | Output),
 * top toolbar (Analyze & Run / Compare Versions on left; Sample, Clear, AI review, Diff, Undo on right).
 */
export default function WorkbenchSection({
  backendStatus,
  aiConfigured = null,
  mode,
  onModeChange,
  mobileTab,
  onMobileTabChange,
  resultsTab,
  onResultsTabChange,
  language,
  onLanguageChange,
  code,
  onCodeChange,
  limits,
  tooLong,
  highlight,
  bannerError,
  notice,
  loading,
  review,
  findings,
  openFindingId,
  bangla,
  undoFix,
  diffSeed,
  pyBooting,
  pyRunning,
  pyOutput,
  onClearOutput,
  onAnalyze,
  onRun,
  onLoadSample,
  onClearCode,
  onOpenAi,
  onOpenDiff,
  onUndoFix,
  onToggleFinding,
  onStatusChange,
  onApplyFix,
  onFixAll,
  onHighlightLine,
  onJumpToLine,
}) {
  const lineMarkers = useMemo(() => {
    const map = new Map();
    for (const f of normalizeFindings(findings)) {
      if ((f.status || 'open') !== 'open' || f.line == null) continue;
      const prev = map.get(f.line);
      const sev = f.severity || 'info';
      if (!prev) {
        map.set(f.line, { severity: sev, titles: [f.title] });
      } else {
        const best = (SEV_RANK[sev] || 0) > (SEV_RANK[prev.severity] || 0) ? sev : prev.severity;
        map.set(f.line, { severity: best, titles: [...prev.titles, f.title] });
      }
    }
    return map;
  }, [findings]);

  return (
    <section id="lab" className="lab-section" aria-labelledby="lab-heading">
      <div className="container">
        <header className="lab-intro">
          <h2 id="lab-heading" className="lab-intro__title">
            Live <em className="serif-italic">Bug Hunter</em> workbench.
          </h2>
          <p className="lab-intro__sub">
            Inspect static findings line by line or run Python inside a safe browser sandbox.
          </p>
        </header>

        {backendStatus === 'offline' && (
          <p role="alert" className="banner banner--error" style={{ marginBottom: '16px' }}>
            Backend is not reachable. Start it with{' '}
            <code style={{ fontFamily: 'var(--font-mono)' }}>uvicorn main:app --reload</code> for static Analyze (in-browser Python Run still works).
          </p>
        )}

        <div className="lab-shell">
          <div className="lab-topbar">
            {/* Phone-only 3-tab switcher */}
            <div className="lab-segmented lab-mobile-only" role="tablist" aria-label="Analyzer panels">
              {[
                ['code', 'Code'],
                ['findings', 'Findings'],
                ['output', 'Output'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={mode === 'review' && mobileTab === key}
                  onClick={() => {
                    onModeChange('review');
                    onMobileTabChange(key);
                    if (key === 'findings' || key === 'output') {
                      onResultsTabChange(key);
                    }
                  }}
                  className="lab-segmented__btn"
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Desktop mode tabs on the left */}
            <div className="lab-segmented lab-desktop-only" role="tablist" aria-label="Analyzer mode">
              {[
                ['review', 'Analyze & Run'],
                ['diff', 'Compare Versions'],
              ].map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => onModeChange(m)}
                  className="lab-segmented__btn"
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Right toolbar actions: Sample, Clear, AI review, Diff (+ Undo when active) */}
            <div className="lab-tools-row">
              {mode === 'review' && (
                <>
                  <button
                    type="button"
                    onClick={() => onLoadSample(sampleFor(language))}
                    className="lab-btn"
                  >
                    Sample
                  </button>
                  <button type="button" onClick={onClearCode} className="lab-btn">
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={onOpenAi}
                    disabled={tooLong || !code.trim()}
                    title={
                      aiConfigured === true
                        ? 'LLM connected — open optional redacted AI review'
                        : aiConfigured === false
                          ? 'LLM key not configured yet in backend/.env'
                          : 'Open optional redacted AI review'
                    }
                    className="lab-btn"
                  >
                    {aiConfigured !== null && (
                      <span
                        className={`status-dot ${aiConfigured ? 'status-dot--online' : ''}`}
                        aria-hidden="true"
                      />
                    )}
                    <span>AI review</span>
                  </button>
                  {undoFix && (
                    <button
                      type="button"
                      onClick={onUndoFix}
                      title="Undo last auto-fix (Ctrl/Cmd+Z)"
                      className="lab-btn"
                    >
                      Undo
                    </button>
                  )}
                </>
              )}
              <button
                type="button"
                onClick={mode === 'diff' ? () => onModeChange('review') : onOpenDiff}
                className="lab-btn"
                title={undoFix ? 'Compare before and after auto-fix' : 'Compare two versions of code'}
              >
                {mode === 'diff' ? 'Analyze & Run' : 'Diff'}
              </button>
            </div>
          </div>

          {mode === 'diff' ? (
            <DiffSurface
              language={language}
              onLanguageChange={onLanguageChange}
              limits={limits}
              bangla={bangla}
              initialOldCode={undoFix?.code || ''}
              initialNewCode={undoFix ? code : ''}
              seedTick={diffSeed}
            />
          ) : (
            <div className="lab-split">
              <section
                aria-label="Code editor"
                className={`lab-pane ${mobileTab !== 'code' ? 'lab-pane--hidden-mobile' : ''}`}
              >
                <CodeSurface
                  id="main-code"
                  label="Your code"
                  value={code}
                  onChange={onCodeChange}
                  language={language}
                  onLanguageChange={onLanguageChange}
                  showHeaderActions
                  onAnalyze={onAnalyze}
                  onRun={onRun}
                  analyzing={loading}
                  running={pyRunning}
                  tooLong={tooLong}
                  limits={limits}
                  highlight={highlight}
                  lineMarkers={lineMarkers}
                  footerExtra={
                    (bannerError || notice) && (
                      <span
                        role={bannerError ? 'alert' : 'status'}
                        style={{
                          fontSize: '0.76rem',
                          color: bannerError ? 'var(--bug-terracotta)' : 'var(--sage)',
                          fontWeight: 600,
                        }}
                      >
                        {bannerError || notice}
                      </span>
                    )
                  }
                />
              </section>

              <section
                aria-label="Analyzer results"
                className={`lab-pane ${mobileTab === 'code' ? 'lab-pane--hidden-mobile' : ''}`}
              >
                <div className="results-header lab-desktop-only">
                  <div className="lab-segmented" role="tablist" aria-label="Results view">
                    {[
                      ['findings', 'Findings'],
                      ['output', 'Output'],
                    ].map(([tab, label]) => (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={resultsTab === tab}
                        onClick={() => {
                          onResultsTabChange(tab);
                          if (mobileTab !== 'code') onMobileTabChange(tab);
                        }}
                        className="lab-segmented__btn"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--graphite)' }}>
                    {resultsTab === 'output' ? 'Browser Python (5s limit)' : 'Static checks'}
                  </span>
                </div>

                {resultsTab === 'output' ? (
                  <OutputPanel
                    booting={pyBooting}
                    running={pyRunning}
                    entries={pyOutput}
                    onClear={onClearOutput}
                    onJumpToLine={onJumpToLine}
                  />
                ) : (
                  <div className="results-body">
                    <FindingsSurface
                      review={review}
                      findings={findings}
                      loading={loading}
                      bangla={bangla}
                      openId={openFindingId}
                      onToggleFinding={onToggleFinding}
                      onStatusChange={onStatusChange}
                      onApplyFix={onApplyFix}
                      onFixAll={onFixAll}
                      onHighlightLine={onHighlightLine}
                    />
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
