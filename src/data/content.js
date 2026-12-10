/**
 * Centralized editorial copy, swap-ready placeholder text, and interactive spotlight data.
 */

export const NAV_ITEMS = [
  { href: '#learn', label: 'Learn' },
  { href: '#spotlight', label: 'Bug Studio' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#lab', label: 'Live Lab' },
  { href: '#faq', label: 'FAQ' },
];

export const STRIP_ITEMS = [
  'Python',
  'JavaScript',
  'TypeScript',
  'Java',
  'C#',
  'Go',
  'C',
  'C++',
  'Parser Diagnostics',
  'Evidence Trails',
  'Diff Comparison',
  'Redacted AI Review',
];

export const SPOTLIGHT_STEPS = [
  {
    id: 'locate',
    label: '1. Spot the missing guard on line 3',
    highlightLine: 3,
    mode: 'bug',
    severity: 'Warning · PY-NONE-01',
    confidence: 88,
    title: 'Possible None access before .upper()',
    explanation:
      'dict.get(user_id) returns None when the key is missing, so calling user.name on line 4 raises AttributeError.',
    falseAlarmIf: 'Every user_id is guaranteed to exist in users before this helper runs.',
    triggerInput: 'users = {}, user_id = "student_42"',
  },
  {
    id: 'trace',
    label: '2. Trace the evidence to line 4',
    highlightLine: 4,
    mode: 'bug',
    severity: 'Evidence Trail · 2 steps',
    confidence: 92,
    title: 'Unchecked value flows into attribute chain',
    explanation:
      'Line 3 introduces an optional value, and line 4 dereferences .name and .upper() without an early return.',
    falseAlarmIf: 'users is a defaultdict returning a non-None User object.',
    triggerInput: 'get_user_name({"1": None}, "1")',
  },
  {
    id: 'patch',
    label: '3. Preview the verified guard patch',
    highlightLine: 4,
    mode: 'fixed',
    severity: 'Verified · Valid syntax',
    confidence: 100,
    title: 'Guard added with safe fallback',
    explanation:
      'Checking if user is None before accessing .name stops the crash cleanly while keeping the return type predictable.',
    falseAlarmIf: 'Your caller intentionally expects an exception when a user is missing.',
    triggerInput: 'Returns "" cleanly when user_id is absent',
  },
];

export const SPOTLIGHT_CODE_BUG = [
  'def get_user_name(users, user_id):',
  '    count = 0',
  '    user = users.get(user_id)',
  '    return user.name.upper()',
];

export const SPOTLIGHT_CODE_FIXED = [
  'def get_user_name(users, user_id):',
  '    user = users.get(user_id)',
  '    if user is None:',
  '        return ""',
  '    return user.name.upper()',
];

export const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Paste or load a snippet',
    copy: 'Choose any of the 8 supported languages or load a starter sample. Your code is read as text and never executed.',
  },
  {
    num: '02',
    title: 'Follow the evidence trail',
    copy: 'Step through parser findings, rule checks, confidence meters, and false-alarm guardrails line by line.',
  },
  {
    num: '03',
    title: 'Apply fixes & compare diffs',
    copy: 'Apply verified patches with one-level undo or compare old and new versions side by side.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Does Bug Hunter run or execute my code?',
    a: 'No. Your code is analyzed statically by the parser and deterministic rule engine. Nothing is compiled or executed in the browser or on the server.',
  },
  {
    q: 'Are findings guaranteed proof of a bug?',
    a: 'No. Findings are structured suggestions with confidence levels and "false alarm if…" notes to help you build your own engineering judgment.',
  },
  {
    q: 'How does optional AI review protect sensitive keys?',
    a: 'Clicking "AI review (optional)" first fetches a redacted preview where spotted secrets are masked. Nothing leaves unless you inspect the masked payload and explicitly opt in.',
  },
  {
    q: 'Which languages are supported in the Live Lab?',
    a: 'Python, JavaScript, TypeScript, Java, C#, Go, C, and C++, with starter samples ready to load in one click.',
  },
  {
    q: 'How can a student club or class join?',
    a: 'Start using the Live Lab immediately above, or write to [Your contact email here] for [Your cohort schedule here].',
  },
];
