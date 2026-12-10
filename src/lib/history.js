/** localStorage helpers for review history (latest 20, statuses included). */
import { MAX_HISTORY, STORAGE_KEYS } from '../config.js';
import { normalizeFindings } from './finding.js';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full/unavailable — history is a convenience, never crash */
  }
}

export function loadHistory() {
  const items = read(STORAGE_KEYS.history, []);
  if (!Array.isArray(items)) return [];
  // Old stored reviews may lack fixedCode/fixVerified/patch/fixNote/source:
  // normalize so they load without errors, keeping every field they do have.
  return items.map((entry) => ({
    ...entry,
    findings: normalizeFindings(entry?.findings),
  }));
}

export function saveHistory(items) {
  write(STORAGE_KEYS.history, items.slice(0, MAX_HISTORY));
}

/** Add a review to the front of history; returns the updated list. */
export function addToHistory(items, review) {
  const entry = {
    id: review.id,
    language: review.language,
    sourceCode: review.sourceCode,
    createdAt: review.createdAt || new Date().toISOString(),
    findings: normalizeFindings(review.findings),
    score: review.score ?? 100,
  };
  return [entry, ...items.filter((h) => h.id !== entry.id)].slice(0, MAX_HISTORY);
}

/** Persist finding status changes (or any patch) into one stored review. */
export function updateHistoryEntry(items, id, patch) {
  return items.map((h) => (h.id === id ? { ...h, ...patch } : h));
}

export function deleteHistoryEntry(items, id) {
  return items.filter((h) => h.id !== id);
}

export function loadRuleToggles() {
  const v = read(STORAGE_KEYS.ruleToggles, null);
  return v && typeof v === 'object' ? v : null;
}

export function saveRuleToggles(toggles) {
  write(STORAGE_KEYS.ruleToggles, toggles);
}

export function loadPref(key, fallback) {
  const v = read(key, fallback);
  return v === null || v === undefined ? fallback : v;
}

export function savePref(key, value) {
  write(key, value);
}
