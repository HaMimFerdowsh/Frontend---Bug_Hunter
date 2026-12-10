import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { LANGUAGES } from '../config.js';
import { countLines } from '../hooks/useLimits.js';

const LINE_HEIGHT = 24;
const PADDING_TOP = 12;

/**
 * Code editor with synced line-number gutter, finding severity dots,
 * horizontal scroll / wrap-long-lines toggle, and jump-to-line support.
 */
export default function CodeSurface({
  id,
  label = 'Your code',
  value,
  onChange,
  language,
  onLanguageChange,
  showLanguage = true,
  showHeaderActions = false,
  onAnalyze,
  onRun,
  analyzing = false,
  running = false,
  tooLong = false,
  limits,
  highlight = { primary: null, soft: new Set(), jumpTick: 0 },
  lineMarkers = new Map(),
  subbarExtra = null,
  footerExtra = null,
  disabled = false,
}) {
  const textareaRef = useRef(null);
  const gutterRef = useRef(null);
  const backdropRef = useRef(null);
  const mirrorRef = useRef(null);

  const [scrollTop, setScrollTop] = useState(0);
  const [wrapLines, setWrapLines] = useState(false);
  const [lineHeights, setLineHeights] = useState([]);

  const lines = useMemo(() => value.split('\n'), [value]);
  const lineCount = countLines(value);
  const over = lineCount > limits.maxLines || value.length > limits.maxChars;
  const pct = Math.min(100, (lineCount / limits.maxLines) * 100);

  const counterClass = over
    ? 'editor-meta--over'
    : pct >= 90
      ? 'editor-meta--warn'
      : '';

  // Measure per-line visual heights when Wrap long lines is active so gutter dots stay aligned
  useLayoutEffect(() => {
    if (!wrapLines) {
      setLineHeights([]);
      return undefined;
    }
    const ta = textareaRef.current;
    const mirror = mirrorRef.current;
    if (!ta || !mirror) return undefined;

    const measure = () => {
      mirror.style.width = `${ta.clientWidth}px`;
      const spans = mirror.children;
      const next = [];
      for (let i = 0; i < spans.length; i += 1) {
        next.push(Math.max(LINE_HEIGHT, spans[i].getBoundingClientRect().height));
      }
      setLineHeights(next);
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(ta);
    return () => ro?.disconnect();
  }, [wrapLines, lines]);

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    setScrollTop(ta.scrollTop);
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
    if (backdropRef.current) backdropRef.current.scrollTop = ta.scrollTop;
  };

  // Scroll highlighted line into view when user clicks a finding or Output error line
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta || highlight.primary == null) return;
    let offsetTop = 0;
    if (wrapLines && lineHeights.length) {
      for (let i = 0; i < Math.min(highlight.primary - 1, lineHeights.length); i += 1) {
        offsetTop += lineHeights[i];
      }
    } else {
      offsetTop = (highlight.primary - 1) * LINE_HEIGHT;
    }
    const target = Math.max(0, offsetTop - ta.clientHeight / 3);
    const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ta.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
  }, [highlight.primary, highlight.jumpTick, wrapLines, lineHeights]);

  const handleKeyDown = (e) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const ta = e.currentTarget;
    const { selectionStart, selectionEnd } = ta;
    const next = `${value.slice(0, selectionStart)}    ${value.slice(selectionEnd)}`;
    onChange(next);
    requestAnimationFrame(() => {
      ta.selectionStart = ta.selectionEnd = selectionStart + 4;
    });
  };

  const isSoft = (n) => highlight.soft?.has?.(n);
  const isFixed = (n) => highlight.fixed?.has?.(n);
  const canRunPython = language === 'python';

  return (
    <>
      <div className="editor-header">
        <h3 className="editor-header__title">
          <label htmlFor={id}>{label}</label>
        </h3>
        <div className="editor-header__controls">
          {showLanguage && onLanguageChange && (
            <select
              aria-label="Programming language"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="lab-select"
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          )}
          {showHeaderActions && (
            <>
              <button
                type="button"
                onClick={onAnalyze}
                disabled={analyzing || tooLong || !value.trim()}
                className="lab-btn lab-btn--primary"
              >
                {analyzing ? 'Analyzing…' : 'Analyze'}
              </button>
              <button
                type="button"
                onClick={onRun}
                disabled={!canRunPython || running || !value.trim()}
                title={canRunPython ? 'Run Python in your browser' : 'Browser Run supports Python only'}
                className="lab-btn lab-btn--run"
              >
                {running ? 'Running…' : 'Run'}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="editor-subbar">
        <label className="wrap-toggle">
          <input
            type="checkbox"
            checked={wrapLines}
            onChange={(e) => setWrapLines(e.target.checked)}
          />
          <span>Wrap long lines</span>
        </label>
        {subbarExtra}
      </div>

      <div className="editor-body">
        <div ref={gutterRef} className="editor-gutter" aria-hidden="true">
          <div style={{ transform: `translateY(${-scrollTop}px)` }}>
            {lines.map((_, i) => {
              const lineNum = i + 1;
              const marker = lineMarkers.get(lineNum);
              const rowHeight = wrapLines && lineHeights[i] ? `${lineHeights[i]}px` : `${LINE_HEIGHT}px`;
              const cls =
                isFixed(lineNum)
                  ? 'editor-gutter__row editor-gutter__row--fixed'
                  : highlight.primary === lineNum
                    ? 'editor-gutter__row editor-gutter__row--primary'
                    : isSoft(lineNum)
                      ? 'editor-gutter__row editor-gutter__row--soft'
                      : 'editor-gutter__row';
              return (
                <div key={i} className={cls} style={{ height: rowHeight }}>
                  {marker && (
                    <span
                      className={`gutter-dot gutter-dot--${marker.severity}`}
                      title={marker.titles.join(' • ')}
                    />
                  )}
                  <span>{lineNum}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="editor-scroll-stage">
          <div ref={backdropRef} className="editor-backdrop" aria-hidden="true">
            <div style={{ transform: `translateY(${-scrollTop + PADDING_TOP}px)` }}>
              {lines.map((_, i) => {
                const lineNum = i + 1;
                const rowHeight = wrapLines && lineHeights[i] ? `${lineHeights[i]}px` : `${LINE_HEIGHT}px`;
                const cls =
                  isFixed(lineNum)
                    ? 'editor-backdrop__row--fixed'
                    : highlight.primary === lineNum
                      ? 'editor-backdrop__row--primary'
                      : isSoft(lineNum)
                        ? 'editor-backdrop__row--soft'
                        : '';
                return <div key={i} className={cls} style={{ height: rowHeight }} />;
              })}
            </div>
          </div>

          {wrapLines && (
            <div ref={mirrorRef} className="editor-mirror" aria-hidden="true">
              {lines.map((lineText, i) => (
                <div key={i}>{lineText || ' '}</div>
              ))}
            </div>
          )}

          <textarea
            ref={textareaRef}
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onScroll={syncScroll}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            spellCheck={false}
            wrap={wrapLines ? 'soft' : 'off'}
            placeholder="Paste your code here…"
            aria-label={label}
            className={`editor-textarea ${wrapLines ? 'editor-textarea--wrap' : 'editor-textarea--nowrap'}`}
          />
        </div>
      </div>

      <div className="editor-footer">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <span className={counterClass} role="status">
            {lineCount} / {limits.maxLines} lines
          </span>
          <span>{value.length.toLocaleString()} chars</span>
          {over && (
            <span className="editor-meta--over">
              Too long: keep under {limits.maxLines} lines.
            </span>
          )}
          {!over && pct >= 90 && (
            <span className="editor-meta--warn">Close to line limit</span>
          )}
        </div>
        {footerExtra}
      </div>
    </>
  );
}
