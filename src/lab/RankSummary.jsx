import React, { useMemo } from 'react';
import { summarize } from '../lib/score.js';

const CATEGORY_HINTS = [
  [/none/i, 'possible None access'],
  [/unused/i, 'unused variables'],
  [/except/i, 'hidden errors in except blocks'],
  [/eval|exec/i, 'eval/exec usage'],
  [/mutable|default argument/i, 'mutable default arguments'],
  [/secret|password/i, 'hardcoded secrets'],
  [/unreachable/i, 'unreachable code'],
  [/gets|malloc|free|scanf|strcpy|sprintf|buffer|memory/i, 'C memory safety'],
  [/syntax/i, 'syntax errors'],
];

export function rankFor(resolved) {
  if (resolved >= 20) return { name: 'Chief Inspector', next: null };
  if (resolved >= 5) return { name: 'Detective', next: 20 - resolved };
  return { name: 'Rookie', next: 5 - resolved };
}

/** Local progress summary computed from saved localStorage review history. */
export default function RankSummary({ history }) {
  const stats = useMemo(() => {
    let resolved = 0;
    const counts = new Map();
    for (const entry of history || []) {
      resolved += summarize(entry.findings || []).resolved;
      for (const f of entry.findings || []) {
        counts.set(f.ruleId, (counts.get(f.ruleId) || 0) + 1);
      }
    }
    let topRule = null;
    for (const [ruleId, n] of counts.entries()) {
      if (!topRule || n > topRule.n) topRule = { ruleId, n };
    }
    let habit = null;
    if (topRule) {
      const sample = (history || []).flatMap((h) => h.findings || []).find((f) => f.ruleId === topRule.ruleId);
      const text = `${sample?.title || ''} ${topRule.ruleId}`;
      const hint = CATEGORY_HINTS.find(([re]) => re.test(text));
      habit = hint ? hint[1] : (sample?.title || topRule.ruleId).toLowerCase();
    }
    return { resolved, habit };
  }, [history]);

  const rank = rankFor(stats.resolved);

  return (
    <div
      style={{
        padding: '0.9rem',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--sage-border)',
        background: 'var(--sage-soft)',
      }}
      aria-label="Your local hunter rank"
    >
      <p style={{ margin: 0, fontSize: '0.92rem', fontWeight: 700, color: 'var(--ink)' }}>
        Hunter Rank: {rank.name}
      </p>
      <p style={{ margin: '0.3rem 0 0', fontSize: '0.8rem', color: 'var(--graphite)' }}>
        {stats.resolved} finding{stats.resolved === 1 ? '' : 's'} resolved locally.
        {rank.next != null ? ` Resolve ${rank.next} more to rank up.` : ' Top local rank reached.'}
      </p>
      {stats.habit && (
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.78rem', color: 'var(--sage)', fontWeight: 600 }}>
          Frequent pattern: {stats.habit}.
        </p>
      )}
    </div>
  );
}
