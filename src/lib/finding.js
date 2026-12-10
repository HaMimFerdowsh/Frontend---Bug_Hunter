/**
 * Defensive normalization for findings from any backend version.
 * Missing new-contract fields become null/false; a legacy source:"rule"
 * on a parser error is treated as "parser". Never throws.
 */
const SOURCES = new Set(['parser', 'rule', 'ai']);

export function normalizeSource(finding) {
  const src = finding?.source;
  if (SOURCES.has(src)) return src;
  // Legacy backends may omit source entirely.
  if (finding?.ruleId === 'PY007' || finding?.ruleId === 'PARSE-GENERIC' || finding?.category === 'syntax') {
    return 'parser';
  }
  return 'rule';
}

export function normalizeFinding(finding) {
  if (!finding || typeof finding !== 'object') return finding;
  let source = normalizeSource(finding);
  // Older backends sent source:"rule" even for parser errors.
  if (
    source === 'rule' &&
    (finding.ruleId === 'PY007' || finding.ruleId === 'PARSE-GENERIC' || finding.category === 'syntax')
  ) {
    source = 'parser';
  }
  return {
    ...finding,
    fixedCode: finding.fixedCode ?? null,
    fixVerified: Boolean(finding.fixVerified),
    patch: finding.patch ?? null,
    fixNote: finding.fixNote ?? null,
    source,
    status: finding.status || 'open',
    evidence: Array.isArray(finding.evidence) ? finding.evidence : [],
    confidence: typeof finding.confidence === 'number' ? finding.confidence : 0,
  };
}

export function normalizeFindings(findings) {
  return (Array.isArray(findings) ? findings : []).map(normalizeFinding);
}
