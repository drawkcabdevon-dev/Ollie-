# OnLineEverywhere: AI Marketing Suite (Ollie)

## Entrypoint & run

```bash
npm install                    # install deps (express, tsx, esbuild, vite, react)
cp .env.local .env.local       # then add your GEMINI_API_KEY
npm run dev                    # starts Express + Vite dev on http://0.0.0.0:3000
npm run build                  # vite build + esbuild server bundle → dist/
npm start                      # run production bundle
```

## Architecture

```
server.ts                      ← Express server (Vite dev middleware or static SPA)
  POST /api/gemini             ← RPC: routes to any function in services/geminiServerService.ts
  GET  /api/health

services/
  geminiService.ts             ← Client-side: fetches /api/gemini for every AI operation
  geminiServerService.ts       ← Server-side: EMPTY — must implement all Gemini functions here

modules/                       ← 18 React modules, each a marketing tool
  Auth.tsx, ProjectHub.tsx, Dashboard.tsx, Settings.tsx,
  PersonaLab.tsx, MarketRadar.tsx, PagePerformanceLab.tsx,
  KeywordStrategist.tsx, StrategyBriefs.tsx, CampaignPlanner.tsx,
  ContentCreator.tsx, VisualStudio.tsx, EmailCampaigner.tsx,
  BehavioralIntelligenceHub.tsx, DataIntegrations.tsx,
  WebsiteBuilder.tsx, ActivityLog.tsx, PersonalizationEngine.tsx

components/                    ← 11 shared UI components (Card, Button, Drawer, Modal, etc.)
contexts/                      ← ProjectContext (auth, projects, navigation), ErrorContext
hooks/                         ← useLocalStorage
```

## Critical state

- **`services/geminiServerService.ts` is empty** — all ~40 AI functions (suggestions, analysis, content gen, SEO, etc.) need implementations that call the Gemini API. Without this, every AI feature returns 404.
- Frontend calls look like `callServerApi<ReturnType>('functionName', project, ...args)` which POSTs to `/api/gemini` with `{ functionName, args }`.
- `server.ts` dynamically dispatches: `(geminiServerService as any)[functionName](...args)`.

## Auth

- No real auth — single "Proceed to App" button sets `isAuthenticated=true` in localStorage.
- Auth module at `modules/Auth.tsx`.

## Data

- All project data stored in `localStorage` (key: `projects`, `activeProjectId`, `isAuthenticated`).
- No database, no cloud storage. Data persists in the browser only.
- `Project` type in `types.ts` (~50 fields: foundation, personas, competitors, SEO, emails, etc.).

## Key gotchas

- **express not in original deps** — added manually. Also `tsx` and `esbuild`.
- **Tailwind via CDN** in `index.html` — not via npm.
- `build` script: esbuild uses `--packages=external` flag.
- Vite path alias `@/` maps to project root (configured in `vite.config.ts`).
- `/index.css` doesn't exist at build time (CDN-loaded Tailwind handles styles). Warning is harmless.
- The app was originally exported from Google AI Studio — `index.html` has an importmap for AI Studio CDN versions of React and `@google/genai`.
- Style system: CSS variables in `index.html` + Tailwind utility classes + inline styles in components. No CSS modules.
- Tests: none.
- Lint/typecheck: not configured in scripts (though `tsc --noEmit` passes).

## Update 2026-12-27 — agent mode (supersedes Gemini sections above)
No Gemini key/spend (Devon). CLI `cli/ollie.mjs` request/complete; server binds 127.0.0.1:3000, `GET /api/ollie/clients` serves Project Brain + briefs from `~/workspace/ollie-agent` (OLLIE_HOME), `/api/gemini` returns 410. Dashboard/Persona/Market/SEO/Keywords/Strategy modules render `modules/AgentBriefs.tsx`. Public preview = dummy data only; real briefs never published.

## Gemini suggestive states (2026-12-27)
Local server only (127.0.0.1:3000): POST /api/gemini allowlisted research/keyword/seo/persona/brief suggestion functions, via custom.gemini connector helper outside repo. Key never in frontend/Pages/repo/env. GitHub Pages preview is static/dummy, suggestions need local server.
