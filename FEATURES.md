# Bug Hunter Analyzer — Feature Checklist

Use this list to verify that no user-facing analyzer feature is lost during future redesigns.

## Page Placement & Editor
- [ ] Hero + language ticker strip sit at the top, followed directly by `#lab` with zero sections in between.
- [ ] Pre-loads a starter Python snippet on initial page load so the editor never starts empty.
- [ ] Equal-height two-column desktop layout (`~70vh`) with independent scrolling per column; 3 mobile tabs (`Code`, `Findings`, `Output`).
- [ ] Editor header: `"Your code"` on left; language selector, **Analyze**, and **Run** (Python only) on right.
- [ ] Top toolbar: **Analyze & Run** / **Compare Versions** tabs on left; **Sample**, **Clear**, **AI review**, **Diff**, and **Undo** (when active) on right.
- [ ] Synced line-number gutter, **Wrap long lines** toggle, horizontal scroll without hiding text, and coloured severity dots in gutter with finding-title hover tooltips.

## Static Analysis & Findings
- [ ] Calls `POST /review` (with per-language enabled rule IDs from **Rules** drawer) and `GET /health`, `GET /limits`, `GET /rules`.
- [ ] Live code score (`0–100`) and summary chips (`errors`, `warnings`, `info`, `resolved`).
- [ ] Collapsed amber note for skipped checks (`"N check(s) were skipped. Details"`), expanding to show technical warnings.
- [ ] Compact one-row filters: Severity dropdown, Status dropdown, and Source tabs (`All`, `Parser`, `Rule`, `AI`).
- [ ] Compact accordion finding cards (severity dot, title, line number, rule ID, confidence %) with only one card expanded at a time.
- [ ] Clicking a finding scrolls the editor to its line and highlights it.
- [ ] Evidence trail playback (`Play evidence trail`) and line highlighting.
- [ ] **Resolve**, **Dismiss**, and **Reopen** actions persisted to `localStorage` history.

## Auto-Fix, Undo & Diff
- [ ] **Apply fix** inside each finding's **Suggested fix** box (enabled when `finding.patch` exists; disabled with hover reason when unavailable), powered by `applyFixToCode`.
- [ ] **Fix all** button to apply all non-overlapping safe patches safely.
- [ ] After applying a fix: updates editor, briefly highlights changed lines, marks the finding resolved, and re-runs **Analyze**.
- [ ] **Undo** button and `Ctrl/Cmd+Z` shortcut revert the last auto-fix and re-analyze.
- [ ] **Diff** button / **Compare Versions** tab (`POST /review/diff`), pre-filled with before/after code when an auto-fix was just applied.

## In-Browser Python Execution (`Run` + `Output`)
- [ ] Lazy-loads Pyodide inside a Web Worker only on first **Run** click (never executes code on the backend).
- [ ] Automatically switches to the dark monospace **Output** tab on **Run** (`"Starting Python..."`, `"Press Run to see output"`, **Clear** button).
- [ ] Hard 5-second execution limit displaying `"Stopped: took too long."` if exceeded.
- [ ] Friendly messages for unsupported browser modules or `input()`.
- [ ] Clickable red error line numbers that jump to and highlight that line in the editor.

## Privacy, Localization & Persistence
- [ ] Optional **AI review** behind redacted-preview consent modal (`POST /redact/preview` -> explicit opt-in -> `POST /review/ai`).
- [ ] **EN / বাংলা** toggle for verified-fix labels and Bangla explanations.
- [ ] **History** drawer (latest 20 reviews in `localStorage`, restore/delete/clear, local Hunter Rank) and **Rules** drawer.
