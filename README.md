# ArXivAgent UI

React frontend for [ArXivAgent](https://github.com/utomoreza/ArXivAgent) — an ML research digest that monitors arXiv daily, summarises papers, and answers questions about them.

The UI closely matches the reference design (`ArXivAgent _standalone_.html`): a macOS-style browser chrome wrapper with a warm parchment palette, a 320 px sidebar showing a 14-day date strip with per-day status dots and a paper list, and a main content area for daily/weekly digests and a Q&A chat view.

![ArXivAgent UI design preview](docs/design-preview.png)

## Stack

- **React 19** + **TypeScript 5** (strict)
- **Vite 8** with `@tailwindcss/vite` (Tailwind CSS v4)
- **React Router v7** — `createBrowserRouter`, nested routes
- **SWR 2** — data fetching with shared cache
- **Vitest** + **@testing-library/react** — unit + integration tests

## Prerequisites

- Node.js ≥ 20
- A running ArXivAgent backend (see [ArXivAgent](https://github.com/utomoreza/ArXivAgent))

## Setup

```bash
npm install
cp .env.example .env   # then edit VITE_API_BASE_URL if needed
npm run dev
```

The dev server starts at `http://localhost:5173` and proxies `/digests` and `/qa` to the backend automatically.

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | _(empty — uses Vite proxy)_ | Backend base URL. Leave empty in local dev; set to the full URL in production. |

Copy `.env.example` to `.env` and adjust as needed. Never commit `.env`.

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |
| `npm test` | Run tests in watch mode |
| `npm run test:run` | Run tests once (CI mode) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript type check |

## Project structure

```
src/
  components/
    layout/       # AppShell, Sidebar, MainContent
    qa/           # QAPanel, SuggestedPrompts, MessageBubble, SourceList
    sidebar/      # Logo, DigestList, StatusPill, Badge
  pages/          # AskPage, DailyPage, WeeklyPage, RedirectPage
  hooks/          # useQA, useDailyDigest, useWeeklyDigest
  router.tsx
  index.css       # design tokens (CSS custom properties)
  __tests__/
```

## Backend

This UI consumes the ArXivAgent REST API. See the backend repo for setup, Docker Compose configuration, and API documentation:
👉 https://github.com/utomoreza/ArXivAgent
