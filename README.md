# BugBounty — The Code Review Detective (Frontend)

A friendly React + Vite + Tailwind UI for the BugBounty code-review helper.
Paste a small snippet, click **Review Code**, and get findings with severity,
line numbers, plain-English (or Bangla) explanations, suggested fixes, and
debugging questions. **Findings are suggestions, never proof of a bug.**

## What the app does

- Reviews Python and C/C++ snippets through the FastAPI backend (`POST /review`).
- Shows a live score (open findings only: `100 − 15·errors − 5·warnings − 1·info`),
  summary chips, and severity/status/source filters.
- Lets you Resolve / Dismiss / Reopen findings, apply a suggested fix (with
  one-level Undo and automatic re-review), step through an evidence trail with
  editor line highlighting, and switch explanations between English and Bangla.
- Compares two versions (`POST /review/diff`): Fixed / New issues / Still there.
- Optional AI review (`POST /review/ai`) behind a consent modal that first shows
  the redacted code (`POST /redact/preview`) and exactly what will be sent.
- Settings drawer with per-rule toggles (`GET /rules`), History drawer with the
  latest 20 reviews in localStorage, and a small Detective Rank card.
- Light theme by default, dark mode toggle, responsive two-column → single-column layout.

## Setup

```bash
cd frontend
npm install
npm run dev
# App at http://localhost:5173
```

Start the backend separately (from the `backend/` folder):

```bash
uvicorn main:app --reload
# API at http://localhost:8000
```

If the backend is not running, the app shows a clear banner:
“Backend is not reachable. Start it with: uvicorn main:app --reload”,
and the status dot in the top bar turns red.

## Connecting to the backend

All calls go through `src/api.js` (plain `fetch`, one error path returning
`{detail, status}`) to a single base URL:

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000` | Backend base URL. Copy `.env.example` to `.env` to change it, then restart Vite. |

Endpoints used: `GET /health`, `GET /limits`, `GET /rules`, `POST /review`,
`POST /review/diff`, `POST /redact/preview`, `POST /review/ai`.
Errors (`{"detail": "message"}`) are shown in a friendly banner; 400 shows the
server message, 413 explains the size limit, 503 (AI) says AI review is not
configured while rule-based review keeps working, and network failures show the
offline banner. Languages sent to the backend are `"python"`, `"c"`, `"cpp"`
— the list lives in one constant in `src/config.js`.

## The 500-line limit

The editor shows a live counter (“420 / 500 lines”) fed by `GET /limits`
(falling back to 500 lines / 100,000 characters if the server does not expose
that endpoint). The counter turns amber at 90% and red when over; when over the
limit the Review / Compare buttons are disabled with an explanation. This is a
pasting-comfort limit in the UI — the backend enforces its own hard limit.

## Privacy notes

- Code is **analyzed, never executed** — by the backend, and nothing in this
  frontend runs pasted code either.
- Code is only ever sent to `VITE_API_URL`. No analytics, no third-party calls.
- AI review is **optional and consent-first**: clicking the button only fetches
  a redacted preview. You see the original vs. redacted text and the masked-secret
  count, must tick “I agree to send this code to an external AI service”, and
  only then is anything sent (with `consent: true`).
- History, rule toggles, language, Bangla, and dark-mode preferences live only
  in your browser's localStorage.

## Project layout

```
src/
  config.js          languages, API base, storage keys, severity metadata
  api.js             every backend call + friendlyError()
  samples.js         built-in Python and C samples
  lib/               score.js, history.js, applyFix.js
  hooks/             useLimits.js, useReview.js
  components/        TopBar, CodeEditor, ResultsPanel, ScoreBadge, FindingCard,
                     EvidenceTrail, DiffView, AiConsentModal, SettingsDrawer,
                     HistoryDrawer, RankCard
```

## Not implemented / simulated

- **No backend was changed for this frontend.** The current backend does not
  expose `GET /limits`, so `useLimits` silently falls back to the documented
  defaults (500 lines / 100,000 chars). If/when the endpoint exists, the UI
  picks its values up automatically.
- **Apply fix is deliberately simple**: it replaces the finding's line range
  with `fixedCode`. If there is no line, the lines have moved, or the patch
  contains a placeholder (`...`), it copies the patch and asks you to apply it
  manually instead of guessing. Only one level of Undo is kept.
- **Detective Rank is a local, history-based summary** (resolved counts and
  most common rule category from your stored reviews) — it is not synced
  anywhere and resets if you clear site data.
- **AI review depends on the backend being configured** (`AI_API_KEY` on the
  server). Without it you get the friendly 503 message; no fake AI findings
  are ever shown.
- Evidence “Play” steps through line highlights at a fixed pace; it does not
  execute or simulate the code — `proofInput` examples are thought experiments.
