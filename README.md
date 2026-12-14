# BugBoundary — Beginner-Friendly Bug Hunter

A dark, mission-control themed frontend for **BugBoundary**, a free bug-hunting helper built for beginner programmers, students, and self-taught learners. Paste your code, spot what went wrong in plain English, inspect the changed lines, and copy the verified fix—no sign-up required.

---

## Features

- **Code Editor Home Page (`/`)**
  - Powered by **Monaco Editor** with syntax highlighting, line numbers, and a dark theme (`vs-dark`).
  - Language selector supporting all 8 backend languages: **Python, JavaScript, TypeScript, Java, C#, Go, C, and C++**.
  - Quick **"Try an example"** buttons, **Clear**, and **Find the bug** actions.
  - Responsive **Result Panel** (side-by-side on desktop, stacked on mobile) displaying:
    - **What went wrong** in beginner-friendly language (plus optional suggestion & debugging question)
    - **Fixed code** with a one-click **Copy** button
    - **Changed lines** before/after diff view
  - Graceful handling of empty input, oversized snippets (`20,000` char limit), slow/timed-out requests, rate limits (`429`), and network errors.
  - **Byte-01** astro-bot mascot reacting to `idle`, `thinking`, `caught`, and `error` states.
- **How It Works (`/how-it-works`)**
  - 3 numbered steps explaining the workflow, paired with GSAP scroll animations and a lazy-loaded **Three.js** orbiting planet & satellite canvas.
- **Common Bugs (`/common-bugs`)**
  - Filterable guide to common beginner mistakes (missing colons, `=` vs `==`, wrong indentation, `None` checks, missing semicolons, loose equality) with valid Before/After snippets and a **"Try in Editor"** shortcut.
- **About (`/about`) & FAQ (`/faq`)**
  - Clear explanation of who the tool is built for and answers to common questions.
- **404 Page (`*`)**
  - Custom *"Lost in Orbit"* fallback page with Byte-01.
- **Accessible & Motion-Aware**
  - Keyboard focus rings, responsive mobile navigation drawer, and `prefers-reduced-motion` support across CSS, GSAP, and Three.js.

---

## Tech Stack

- **React 19** + **Vite 6** (plain JavaScript)
- **React Router** (`react-router-dom`)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Monaco Editor** (`@monaco-editor/react`)
- **GSAP** (`gsap`) for page transitions and scroll reveals
- **Three.js** (`three`) lazy-loaded on `/how-it-works`
- **Lucide Icons** (`lucide-react`)

---

## Project Structure

```text
frontend/
├── index.html                  # Google Fonts (Space Grotesk, Inter, JetBrains Mono)
├── vite.config.js              # Vite + Tailwind plugin config
├── .env.example                # VITE_API_URL template
└── src/
    ├── config/
    │   └── api.js              # Single backend configuration file
    ├── data/
    │   └── examples.js         # Supported languages, quick examples, common bugs
    ├── components/
    │   ├── Layout.jsx          # Shared header, mobile nav, GSAP transitions, footer
    │   ├── Mascot.jsx          # Byte-01 reactive SVG mascot
    │   └── OrbitCanvas.jsx     # Lazy-loaded Three.js scene for /how-it-works
    ├── pages/
    │   ├── EditorPage.jsx      # Home page: Monaco Editor + Result Panel
    │   ├── HowItWorksPage.jsx  # 3-step guide + 3D orbit view
    │   ├── CommonBugsPage.jsx  # Filterable beginner bug examples
    │   ├── AboutPage.jsx       # Who BugBoundary is for
    │   ├── FaqPage.jsx         # Accordion FAQ
    │   └── NotFoundPage.jsx    # 404 Lost in Orbit page
    ├── App.jsx                 # Client-side routes
    ├── main.jsx                # App entry point
    └── index.css               # Tailwind import, theme fonts, reduced-motion rules
```

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the backend URL

Copy `.env.example` to `.env` and set `VITE_API_URL` (defaults to `https://bughunter-chi.vercel.app` in `src/config/api.js`):

```bash
cp .env.example .env
```

```env
VITE_API_URL=https://bughunter-chi.vercel.app
```

### 3. Run the development server

```bash
npm run dev
```

### 4. Build for production

```bash
npm run build
```

---

## Backend API Contract

All backend settings live in [`src/config/api.js`](src/config/api.js):

- **Endpoint:** `POST ${VITE_API_URL}/review`
- **Request Body:**
  ```json
  {
    "language": "python",
    "sourceCode": "def greet(name)\n    print(name)"
  }
  ```
- **Response (`Review`):** Reads `findings[]` (`title`, `line`, `severity`, `explanation`, `suggestion`, `debugQuestion`, `fixedCode`, `fixVerified`, `ruleId`), `score`, `summary`, and `warnings`.
- **Limits:** Maximum `20,000` characters per snippet.
