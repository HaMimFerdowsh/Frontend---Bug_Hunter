import React, { useState } from 'react';
import { SEVERITY_META } from '../config.js';
import { normalizeFinding } from '../lib/finding.js';
import { fixLabels } from '../lib/labels.js';
import EvidenceStepper from './EvidenceStepper.jsx';

function Disclosure({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="finding-disclosure">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="finding-disclosure__btn"
      >
        <span aria-hidden="true">{open ? '▾ ' : '▸ '}</span>
        {title}
      </button>
      {open && <div style={{ marginTop: '8px' }}>{children}</div>}
    </div>
  );
}

/** Render `inline code` backtick spans as crisp monospace pills instead of raw backticks. */
function renderInlineCode(text) {
  if (!text) return null;
  const parts = String(text).split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code key={idx} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

async function copyText(text, setCopied) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
  setCopied(true);
  setTimeout(() => setCopied(false), 1500);
}

/**
 * Compact finding accordion card with clear severity/type highlight badges.
 * Explanation and Suggested fix stay hidden until clicked; parent keeps only one open.
 */
export default function FindingItem({
  finding: rawFinding,
  bangla = false,
  compact = false,
  expanded = false,
  onToggleOpen,
  onStatusChange,
  onApplyFix,
  onHighlightLine,
}) {
  const finding = normalizeFinding(rawFinding) || {};
  const labels = fixLabels(bangla);
  const [copied, setCopied] = useState(false);
  const [patchCopied, setPatchCopied] = useState(false);

  const sev = finding.severity || 'info';
  const meta = SEVERITY_META[sev] || SEVERITY_META.info;
  const status = finding.status || 'open';
  const isResolved = status === 'resolved';
  const isDismissed = status === 'dismissed';
  const explanation = bangla && finding.explanationBn ? finding.explanationBn : finding.explanation;
  const confidencePct = Math.round(Math.max(0, Math.min(1, finding.confidence ?? 0)) * 100);
  const hasSafePatch = Boolean(finding.patch);

  const sevClass =
    sev === 'error'
      ? 'finding-card--error'
      : sev === 'warning'
        ? 'finding-card--warning'
        : 'finding-card--info';

  const typeBadgeClass =
    sev === 'error'
      ? 'type-badge--error'
      : sev === 'warning'
        ? 'type-badge--warning'
        : 'type-badge--info';

  const sourceLabel =
    finding.source === 'ai'
      ? 'AI Review'
      : finding.source === 'parser'
        ? 'Parser'
        : 'Rule';

  return (
    <article
      className={`finding-card ${sevClass} ${expanded ? 'finding-card--open' : ''} ${
        isResolved ? 'finding-card--resolved' : isDismissed ? 'finding-card--muted' : ''
      }`}
      aria-label={`${meta.label}: ${finding.title}`}
    >
      <button
        type="button"
        onClick={() => onToggleOpen?.(finding)}
        aria-expanded={expanded}
        className="finding-card__summary"
      >
        <div className="finding-card__left">
          <span className={`type-badge ${typeBadgeClass}`}>
            <span className={`finding-dot finding-dot--${sev}`} aria-hidden="true" />
            {meta.label}
          </span>
          <span className={`source-badge ${finding.source === 'ai' ? 'source-badge--ai' : ''}`}>
            {sourceLabel}
          </span>
          <h4 className="finding-card__title">{finding.title}</h4>
        </div>

        <div className="finding-card__meta">
          {finding.line != null && (
            <span className="line-tag">
              L{finding.line}
              {finding.endLine && finding.endLine !== finding.line ? `–${finding.endLine}` : ''}
            </span>
          )}
          <span>{finding.ruleId}</span>
          <span>{confidencePct}%</span>
          {isResolved && <span className="chip chip--mint">Resolved</span>}
          {isDismissed && <span className="chip">Dismissed</span>}
        </div>
      </button>

      {expanded && (
        <div className="finding-card__body">
          {!isDismissed && (
            <>
              <p className="finding-card__explain">{renderInlineCode(explanation)}</p>

              {!compact && (
                <div className="finding-fix-box">
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink)' }}>
                      Suggested fix
                    </span>
                    <span className={`chip ${hasSafePatch || finding.fixVerified ? 'chip--mint' : 'chip--warning'}`}>
                      {hasSafePatch || finding.fixVerified ? labels.verified : 'Manual hint'}
                    </span>
                  </div>

                  {finding.suggestion ? (
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink)', whiteSpace: 'pre-wrap' }}>
                      {renderInlineCode(finding.suggestion)}
                    </p>
                  ) : !finding.fixedCode ? (
                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--graphite)' }}>
                      No automatic fix available for this finding.
                    </p>
                  ) : null}

                  {finding.fixedCode && (
                    <>
                      {finding.fixNote && (
                        <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--graphite)' }}>
                          {finding.fixNote}
                        </p>
                      )}
                      <div className="code-snippet">
                        <pre>{finding.fixedCode}</pre>
                        <button
                          type="button"
                          onClick={() => copyText(finding.fixedCode, setCopied)}
                          className="lab-btn code-snippet__copy"
                        >
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      {finding.fixVerified && (
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--graphite)' }}>
                          {labels.validSyntaxNote}
                        </p>
                      )}
                    </>
                  )}

                  {onStatusChange && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', paddingTop: '4px' }}>
                      {status === 'open' ? (
                        <>
                          {onApplyFix && (
                            <button
                              type="button"
                              onClick={() => onApplyFix(finding)}
                              disabled={!hasSafePatch}
                              title={
                                hasSafePatch
                                  ? 'Apply verified line-range patch to editor'
                                  : 'No automatic patch available — edit manually using the hint above'
                              }
                              className="lab-btn lab-btn--primary"
                            >
                              {labels.applyFix}
                            </button>
                          )}
                          {!onApplyFix && finding.fixedCode && (
                            <button
                              type="button"
                              onClick={() => copyText(finding.fixedCode, setPatchCopied)}
                              className="lab-btn lab-btn--primary"
                            >
                              {patchCopied ? 'Copied' : 'Copy code'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onStatusChange(finding, 'resolved')}
                            className="lab-btn"
                          >
                            Resolve
                          </button>
                          <button
                            type="button"
                            onClick={() => onStatusChange(finding, 'dismissed')}
                            className="lab-btn"
                          >
                            Dismiss
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onStatusChange(finding, 'open')}
                          className="lab-btn"
                        >
                          Reopen
                        </button>
                      )}
                    </div>
                  )}

                  {status === 'open' && !hasSafePatch && (
                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--graphite)' }}>
                      This error needs a manual edit in the editor (no single-line safe patch matched).
                    </p>
                  )}
                </div>
              )}

              {compact && finding.suggestion && (
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink)', whiteSpace: 'pre-wrap' }}>
                  {renderInlineCode(finding.suggestion)}
                </p>
              )}

              {!compact && finding.evidence?.length > 0 && (
                <Disclosure title="Evidence trail">
                  <EvidenceStepper evidence={finding.evidence} onHighlightLine={onHighlightLine} />
                </Disclosure>
              )}

              {!compact && finding.debugQuestion && (
                <Disclosure title="Think about it">
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--graphite)', fontStyle: 'italic' }}>
                    {renderInlineCode(finding.debugQuestion)}
                  </p>
                </Disclosure>
              )}

              {!compact && finding.proofInput && (
                <Disclosure title="Example trigger input">
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink)' }}>{finding.proofInput}</p>
                </Disclosure>
              )}

              {!compact && finding.disproveIf && (
                <Disclosure title="Possible false alarm if…">
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--graphite)' }}>{finding.disproveIf}</p>
                </Disclosure>
              )}
            </>
          )}

          {isDismissed && onStatusChange && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '12px' }}>
              <button
                type="button"
                onClick={() => onStatusChange(finding, 'open')}
                className="lab-btn"
              >
                Reopen
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
