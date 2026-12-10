import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api.js';
import { LANGUAGES, STORAGE_KEYS } from './config.js';
import { overLineLimit, useLimits } from './hooks/useLimits.js';
import { usePyodideRunner } from './hooks/usePyodideRunner.js';
import { useReview } from './hooks/useReview.js';
import AiConsentDialog from './lab/AiConsentDialog.jsx';
import HistoryDrawer from './lab/HistoryDrawer.jsx';
import RulesDrawer from './lab/RulesDrawer.jsx';
import WorkbenchSection from './lab/WorkbenchSection.jsx';
import { APPLY_FIX_ERROR, applyFixToCode } from './lib/applyFix.js';
import { normalizeFindings } from './lib/finding.js';
import {
  addToHistory,
  deleteHistoryEntry,
  loadHistory,
  loadPref,
  loadRuleToggles,
  saveHistory,
  savePref,
  saveRuleToggles,
  updateHistoryEntry,
} from './lib/history.js';
import { computeScore } from './lib/score.js';
import { initScrollAnimations } from './motion/scrollAnimations.js';
import { initSmoothScroll } from './motion/smoothScroll.js';
import { sampleFor } from './samples.js';
import FaqSection from './sections/FaqSection.jsx';
import FooterSection from './sections/FooterSection.jsx';
import HeroSection from './sections/HeroSection.jsx';
import HowItWorksSection from './sections/HowItWorksSection.jsx';
import LearnSection from './sections/LearnSection.jsx';
import Navbar from './sections/Navbar.jsx';
import SpotlightSection from './sections/SpotlightSection.jsx';

