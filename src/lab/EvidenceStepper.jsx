import React, { useEffect, useRef, useState } from 'react';

/** Ordered evidence steps; hover/focus/click highlights the line, Play steps through. */
export default function EvidenceStepper({ evidence = [], onHighlightLine }) {
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const timer = useRef(null);

  useEffect(() => () => clearInterval(timer.current), []);

  const stop = () => {
    clearInterval(timer.current);
    setPlaying(false);
    setStep(-1);
  };

  const play = () => {
    if (playing) {
      stop();
      return;
    }
    if (!evidence.length) return;
    setPlaying(true);
    let i = 0;
    setStep(0);
    onHighlightLine?.(evidence[0].line);
    timer.current = setInterval(() => {
      i += 1;
      if (i >= evidence.length) {
        stop();
        return;
      }
      setStep(i);
      onHighlightLine?.(evidence[i].line);
    }, 1100);
  };

  if (!evidence.length) return null;

  return (
    <div>
      <ol className="evidence-list">
        {evidence.map((s, i) => (
          <li key={`${s.line}-${i}`}>
            <button
              type="button"
              onMouseEnter={() => onHighlightLine?.(s.line)}
              onFocus={() => onHighlightLine?.(s.line)}
              onClick={() => onHighlightLine?.(s.line)}
              className={`evidence-step ${step === i ? 'evidence-step--active' : ''}`}
            >
              <span className="line-tag">Line {s.line}</span>
              <span>{s.note}</span>
            </button>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={play}
        className="btn btn-secondary btn-sm"
        style={{ marginTop: '0.6rem' }}
      >
        {playing ? 'Pause trail' : 'Play evidence trail'}
      </button>
    </div>
  );
}
