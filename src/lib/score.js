/** Live score: only "open" findings count. score = max(0, 100 -15e -5w -1i). */
import { SEVERITY_ORDER } from '../config.js';

export function summarize(findings = []) {
  const s = { errors: 0, warnings: 0, info: 0, resolved: 0, dismissed: 0, open: 0 };
  for (const f of findings) {
    if (f.status === 'resolved') s.resolved += 1;
    else if (f.status === 'dismissed') s.dismissed += 1;
    else {
      s.open += 1;
      if (f.severity === 'error') s.errors += 1;
      else if (f.severity === 'warning') s.warnings += 1;
      else s.info += 1;
    }
  }
  return s;
}

export function computeScore(findings = []) {
  const s = summarize(findings);
  return Math.max(0, 100 - 15 * s.errors - 5 * s.warnings - 1 * s.info);
}

export function scoreColor(score) {
  if (score >= 80) return 'green';
  if (score >= 50) return 'amber';
  return 'red';
}

const SOURCE_ORDER = { parser: 0, rule: 1, ai: 2 };

/** Sort by severity (error first), parser before rule/AI within a severity, then line. */
export function sortFindings(findings = []) {
  return [...findings].sort((a, b) => {
    const bySeverity = (SEVERITY_ORDER[a.severity] ?? 3) - (SEVERITY_ORDER[b.severity] ?? 3);
    if (bySeverity !== 0) return bySeverity;
    const bySource = (SOURCE_ORDER[a.source] ?? 1) - (SOURCE_ORDER[b.source] ?? 1);
    if (bySource !== 0) return bySource;
    return (a.line ?? Number.MAX_SAFE_INTEGER) - (b.line ?? Number.MAX_SAFE_INTEGER);
  });
}