export default function App() {
  const limits = useLimits();
  const { review, setReview, loading, error: reviewError, setError: setReviewError, runReview } = useReview();
  const { booting: pyBooting, running: pyRunning, entries: pyOutput, runPython, clearOutput } = usePyodideRunner();

  const [language, setLanguage] = useState(() => loadPref(STORAGE_KEYS.language, 'python'));
  const [code, setCode] = useState(() => sampleFor(loadPref(STORAGE_KEYS.language, 'python')));
  const [mode, setMode] = useState('review');
  const [mobileTab, setMobileTab] = useState('code');
  const [resultsTab, setResultsTab] = useState('findings');

  const [findings, setFindings] = useState([]);
  const [currentId, setCurrentId] = useState(null);
  const [openFindingId, setOpenFindingId] = useState(null);
  const [evidenceLine, setEvidenceLine] = useState(null);
  const [fixedLines, setFixedLines] = useState(() => new Set());
  const [jumpTick, setJumpTick] = useState(0);
  const [undoFix, setUndoFix] = useState(null); // { code, appliedCode }
  const [diffSeed, setDiffSeed] = useState(0);
  const [notice, setNotice] = useState('');
  const [localError, setLocalError] = useState('');

  const [backendStatus, setBackendStatus] = useState('checking');
  const [aiConfigured, setAiConfigured] = useState(null);
  const [rules, setRules] = useState([]);
  const [toggles, setToggles] = useState(() => loadRuleToggles() || {});
  const [history, setHistory] = useState(() => loadHistory());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [bangla, setBangla] = useState(() => loadPref(STORAGE_KEYS.bangla, false));

  const appRef = useRef(null);
  const scrollerRef = useRef(null);
  const flashTimerRef = useRef(null);

  const tooLong = overLineLimit(code, limits);
  const bannerError = localError || reviewError;

  /* ---------- Gentle Lenis + GSAP ScrollTrigger ---------- */
  useEffect(() => {
    const scroller = initSmoothScroll();
    scrollerRef.current = scroller;
    const cleanupMotion = initScrollAnimations(appRef.current);
    return () => {
      cleanupMotion();
      scroller.destroy();
      scrollerRef.current = null;
    };
  }, []);

  useEffect(() => () => {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
  }, []);

  const navigateTo = useCallback((href) => {
    if (href === '#home' || href === '#top') {
      scrollerRef.current?.scrollTo(0);
      return;
    }
    scrollerRef.current?.scrollTo(href);
  }, []);

  /* ---------- Preferences ---------- */
  useEffect(() => { savePref(STORAGE_KEYS.bangla, bangla); }, [bangla]);
  useEffect(() => { savePref(STORAGE_KEYS.language, language); }, [language]);

  /* ---------- Backend status & rules ---------- */
  useEffect(() => {
    let alive = true;
    const check = () =>
      api.getHealth()
        .then((health) => {
          if (!alive) return;
          setBackendStatus('online');
          if (typeof health?.aiConfigured === 'boolean') {
            setAiConfigured(health.aiConfigured);
          }
        })
        .catch(() => {
          if (!alive) return;
          setBackendStatus('offline');
          setAiConfigured(null);
        });
    check();
    const t = setInterval(check, 30000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  useEffect(() => {
    if (backendStatus !== 'online' || rules.length) return;
    api.getRules().then((data) => {
      if (Array.isArray(data)) {
        setRules(data);
        setToggles((prev) => {
          if (loadRuleToggles()) return prev;
          const defaults = {};
          for (const r of data) defaults[r.ruleId] = r.enabledByDefault;
          saveRuleToggles(defaults);
          return defaults;
        });
      }
    }).catch(() => {});
  }, [backendStatus, rules.length]);

  const handleToggleRule = useCallback((ruleId, enabled) => {
    setToggles((prev) => {
      const next = { ...prev, [ruleId]: enabled };
      saveRuleToggles(next);
      return next;
    });
  }, []);

  const enabledRulesFor = useCallback((lang) => {
    const langRules = rules.filter((r) => r.language === lang);
    if (!langRules.length) return undefined;
    return langRules.filter((r) => toggles[r.ruleId] ?? r.enabledByDefault).map((r) => r.ruleId);
  }, [rules, toggles]);

  /* ---------- History persistence ---------- */
  const persistHistory = useCallback((next) => {
    setHistory(next);
    saveHistory(next);
  }, []);

  const syncHistoryFindings = useCallback((id, nextFindings) => {
    if (!id) return;
    setHistory((prev) => {
      const next = updateHistoryEntry(prev, id, {
        findings: nextFindings,
        score: computeScore(nextFindings),
      });
      saveHistory(next);
      return next;
    });
  }, []);

  const flashChangedLines = useCallback((linesSet, focusLine) => {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    setFixedLines(linesSet);
    if (focusLine != null) {
      setEvidenceLine(focusLine);
      setJumpTick((t) => t + 1);
    }
    flashTimerRef.current = setTimeout(() => {
      setFixedLines(new Set());
    }, 1800);
  }, []);

  /* ---------- Analyze (static review) ---------- */
  const doReview = useCallback(async (codeOverride, resolvedIds = null) => {
    const source = codeOverride ?? code;
    setLocalError('');
    setReviewError('');
    setNotice('');
    setResultsTab('findings');
    if (mobileTab === 'output') setMobileTab('findings');
    const data = await runReview({
      language,
      sourceCode: source,
      enabledRules: enabledRulesFor(language),
    });
    if (data) {
      const normalized = normalizeFindings(data.findings).map((f) => ({
        ...f,
        status: resolvedIds?.has(f.id) ? 'resolved' : (f.status || 'open'),
      }));
      setFindings(normalized);
      setCurrentId(data.id);
      setOpenFindingId(null);
      if (!resolvedIds) setEvidenceLine(null);
      persistHistory(addToHistory(history, { ...data, findings: normalized, score: computeScore(normalized) }));
      setMobileTab('findings');
    }
    return data;
  }, [code, language, enabledRulesFor, history, persistHistory, runReview, setReviewError, mobileTab]);

  /* ---------- Run (in-browser Pyodide worker) ---------- */
  const handleRunPython = useCallback(() => {
    if (language !== 'python' || !code.trim()) return;
    setResultsTab('output');
    setMobileTab('output');
    runPython(code);
  }, [language, code, runPython]);

  const openFinding = useMemo(
    () => findings.find((f) => f.id === openFindingId) || null,
    [findings, openFindingId],
  );

  const highlight = useMemo(() => {
    const soft = new Set();
    if (openFinding) {
      for (const s of openFinding.evidence || []) soft.add(s.line);
      if (openFinding.line != null && openFinding.endLine) {
        for (let n = openFinding.line; n <= openFinding.endLine; n += 1) soft.add(n);
      }
    }
    const primary = evidenceLine ?? openFinding?.line ?? null;
    if (primary != null) soft.delete(primary);
    return { primary, soft, fixed: fixedLines, jumpTick };
  }, [openFinding, evidenceLine, fixedLines, jumpTick]);

  const handleToggleFinding = useCallback((finding) => {
    setOpenFindingId((prev) => (prev === finding.id ? null : finding.id));
    setEvidenceLine(null);
    if (finding.line != null) setJumpTick((t) => t + 1);
  }, []);

  const handleHighlightLine = useCallback((line) => {
    setEvidenceLine(line);
    if (line != null) setJumpTick((t) => t + 1);
  }, []);

  const handleJumpFromOutput = useCallback((line) => {
    setOpenFindingId(null);
    setEvidenceLine(line);
    setJumpTick((t) => t + 1);
    setMobileTab('code');
  }, []);

  const handleStatusChange = useCallback((finding, status) => {
    setFindings((prev) => {
      const next = prev.map((f) => (f.id === finding.id ? { ...f, status } : f));
      syncHistoryFindings(currentId, next);
      return next;
    });
  }, [currentId, syncHistoryFindings]);

  /* ---------- Auto-Fix (old applyFixToCode logic + highlight + resolve + re-analyze) ---------- */
  const handleApplyFix = useCallback(async (finding) => {
    setLocalError('');
    setNotice('');
    const result = applyFixToCode(code, finding);
    if (!result.ok) {
      setLocalError(APPLY_FIX_ERROR);
      return;
    }

    const insertedCount = finding.patch.newText === '' ? 0 : finding.patch.newText.split(/\r\n|\n|\r/).length;
    const changedSet = new Set();
    for (let i = 0; i < Math.max(1, insertedCount); i += 1) {
      changedSet.add(finding.patch.startLine + i);
    }

    // Mark finding resolved immediately and save undo state
    setUndoFix({ code, appliedCode: result.code });
    setFindings((prev) => {
      const next = prev.map((f) => (f.id === finding.id ? { ...f, status: 'resolved' } : f));
      syncHistoryFindings(currentId, next);
      return next;
    });
    setCode(result.code);
    flashChangedLines(changedSet, finding.patch.startLine);

    await doReview(result.code, new Set([finding.id]));
    setNotice('Fix applied, marked resolved, and re-analyzed.');
  }, [code, currentId, syncHistoryFindings, flashChangedLines, doReview]);

  const handleFixAll = useCallback(async () => {
    setLocalError('');
    setNotice('');
    const patchable = findings
      .filter((f) => (f.status || 'open') === 'open' && Boolean(f.patch))
      .sort((a, b) => b.patch.startLine - a.patch.startLine);

    if (!patchable.length) return;

    let workingCode = code;
    let lowestChangedLine = Infinity;
    const appliedIds = new Set();
    const changedSet = new Set();
    let prevStart = Infinity;

    for (const f of patchable) {
      // Skip overlapping patches safely
      if (f.patch.endLine >= prevStart) continue;
      const res = applyFixToCode(workingCode, f);
      if (res.ok) {
        workingCode = res.code;
        prevStart = f.patch.startLine;
        appliedIds.add(f.id);
        lowestChangedLine = Math.min(lowestChangedLine, f.patch.startLine);
        const insertedCount = f.patch.newText === '' ? 0 : f.patch.newText.split(/\r\n|\n|\r/).length;
        for (let i = 0; i < Math.max(1, insertedCount); i += 1) {
          changedSet.add(f.patch.startLine + i);
        }
      }
    }

    if (appliedIds.size === 0) {
      setLocalError(APPLY_FIX_ERROR);
      return;
    }

    setUndoFix({ code, appliedCode: workingCode });
    setCode(workingCode);
    flashChangedLines(changedSet, Number.isFinite(lowestChangedLine) ? lowestChangedLine : null);

    await doReview(workingCode, appliedIds);
    setNotice(`Applied ${appliedIds.size} safe fix${appliedIds.size === 1 ? '' : 'es'} and re-analyzed.`);
  }, [code, findings, flashChangedLines, doReview]);

  const handleUndoFix = useCallback(async () => {
    if (!undoFix) return;
    const previous = undoFix.code;
    setUndoFix(null);
    setCode(previous);
    await doReview(previous);
    setNotice('Undid last fix and re-analyzed.');
  }, [undoFix, doReview]);

  // Ctrl/Cmd+Z triggers Undo last auto-fix when no manual edits happened after the fix
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!undoFix || code !== undoFix.appliedCode) return;
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndoFix();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undoFix, code, handleUndoFix]);

  const handleOpenDiff = useCallback(() => {
    setDiffSeed((s) => s + 1);
    setMode('diff');
  }, []);

  const handleAiSend = useCallback(async () => {
    const data = await api.reviewAi({ language, sourceCode: code, consent: true });
    const aiFindings = normalizeFindings(data.findings).map((f) => ({ ...f, status: f.status || 'open', source: 'ai' }));
    if (!review) {
      setReview(data);
      setFindings(aiFindings);
      setCurrentId(data.id);
      persistHistory(addToHistory(history, { ...data, findings: aiFindings, score: computeScore(aiFindings) }));
    } else {
      setFindings((prev) => {
        const merged = [...prev, ...aiFindings.filter((a) => !prev.some((p) => p.id === a.id))];
        syncHistoryFindings(currentId, merged);
        return merged;
      });
      if (data.warnings?.length) {
        setReview({ ...review, warnings: [...(review.warnings || []), ...data.warnings] });
      }
    }
    setResultsTab('findings');
    setNotice('Optional AI suggestions added.');
  }, [code, language, review, history, persistHistory, setReview, currentId, syncHistoryFindings]);

  const handleRestore = useCallback((entry) => {
    const restoredFindings = normalizeFindings(entry.findings);
    setCode(entry.sourceCode || '');
    if (LANGUAGES.some((l) => l.value === entry.language)) setLanguage(entry.language);
    setFindings(restoredFindings);
    setReview({
      id: entry.id,
      language: entry.language,
      sourceCode: entry.sourceCode,
      createdAt: entry.createdAt,
      findings: restoredFindings,
      score: entry.score,
      summary: undefined,
      warnings: entry.warnings || [],
    });
    setCurrentId(entry.id);
    setOpenFindingId(null);
    setEvidenceLine(null);
    setMode('review');
    setResultsTab('findings');
    setMobileTab('code');
    setHistoryOpen(false);
    setNotice('Restored from history.');
    navigateTo('#lab');
  }, [setReview, navigateTo]);

  return (
    <div ref={appRef}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar
        backendStatus={backendStatus}
        bangla={bangla}
        onToggleBangla={() => setBangla((v) => !v)}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onNavigate={navigateTo}
      />

      <main id="main-content">
        {/* Hero + Ticker strip on top, followed immediately by the analyzer */}
        <HeroSection onNavigate={navigateTo} />

        <WorkbenchSection
          backendStatus={backendStatus}
          aiConfigured={aiConfigured}
          mode={mode}
          onModeChange={setMode}
          mobileTab={mobileTab}
          onMobileTabChange={setMobileTab}
          resultsTab={resultsTab}
          onResultsTabChange={setResultsTab}
          language={language}
          onLanguageChange={setLanguage}
          code={code}
          onCodeChange={(v) => { setCode(v); setEvidenceLine(null); }}
          limits={limits}
          tooLong={tooLong}
          highlight={highlight}
          bannerError={bannerError}
          notice={notice}
          loading={loading}
          review={review}
          findings={findings}
          openFindingId={openFindingId}
          bangla={bangla}
          undoFix={undoFix}
          diffSeed={diffSeed}
          pyBooting={pyBooting}
          pyRunning={pyRunning}
          pyOutput={pyOutput}
          onClearOutput={clearOutput}
          onAnalyze={() => doReview()}
          onRun={handleRunPython}
          onLoadSample={(sample) => {
            setCode(sample);
            setNotice('Sample loaded.');
          }}
          onClearCode={() => {
            setCode('');
            setOpenFindingId(null);
            setEvidenceLine(null);
          }}
          onOpenAi={() => {
            setLocalError('');
            setAiOpen(true);
          }}
          onOpenDiff={handleOpenDiff}
          onUndoFix={handleUndoFix}
          onToggleFinding={handleToggleFinding}
          onStatusChange={handleStatusChange}
          onApplyFix={handleApplyFix}
          onFixAll={handleFixAll}
          onHighlightLine={handleHighlightLine}
          onJumpToLine={handleJumpFromOutput}
        />

        <LearnSection />
        <SpotlightSection />
        <HowItWorksSection />
        <FaqSection />
      </main>

      <FooterSection onNavigate={navigateTo} />

      <RulesDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        rules={rules}
        toggles={toggles}
        onToggle={handleToggleRule}
      />

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        history={history}
        onRestore={handleRestore}
        onDelete={(id) => persistHistory(deleteHistoryEntry(history, id))}
        onClearAll={() => persistHistory([])}
      />

      <AiConsentDialog
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        language={language}
        sourceCode={code}
        aiConfigured={aiConfigured}
        onSend={handleAiSend}
      />
    </div>
  );
}
