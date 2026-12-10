/** Central configuration: API base, languages, limits, storage keys. */

export const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');

/** The single place to change the supported language list. */
export const LANGUAGES = [
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' },
  { value: 'go', label: 'Go' },
  { value: 'c', label: 'C' },
  { value: 'cpp', label: 'C++' },
];

/** Used if GET /limits is unavailable on the server. */
export const DEFAULT_LIMITS = { maxLines: 500, maxChars: 100000 };

export const STORAGE_KEYS = {
  history: 'bugbounty.history.v1',
  ruleToggles: 'bugbounty.ruleToggles.v1',
  bangla: 'bugbounty.bangla.v1',
  dark: 'bugbounty.dark.v1',
  language: 'bugbounty.language.v1',
};

export const MAX_HISTORY = 20;

export const SEVERITY_ORDER = { error: 0, warning: 1, info: 2 };

export const SEVERITY_META = {
  error: { label: 'Error', icon: '⛔', text: 'Something that will very likely break.' },
  warning: { label: 'Warning', icon: '⚠️', text: 'Something that may cause trouble.' },
  info: { label: 'Info', icon: 'ℹ️', text: 'A small tip to make code clearer.' },
};
