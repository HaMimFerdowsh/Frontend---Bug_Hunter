import React, { useEffect, useState } from 'react';
import { api, friendlyError } from '../api.js';

/**
 * Privacy-first AI consent modal: shows backend LLM connection status,
 * fetches /redact/preview first, and requires explicit opt-in before /review/ai.
 */
export default function AiConsentDialog({
  open,
  onClose,
  language,
  sourceCode,
  aiConfigured = null,
  onSend,
}) {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [view, setView] = useState('side');

  useEffect(() => {
    if (!open) return undefined;
    setAgreed(false);
    setError('');
    setPreview(null);
    setLoading(true);
    api
      .redactPreview({ language, sourceCode })
      .then(setPreview)
      .catch((err) => setError(friendlyError(err)))
      .finally(() => setLoading(false));

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, language, sourceCode, onClose]);

  if (!open) return null;

  const send = async () => {
    setSending(true);
    setError('');
    try {
      await onSend();
      onClose();
    } catch (err) {
      setError(friendlyError(err, 'ai'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="overlay-root overlay-root--center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-consent-title"
      data-lenis-prevent
    >
      <button type="button" aria-label="Close AI consent dialog" onClick={onClose} className="overlay-backdrop" />
      <div className="modal-panel">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <h2 id="ai-consent-title" style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.85rem', fontWeight: 400 }}>
            Optional AI Review (Redacted Preview)
          </h2>
          {aiConfigured === true && <span className="chip chip--mint">LLM Connected</span>}
          {aiConfigured === false && <span className="chip chip--warning">LLM Key Not Set</span>}
        </div>

        <p style={{ margin: '6px 0 0', fontSize: '0.9rem', color: 'var(--graphite)' }}>
          Detected secrets are masked first. Review the exact text below—nothing is sent until you agree and press Send.
        </p>

        {aiConfigured === false && (
          <div className="skipped-note" role="note" style={{ marginTop: '12px' }}>
            <strong>LLM is not connected yet.</strong> Add <code className="inline-code">AI_API_KEY=...</code> in{' '}
            <code className="inline-code">backend/.env</code> and restart <code className="inline-code">uvicorn main:app --reload</code>.
          </div>
        )}

        {loading && (
          <p className="banner banner--notice" role="status" style={{ marginTop: '12px' }}>
            Masking potential secrets and preparing preview…
          </p>
        )}

        {preview && (
          <>
            <p className="banner banner--success" role="status" style={{ marginTop: '12px' }}>
              {preview.redactionCount} secret{preview.redactionCount === 1 ? ' was' : 's were'} masked before sending.
            </p>

            <div className="filter-pills" role="group" aria-label="Choose preview view" style={{ marginTop: '12px' }}>
              {[
                ['side', 'Side by side'],
                ['original', 'Original'],
                ['redacted', 'Payload to send'],
              ].map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  aria-pressed={view === v}
                  className="filter-pill"
                >
                  {label}
                </button>
              ))}
            </div>

            <div className={`consent-boxes ${view === 'side' ? 'consent-boxes--split' : ''}`}>
              {view !== 'redacted' && (
                <div>
                  <h3 style={{ margin: 0, fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--graphite)' }}>
                    Original code (stays local)
                  </h3>
                  <pre className="consent-pre">{sourceCode}</pre>
                </div>
              )}
              {view !== 'original' && (
                <div>
                  <h3 style={{ margin: 0, fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--sage)' }}>
                    Redacted payload
                  </h3>
                  <pre className="consent-pre">{preview.redactedCode}</pre>
                </div>
              )}
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                marginTop: '16px',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid var(--sage-border)',
                background: 'var(--sage-soft)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                style={{ marginTop: '3px' }}
              />
              <span style={{ fontSize: '0.88rem', color: 'var(--ink)' }}>
                I agree to send the redacted code above to the configured external AI service.
              </span>
            </label>
          </>
        )}

        {error && (
          <p role="alert" className="banner banner--error" style={{ marginTop: '12px' }}>
            {error}
          </p>
        )}

        <div className="lab-actions" style={{ justifyContent: 'flex-end', marginTop: '16px' }}>
          <button type="button" onClick={onClose} className="lab-btn">
            Cancel — send nothing
          </button>
          <button
            type="button"
            onClick={send}
            disabled={!agreed || !preview || sending || aiConfigured === false}
            className="lab-btn lab-btn--primary"
          >
            {sending ? 'Sending…' : 'Send for AI review'}
          </button>
        </div>
      </div>
    </div>
  );
}
