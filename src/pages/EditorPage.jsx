import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Bug,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  Sparkles,
  Trash2,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { API_CONFIG } from '../config/api';
import { LANGUAGES, QUICK_EXAMPLES } from '../data/examples';
import Mascot from '../components/Mascot';

function computeLineDiff(beforeText, afterText) {
  const beforeLines = (beforeText || '').split('\n');
  const afterLines = (afterText || '').split('\n');
  const maxLen = Math.max(beforeLines.length, afterLines.length);
  const rows = [];

  for (let i = 0; i < maxLen; i++) {
    const b = beforeLines[i];
    const a = afterLines[i];
    if (b === a) {
      rows.push({ line: i + 1, type: 'same', text: a ?? '' });
    } else {
      if (b !== undefined) {
        rows.push({ line: i + 1, type: 'removed', text: b });
      }
      if (a !== undefined) {
        rows.push({ line: i + 1, type: 'added', text: a });
      }
    }
  }
  return rows;
}

export default function EditorPage() {
  const location = useLocation();
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(QUICK_EXAMPLES[0].code);
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error' | 'timeout' | 'rate_limit'
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const abortRef = useRef(null);
  const copyTimerRef = useRef(null);

  // Abort any in-flight scan or copy timer on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort('unmount');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Load snippet if navigated from Common Bugs page
  useEffect(() => {
    if (location.state?.code) {
      abortRef.current?.abort('cancelled');
      setCode(location.state.code);
      if (location.state.language) {
        setLanguage(location.state.language);
      }
      setStatus('idle');
      setResult(null);
      setErrorMessage('');
    }
  }, [location.state]);

  const monacoLanguage = useMemo(() => {
    return LANGUAGES.find((l) => l.id === language)?.monaco || 'python';
  }, [language]);

  const mascotState = useMemo(() => {
    if (status === 'loading') return 'thinking';
    if (status === 'success') return 'caught';
    if (status === 'error' || status === 'timeout' || status === 'rate_limit') return 'error';
    return 'idle';
  }, [status]);

  const diffRows = useMemo(() => {
    if (!result?.fixedCode) return [];
    return computeLineDiff(code, result.fixedCode);
  }, [code, result]);

  async function handleFindBug() {
    const trimmed = code.trim();
    if (!trimmed) {
      setStatus('error');
      setErrorMessage('Your editor is empty! Paste some code or click "Try an example" first.');
      return;
    }

    if (code.length > API_CONFIG.MAX_INPUT_CHARS) {
      setStatus('error');
      setErrorMessage(
        `Your code is a bit too long (${code.length.toLocaleString()} characters). Please keep it under ${API_CONFIG.MAX_INPUT_CHARS.toLocaleString()} characters.`
      );
      return;
    }

    abortRef.current?.abort('cancelled');

    setStatus('loading');
    setErrorMessage('');
    setResult(null);

    const controller = new AbortController();
    abortRef.current = controller;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort('timeout');
    }, API_CONFIG.TIMEOUT_MS);

    try {
      const response = await fetch(API_CONFIG.ENDPOINT_URL, {
        method: API_CONFIG.HTTP_METHOD,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(API_CONFIG.buildRequestBody(code, language)),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (response.status === 429) {
        setStatus('rate_limit');
        setErrorMessage('Too many requests right now. Wait a few seconds and try again.');
        return;
      }

      if (!response.ok) {
        let serverDetail = `Server responded with status ${response.status}`;
        try {
          const errJson = await response.json();
          if (errJson?.detail) {
            serverDetail =
              typeof errJson.detail === 'string'
                ? errJson.detail
                : JSON.stringify(errJson.detail);
          }
        } catch {
          // Ignore non-JSON error body
        }
        throw new Error(serverDetail);
      }

      const data = await response.json();
      const parsed = API_CONFIG.parseResponse(data);
      setResult(parsed);
      setStatus('success');
    } catch (err) {
      clearTimeout(timer);
      if (controller.signal.aborted && !timedOut) {
        return;
      }
      if (timedOut || err?.name === 'AbortError') {
        setStatus('timeout');
        setErrorMessage('The request took too long. Your backend might be waking up—please retry.');
      } else {
        setStatus('error');
        setErrorMessage(
          err.message && !err.message.includes('Failed to fetch')
            ? err.message
            : 'Could not reach the backend at ' +
                API_CONFIG.ENDPOINT_URL +
                '. Check your connection or verify VITE_API_URL in src/config/api.js.'
        );
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }

  function handleClear() {
    abortRef.current?.abort('cancelled');
    setCode('');
    setStatus('idle');
    setResult(null);
    setErrorMessage('');
  }

  function handleExample(example) {
    abortRef.current?.abort('cancelled');
    setLanguage(example.language);
    setCode(example.code);
    setStatus('idle');
    setResult(null);
    setErrorMessage('');
  }

  async function handleCopy() {
    if (!result?.fixedCode) return;
    try {
      await navigator.clipboard.writeText(result.fixedCode);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  }

  const fileExt =
    language === 'python'
      ? 'py'
      : language === 'javascript'
      ? 'js'
      : language === 'typescript'
      ? 'ts'
      : language === 'csharp'
      ? 'cs'
      : language;

  return (
    <div className="space-y-6">
      {/* Compact Hero Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-[#4ADE80] mb-1">
            Mission Control // Code Scanner
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F1F5F9]">
            Paste your code. Catch the bug.
          </h1>
        </div>

        {/* Mascot in corner */}
        <div className="bg-[#131722] border border-white/10 rounded-xl px-4 py-2.5 self-start md:self-auto">
          <Mascot state={mascotState} />
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#131722] border border-white/10 rounded-xl p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="language-select" className="sr-only">
            Programming Language
          </label>
          <select
            id="language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-[#0B0D12] border border-white/15 rounded-lg px-3 py-2 text-sm text-[#F1F5F9] font-medium focus:border-[#4ADE80]"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[#94A3B8] hidden sm:inline mr-1">Try an example:</span>
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => handleExample(ex)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#0B0D12] border border-white/10 text-[#94A3B8] hover:text-[#F1F5F9] hover:border-white/25 transition-colors"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-white/10 text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-white/5 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>

          <button
            type="button"
            onClick={handleFindBug}
            disabled={status === 'loading'}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-display font-semibold bg-[#4ADE80] text-[#0B0D12] hover:bg-[#34D399] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Bug className="w-4 h-4" />
            {status === 'loading' ? 'Scanning...' : 'Find the bug'}
          </button>
        </div>
      </div>

      {/* Main Split Workspace: Editor + Result Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Monaco Editor */}
        <section
          aria-label="Code Editor"
          className="lg:col-span-7 bg-[#131722] border border-white/10 rounded-xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-[#0B0D12]/60">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F87171]/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80]/80" />
              <span className="ml-2 text-xs font-mono text-[#94A3B8]">snippet.{fileExt}</span>
            </div>
            <span className="text-xs font-mono text-[#94A3B8]">
              {code.length.toLocaleString()} / {API_CONFIG.MAX_INPUT_CHARS.toLocaleString()} chars
            </span>
          </div>

          <div className="h-[340px] sm:h-[440px]">
            <Editor
              height="100%"
              language={monacoLanguage}
              value={code}
              onChange={(val) => setCode(val ?? '')}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "'JetBrains Mono', monospace",
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                padding: { top: 14, bottom: 14 },
                automaticLayout: true,
              }}
            />
          </div>
        </section>

        {/* Right: Result Panel */}
        <section
          aria-label="Bug Analysis Result"
          className="lg:col-span-5 bg-[#131722] border border-white/10 rounded-xl p-5 min-h-[340px] sm:min-h-[482px] flex flex-col"
        >
          {status === 'idle' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4">
              <div className="w-12 h-12 rounded-xl bg-[#0B0D12] border border-white/10 flex items-center justify-center text-[#4ADE80] mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#F1F5F9] mb-2">
                Ready for launch
              </h2>
              <p className="text-sm text-[#94A3B8] max-w-xs">
                Paste your code on the left and click{' '}
                <strong className="text-[#F1F5F9]">Find the bug</strong>. We&apos;ll explain what
                went wrong in plain English and show you the fix.
              </p>
            </div>
          )}

          {status === 'loading' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4">
              <div className="w-12 h-12 rounded-full border-2 border-[#4ADE80]/30 border-t-[#4ADE80] animate-spin mb-4" />
              <h2 className="font-display text-lg font-semibold text-[#F1F5F9] mb-1">
                Scanning for glitch bugs...
              </h2>
              <p className="text-sm text-[#94A3B8]">
                Byte-01 is inspecting your code line by line.
              </p>
            </div>
          )}

          {(status === 'error' || status === 'timeout' || status === 'rate_limit') && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4">
              <div className="w-12 h-12 rounded-xl bg-[#F87171]/10 border border-[#F87171]/30 flex items-center justify-center text-[#F87171] mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#F1F5F9] mb-2">
                {status === 'timeout'
                  ? 'Request timed out'
                  : status === 'rate_limit'
                  ? 'Slow down a moment'
                  : 'Something went wrong'}
              </h2>
              <p className="text-sm text-[#94A3B8] max-w-sm mb-5">{errorMessage}</p>
              <button
                type="button"
                onClick={handleFindBug}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white/10 hover:bg-white/15 text-[#F1F5F9] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Try again
              </button>
            </div>
          )}

          {status === 'success' && result && result.findings.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4">
              <div className="w-12 h-12 rounded-xl bg-[#4ADE80]/15 border border-[#4ADE80]/40 flex items-center justify-center text-[#4ADE80] mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#F1F5F9] mb-2">
                All clear! No bugs spotted
              </h2>
              <p className="text-sm text-[#94A3B8] max-w-xs">
                Byte-01 scanned your code and found zero syntax or rule issues (Score:{' '}
                <strong className="text-[#4ADE80]">{result.score}/100</strong>).
              </p>
            </div>
          )}

          {status === 'success' && result && result.findings.length > 0 && (
            <div className="space-y-4">
              {/* Header badge with finding count + line */}
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                <span className="text-xs font-mono uppercase tracking-wider text-[#4ADE80]">
                  {result.findings.length === 1
                    ? '1 Bug Caught'
                    : `${result.findings.length} Issues Caught`}
                </span>
                {result.primaryFinding?.line && (
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#0B0D12] border border-white/10 text-[#94A3B8]">
                    Line {result.primaryFinding.line} • {result.primaryFinding.ruleId}
                  </span>
                )}
              </div>

              {/* a) What went wrong */}
              <div>
                <span className="inline-block text-xs font-mono uppercase tracking-wider text-[#4ADE80] mb-1.5">
                  What went wrong
                </span>
                <div className="bg-[#0B0D12] border border-white/10 rounded-lg p-3.5 space-y-2">
                  {result.primaryFinding?.title && (
                    <p className="text-sm font-display font-semibold text-[#F1F5F9]">
                      {result.primaryFinding.title}
                    </p>
                  )}
                  <p className="text-sm text-[#94A3B8] leading-relaxed">{result.explanation}</p>
                  {result.suggestion && (
                    <p className="text-xs text-[#4ADE80]/90 pt-1 border-t border-white/5">
                      <strong className="text-[#4ADE80]">How to fix it:</strong> {result.suggestion}
                    </p>
                  )}
                </div>
              </div>

              {/* Optional debugging question */}
              {result.debugQuestion && (
                <div className="flex items-start gap-2.5 bg-[#0B0D12] border border-white/10 rounded-lg p-3 text-xs text-[#94A3B8]">
                  <HelpCircle className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
                  <span>{result.debugQuestion}</span>
                </div>
              )}

              {/* b) Fixed code with Copy button */}
              {result.fixedCode ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono uppercase tracking-wider text-[#4ADE80]">
                      Fixed code {result.fixVerified ? '• Verified' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#0B0D12] border border-white/15 text-[#F1F5F9] hover:border-[#4ADE80]/50 transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#4ADE80]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="text-xs font-mono bg-[#0B0D12] border border-white/10 rounded-lg p-3.5 overflow-x-auto text-[#F1F5F9] leading-relaxed max-h-48">
                    <code>{result.fixedCode}</code>
                  </pre>
                </div>
              ) : (
                result.fixNote && (
                  <p className="text-xs text-[#94A3B8] italic">{result.fixNote}</p>
                )
              )}

              {/* c) Before / After diff */}
              {diffRows.length > 0 && (
                <div>
                  <span className="inline-block text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    Changed lines
                  </span>
                  <div className="bg-[#0B0D12] border border-white/10 rounded-lg overflow-hidden text-xs font-mono max-h-40 overflow-y-auto">
                    {diffRows.map((row, idx) => (
                      <div
                        key={idx}
                        className={`px-3 py-1 flex gap-3 ${
                          row.type === 'removed'
                            ? 'bg-[#F87171]/15 text-[#F87171]'
                            : row.type === 'added'
                            ? 'bg-[#4ADE80]/15 text-[#4ADE80]'
                            : 'text-[#94A3B8]'
                        }`}
                      >
                        <span className="w-5 shrink-0 select-none opacity-60">
                          {row.type === 'removed' ? '-' : row.type === 'added' ? '+' : ' '}
                        </span>
                        <span className="whitespace-pre-wrap break-all">{row.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Additional findings list if more than 1 */}
              {result.findings.length > 1 && (
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#94A3B8]">
                    Other findings ({result.findings.length - 1})
                  </span>
                  <ul className="space-y-1.5 max-h-32 overflow-y-auto">
                    {result.findings
                      .filter((f) => f !== result.primaryFinding)
                      .map((f) => (
                        <li
                          key={f.id}
                          className="text-xs bg-[#0B0D12] border border-white/10 rounded-lg px-3 py-2 text-[#94A3B8]"
                        >
                          <span className="text-[#F1F5F9] font-medium">
                            {f.line ? `Line ${f.line}: ` : ''}
                            {f.title}
                          </span>{' '}
                          — {f.explanation}
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
