/** All backend calls live here. Code is only ever sent to API_BASE. */
import { API_BASE } from './config.js';

/**
 * Single error path: every failure becomes { detail, status }.
 * status 0 means the backend could not be reached at all.
 */
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
  } catch {
    throw { status: 0, detail: 'Backend is not reachable. Start it with: uvicorn main:app --reload' };
  }
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok) {
    throw { status: response.status, detail: (data && data.detail) || `Request failed (${response.status}).` };
  }
  return data;
}

const post = (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) });

export const api = {
  getHealth: () => request('/health'),
  getLimits: () => request('/limits'),
  getRules: () => request('/rules'),
  review: ({ language, sourceCode, enabledRules }) =>
    post('/review', enabledRules ? { language, sourceCode, enabledRules } : { language, sourceCode }),
  reviewDiff: ({ language, oldCode, newCode }) => post('/review/diff', { language, oldCode, newCode }),
  redactPreview: ({ language, sourceCode }) => post('/redact/preview', { language, sourceCode }),
  reviewAi: ({ language, sourceCode, consent }) => post('/review/ai', { language, sourceCode, consent }),
};

/** Turn any thrown {detail,status} (or unexpected error) into friendly banner text. */
export function friendlyError(err, context = '') {
  if (err && err.status === 0) {
    return 'Backend is not reachable. Start it with: uvicorn main:app --reload';
  }
  if (err && err.status === 503 && context === 'ai') {
    return 'AI review is not configured on this server. Rule-based review still works.';
  }
  if (err && err.status === 413) {
    return `That code is too long. ${(err && err.detail) || 'Please shorten it and try again.'}`;
  }
  if (err && typeof err.detail === 'string' && err.detail) return err.detail;
  return 'Something went wrong. Please try again.';
}
