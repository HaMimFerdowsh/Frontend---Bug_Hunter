/**
 * Backend API Configuration
 * -------------------------
 * Matches the FastAPI backend in /backend/main.py.
 * Keep all API details in this single file.
 * Never place secret API keys in frontend code.
 */

const BACKEND_URL = (
  import.meta.env.VITE_API_URL || 'https://bughunter-chi.vercel.app'
).replace(/\/+$/, '');

// Route browser requests through same-origin /api proxy (Vite in dev, api/[...path].js on Vercel)
// to prevent CORS preflight blocks from the backend's origin allowlist.
const BASE_URL = '/api';

export const API_CONFIG = {
  BACKEND_URL,
  BASE_URL,

  // Primary rule/parser bug-hunting endpoint (POST /review)
  ENDPOINT_URL: `${BASE_URL}/review`,

  // Optional consent-gated AI review endpoint (POST /review/ai)
  AI_ENDPOINT_URL: `${BASE_URL}/review/ai`,

  // Liveness and supported languages endpoint (GET /health)
  HEALTH_ENDPOINT_URL: `${BASE_URL}/health`,

  // HTTP method expected by /review
  HTTP_METHOD: 'POST',

  // Backend returns a single JSON Review object (non-streaming)
  STREAMING: false,

  // Request timeout in milliseconds (handles slow responses)
  TIMEOUT_MS: 25000,

  // Matches MAX_CODE_LENGTH = 20_000 in backend/main.py
  MAX_INPUT_CHARS: 20000,

  /**
   * Formats the request body expected by ReviewRequest in backend/models.py:
   * { language: string, sourceCode: string }
   */
  buildRequestBody(sourceCode, language) {
    return {
      language,
      sourceCode,
    };
  },

  /**
   * Normalizes the Review JSON response from POST /review.
   * Shape: { id, language, sourceCode, createdAt, findings[], score, summary, warnings }
   */
  parseResponse(data) {
    const findings = Array.isArray(data?.findings) ? data.findings : [];
    const primaryFinding =
      findings.find((f) => f.severity === 'error') || findings[0] || null;

    const findingWithFix =
      findings.find((f) => typeof f.fixedCode === 'string' && f.fixedCode.trim().length > 0) ||
      null;

    return {
      id: data?.id || null,
      language: data?.language || '',
      score: typeof data?.score === 'number' ? data.score : 100,
      summary: data?.summary || { errors: 0, warnings: 0, info: 0 },
      warnings: Array.isArray(data?.warnings) ? data.warnings : [],
      findings,
      primaryFinding,
      explanation: primaryFinding
        ? primaryFinding.explanation
        : 'No bugs or syntax issues were detected in this snippet!',
      suggestion: primaryFinding?.suggestion || '',
      debugQuestion: primaryFinding?.debugQuestion || '',
      fixedCode: findingWithFix?.fixedCode || '',
      fixVerified: Boolean(findingWithFix?.fixVerified),
      fixNote: findingWithFix?.fixNote || primaryFinding?.fixNote || '',
    };
  },
};
