import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { DEFAULT_LIMITS } from '../config.js';

/** Fetch /limits once; silently fall back to defaults if unavailable. */
export function useLimits() {
  const [limits, setLimits] = useState(DEFAULT_LIMITS);
  useEffect(() => {
    let alive = true;
    api
      .getLimits()
      .then((data) => {
        if (alive && data && Number.isFinite(data.maxLines)) {
          setLimits({
            maxLines: data.maxLines,
            maxChars: Number.isFinite(data.maxChars) ? data.maxChars : DEFAULT_LIMITS.maxChars,
          });
        }
      })
      .catch(() => {
        /* keep defaults — the backend may not expose /limits */
      });
    return () => {
      alive = false;
    };
  }, []);
  return limits;
}

export function countLines(code) {
  return code === '' ? 0 : code.split('\n').length;
}

export function overLineLimit(code, limits) {
  return countLines(code) > limits.maxLines || code.length > limits.maxChars;
}
