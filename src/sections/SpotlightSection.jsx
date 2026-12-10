import React, { useState } from 'react';
import {
  SPOTLIGHT_CODE_BUG,
  SPOTLIGHT_CODE_FIXED,
  SPOTLIGHT_STEPS,
} from '../data/content.js';

/**
 * The ONE Special Moment: Interactive Bug-Hunt Studio built in semantic HTML/CSS.
 * Combines a highlighted code snippet, live Bug Report Card, and clickable checklist.
 */
export default function SpotlightSection() {
  const [stepIndex, setStepIndex] = useState(0);
  const current = SPOTLIGHT_STEPS[stepIndex];
  const lines = current.mode === 'fixed' ? SPOTLIGHT_CODE_FIXED : SPOTLIGHT_CODE_BUG;

  return (
    <section id="spotlight" className="section spotlight-section" aria-labelledby="spotlight-heading">
      <div className="container">
        <header className="section__head section__head--center" data-reveal>
          <p className="eyebrow">Interactive Studio</p>
          <h2 id="spotlight-heading" className="editorial-title section__title">
            See a bug <em className="serif-italic">clearly</em> before you touch a line.
          </h2>
          <p className="editorial-sub">
            Walk through the three-step checklist below to watch the snippet, evidence line, and bug report update together.
          </p>
        </header>

        <div className="spotlight-studio" data-reveal>
          <div className="spotlight-code-card" aria-label="Interactive Python snippet">
            <div className="spotlight-code-bar">
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>user_lookup.py</span>
              <span>{current.mode === 'fixed' ? 'Patched view' : `Focus: Line ${current.highlightLine}`}</span>
            </div>
            <ol className="spotlight-code-lines">
              {lines.map((lineText, idx) => {
                const lineNum = idx + 1;
                const isTarget = lineNum === current.highlightLine;
                const stateClass = isTarget
                  ? current.mode === 'fixed'
                    ? 'spotlight-code-line--fixed'
                    : 'spotlight-code-line--bug'
                  : '';
                return (
                  <li key={`${current.mode}-${lineNum}`} className={`spotlight-code-line ${stateClass}`}>
                    <span className="spotlight-code-line__num">{lineNum}</span>
                    <span>{lineText}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="spotlight-right">
            <div className="checklist-box" role="group" aria-label="Bug-hunt interactive checklist">
              {SPOTLIGHT_STEPS.map((step, idx) => {
                const active = stepIndex === idx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStepIndex(idx)}
                    className="checklist-btn"
                  >
                    <span className="checklist-check" aria-hidden="true">
                      {active ? '✓' : idx + 1}
                    </span>
                    <span>{step.label}</span>
                  </button>
                );
              })}
            </div>

            <article className="bug-report-card" aria-live="polite">
              <div className="chips-row" style={{ marginBottom: '0.5rem' }}>
                <span className={`chip ${current.mode === 'fixed' ? 'chip--mint' : 'chip--error'}`}>
                  {current.severity}
                </span>
                <span className="chip">Confidence {current.confidence}%</span>
              </div>
              <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', fontWeight: 700 }}>
                {current.title}
              </h3>
              <p style={{ margin: '0 0 0.7rem', fontSize: '0.88rem', color: 'var(--graphite)' }}>
                {current.explanation}
              </p>
              <div style={{ display: 'grid', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--graphite)' }}>
                <div>
                  <strong style={{ color: 'var(--ink)' }}>Trigger idea:</strong>{' '}
                  <code style={{ fontFamily: 'var(--font-mono)' }}>{current.triggerInput}</code>
                </div>
                <div>
                  <strong style={{ color: 'var(--ink)' }}>False alarm if:</strong> {current.falseAlarmIf}
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
