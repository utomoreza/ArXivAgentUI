# ArXivAgent UI — Autonomous Development Spec

> This document is the sole operating reference for a fully autonomous Claude Code session.
> Read it completely before writing any code. Follow it top-to-bottom; do not deviate.

---

## 0. Mission

Build a production-quality React frontend for **ArXivAgent** — an ML research paper
monitoring service. The backend is a FastAPI service at `http://arxivagent-dev:8000` (Docker container name). You will
consume its three REST endpoints and render the results with a UI that matches the design
spec in §3.

The deliverable is a working Vite + React + TypeScript app in this directory. When the
dev server is running, the app must be fully functional against the live backend.

---

## 1. Technology Stack

| Layer | Choice | Notes |
|---|---|---|
| Bundler | Vite 6 | Latest stable |
| Framework | React 19 | Latest stable |
| Language | TypeScript 5.x | Strict mode |
| Styling | Tailwind CSS v4 | Use `@tailwindcss/vite` plugin |
| Markdown | react-markdown + remark-gfm | For rendering digest body fields |
| Routing | React Router v7 | File-based or manual routes |
| Data fetching | SWR 2 | Cache + revalidation for digests |
| Date utilities | date-fns 4 | Formatting, Sunday validation |
| Icons | lucide-react | Minimal icon set |

**Before pinning any version**: fetch the latest stable from the npm registry
(`https://registry.npmjs.org/{package}/latest`) and use that version.

**Do not add** Redux, Zustand, MobX, or any state management library — React state + SWR
is sufficient.

---

## 2. API Contract

Base URL: `http://arxivagent-dev:8000` (override via `VITE_API_BASE_URL` env var).
The container name `arxivagent-dev` resolves within the shared Docker network; use
`http://localhost:8000` only when running outside Docker.

The interactive Swagger UI is available at `http://arxivagent-dev:8000/docs` — use it to
inspect request/response schemas and manually test endpoints during development.

### 2.1 GET /digests/daily/{date}

Path param: `date` — ISO date string `YYYY-MM-DD`.

**Response envelope:** `{ status, data, reason }`

| `status` | `data` | Meaning |
|---|---|---|
| `ok` | DailyDigest | Digest ready |
| `skipped` | null | arXiv reachable, no papers |
| `fetch_failure` | null | All 3 arXiv fetch retries failed |
| `no_announcement` | null | Friday or Saturday |
| `not_found` | null | Before INCEPTION_DATE (2026-01-01) |
| `not_available` | null | Future date |

**DailyDigest schema:**
```json
{
  "type": "daily",
  "date": "2026-04-21",
  "generated_at": "2026-04-21T21:05:00Z",
  "paper_count": 47,
  "groundbreaking_count": 2,
  "topics": [
    {
      "name": "Large Language Models",
      "paper_count": 18,
      "body": "## Large Language Models\n\n..."
    }
  ]
}
```

### 2.2 GET /digests/weekly/{week_start_date}

Path param: `week_start_date` — must be a **Sunday** in `YYYY-MM-DD` format.

Returns 400 if date is not a Sunday.

| `status` | `data` | Meaning |
|---|---|---|
| `ok` | WeeklyDigest | Digest ready |
| `pending` | null | Week still in progress |
| `not_found` | null | Before INCEPTION_DATE |

**WeeklyDigest schema:**
```json
{
  "type": "weekly",
  "week_start": "2026-04-19",
  "week_end": "2026-04-23",
  "generated_at": "2026-04-24T01:05:00Z",
  "paper_count": 210,
  "groundbreaking_count": 8,
  "coverage_note": {
    "announcement_days": ["Sun","Mon","Tue","Wed","Thu"],
    "days_with_content": ["2026-04-19","2026-04-20","2026-04-21"],
    "no_papers_skips": [],
    "fetch_failure_skips": ["2026-04-22","2026-04-23"]
  },
  "sections": {
    "benchmark_comparisons": "## Benchmark Comparisons\n\n...",
    "trend_synthesis": "## Trend Synthesis\n\n...",
    "cross_paper_analysis": "## Cross-Paper Analysis\n\n..."
  }
}
```

### 2.3 POST /qa

Request body: `{ "question": "string (1–2000 chars)" }`

| `status` | `data` | Meaning |
|---|---|---|
| `ok` | QAAnswer | Answer with citations |
| `rejected` | null | Question out of scope |
| `empty` | null | No digests in knowledge base |

**QAAnswer schema:**
```json
{
  "answer": "Three papers this week improved MMLU: ...",
  "sources": [
    {
      "arxiv_id": "2604.11023",
      "title": "AdvancedLLM: Pushing MMLU to New Heights",
      "date": "2026-04-21",
      "chunk_type": "content"
    }
  ]
}
```

Returns 422 on request validation errors.

---

## 3. Design Specification

### 3.1 Color Palette

```css
/* Define as CSS custom properties in :root */
--color-bg:          #1a1812;   /* app background (dark warm) */
--color-surface:     #fbfaf6;   /* main content surface (cream) */
--color-sidebar:     #f0ede5;   /* sidebar background (light beige) */
--color-accent:      #4a3c26;   /* groundbreaking badges, highlights */
--color-accent-text: #c8a96e;   /* text on dark accent */
--color-border:      #a39b8c;   /* borders, muted elements */
--color-text:        #1c1a14;   /* primary text */
--color-muted:       #7a7468;   /* secondary text */
--color-error-bg:    #2a1215;   /* error panel background */
--color-error-text:  #ff8a80;   /* error panel text */
```

### 3.2 Typography

Load from Google Fonts:
- **Source Serif 4** — digest headings, topic titles, main heading, body text
- **JetBrains Mono** — logo mark, badges, metadata chips, code blocks
- **Inter Tight** — UI labels, buttons, sidebar navigation

Font size scale (use these consistently):
- Logo mark: 18px JetBrains Mono
- Main heading: 32px Source Serif 4
- Topic heading: 20px Source Serif 4
- Body text: 14px Source Serif 4
- UI labels: 13px Inter Tight
- Badges: 10px JetBrains Mono uppercase

### 3.3 Layout

Two-column fixed layout (no horizontal scroll):

```
┌─────────────────────────────────────────────────────────────┐
│  Sidebar (280px, fixed)  │  Main Content (flex-1)           │
│                          │                                   │
│  Logo: χν ArXivAgent     │  DigestView (scrollable)         │
│  Subtitle chip           │  ──────────────────────          │
│  ─────────────────────   │  QAPanel (fixed bottom strip)    │
│  DateNavigator           │                                   │
│  ─────────────────────   │                                   │
│  DigestList (scrollable) │                                   │
└─────────────────────────────────────────────────────────────┘
```

- App background: `--color-bg`
- Sidebar background: `--color-sidebar`
- Main content background: `--color-surface`
- Sidebar and main separated by 1px border in `--color-border`
- Corner radius on the main container: 14px (macOS-style inner rounding)
- No fake window chrome — implement the real layout with the rounded container aesthetic

### 3.4 Sidebar

**Logo section (top, fixed):**
- Greek monogram "χν" in JetBrains Mono 18px, white, on a small dark `--color-bg` pill
- "ArXivAgent" in Inter Tight 16px bold, `--color-text`
- A subtitle chip below: e.g. "ML Research Digest" in JetBrains Mono 9px, `--color-muted`

**View Toggle (Daily / Weekly):**
- Two segmented buttons: "Daily" and "Weekly"
- Active state: dark background, white text
- Inactive: transparent, `--color-muted`

**DateNavigator:**
- For Daily: `← [date label] →` with prev/next day arrows
- For Weekly: `← [week label] →` with prev/next week arrows
- Clicking the label opens a simple date input

**DigestList:**
- Shows last 14 days (daily) or last 8 weeks (weekly) as clickable rows
- Each row: date string + status pill
- Status pill colors:
  - `ok` → green dot
  - `skipped`, `no_announcement` → gray dot
  - `fetch_failure` → red dot
  - `pending` → yellow dot
  - `not_available`, `not_found` → no dot, gray text
- Selected row: highlighted with `--color-accent` left border
- Groundbreaking count badge if > 0: olive-green chip with JetBrains Mono text

### 3.5 Main Content — Digest View

**DigestHeader:**
```
[date in Source Serif 4 italic]          [paper_count] papers
                                         [groundbreaking_count] groundbreaking
```
- Groundbreaking count shown only if > 0, in `--color-accent-text` JetBrains Mono badge

**TopicSection (daily):**
- Topic name as H2 in Source Serif 4
- Paper count subtitle in JetBrains Mono muted
- `body` field rendered as Markdown using react-markdown + remark-gfm
- Thin horizontal divider between topics

**WeeklySection:**
- Three tabs or sections: "Benchmarks", "Trends", "Cross-Paper"
- `sections.benchmark_comparisons`, `sections.trend_synthesis`, `sections.cross_paper_analysis` rendered as Markdown
- CoverageNote shown as a collapsible info banner:
  - "Coverage: Sun–Thu | X days with content | Y fetch failures"
  - Expandable to show exact dates

**Empty / Non-ok States:**
Display a centered card in the main content area with:

| Status | Icon | Heading | Message |
|---|---|---|---|
| `skipped` | 📭 | No papers today | arXiv was reachable but published no papers in this window. |
| `fetch_failure` | ⚠️ | Fetch failed | All three arXiv fetch attempts failed for this date. |
| `no_announcement` | 📅 | No announcement | arXiv does not publish on Fridays and Saturdays. |
| `not_found` | 🔍 | Before inception | No data before 2026-01-01. |
| `not_available` | 🕐 | Not yet available | This date is in the future. |
| `pending` | ⏳ | Week in progress | The weekly digest will be available after Thursday's papers are processed. |
| loading | — | Skeleton UI | Three skeleton blocks (gray animated pulses) |

### 3.6 QA Panel

Fixed to bottom of the main content area (not the sidebar). Height: ~180px collapsed, expands to show conversation.

**Suggested prompts** (shown when no conversation yet):
- "What's the most surprising result this week?"
- "Summarize trends in efficient inference."
- "Which papers introduced novel architectures?"
- "Compare benchmark improvements across papers."

Clicking a suggestion pre-fills the input.

**Input area:**
- Placeholder: "Ask about a paper, topic, or trend…"
- Send button: dark square icon button (Inter Tight, lucide-react `Send` icon)
- Submit on Enter; Shift+Enter for newline
- Disabled while request in-flight; show spinner on send button

**Conversation display** (scrollable above input):
- User bubble: right-aligned, `--color-accent` background, white text
- Agent bubble: left-aligned, white background, `--color-text`
- `rejected` status: agent bubble with italic "This question is outside the scope of the research digests."
- `empty` status: agent bubble with italic "The knowledge base is empty — no digests available yet."
- Below each `ok` answer, show SourceList:
  - Each source: `[arxiv_id]` chip + title + date + chunk_type in small JetBrains Mono

---

## 4. File Structure

```
ArXivAgentUI/
├── scripts/
    ├── autonomous_dev.md      ← this file
    └── Dockerfile.claude      ← Dockerfile to build an isolated, fully autonomous Claude session
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── package.json
├── tailwind.config.ts         ← if needed for v4
├── .env.example               ← VITE_API_BASE_URL=http://arxivagent-dev:8000
├── public/
│   └── favicon.svg            ← simple χν monogram
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── router.tsx              ← React Router route definitions
    ├── api/
    │   ├── client.ts           ← base fetch wrapper with VITE_API_BASE_URL
    │   ├── digests.ts          ← getDailyDigest, getWeeklyDigest
    │   └── qa.ts               ← postQuestion
    ├── types/
    │   └── api.ts              ← TypeScript interfaces for all API shapes
    ├── hooks/
    │   ├── useDailyDigest.ts   ← SWR wrapper for daily endpoint
    │   ├── useWeeklyDigest.ts  ← SWR wrapper for weekly endpoint
    │   └── useQA.ts            ← mutation hook for Q&A
    ├── components/
    │   ├── layout/
    │   │   ├── AppShell.tsx
    │   │   ├── Sidebar.tsx
    │   │   └── MainContent.tsx
    │   ├── sidebar/
    │   │   ├── Logo.tsx
    │   │   ├── ViewToggle.tsx
    │   │   ├── DateNavigator.tsx
    │   │   └── DigestList.tsx
    │   ├── digest/
    │   │   ├── DigestHeader.tsx
    │   │   ├── TopicSection.tsx
    │   │   ├── WeeklySection.tsx
    │   │   ├── CoverageNote.tsx
    │   │   ├── EmptyState.tsx
    │   │   └── SkeletonDigest.tsx
    │   ├── qa/
    │   │   ├── QAPanel.tsx
    │   │   ├── MessageBubble.tsx
    │   │   ├── SourceList.tsx
    │   │   └── SuggestedPrompts.tsx
    │   └── ui/
    │       ├── Badge.tsx
    │       ├── StatusPill.tsx
    │       └── MarkdownRenderer.tsx
    ├── pages/
    │   ├── DailyPage.tsx       ← route: /daily/:date
    │   ├── WeeklyPage.tsx      ← route: /weekly/:weekStart
    │   └── RedirectPage.tsx    ← route: / → redirect to today's daily
    └── __tests__/              ← unit tests written by QA agent
        ├── dateHelpers.test.ts
        ├── statusMapping.test.ts
        └── apiTypes.test.ts
```

---

## 5. Orchestration Protocol (TDD)

This session is the **Orchestrator**. You do not write application code directly.

The build follows **Test-Driven Development**: for every numbered step in §6, tests are
written before implementation. The cycle per step is:

```
RED    → QA agent writes failing tests
GREEN  → Developer agent writes code until tests pass
CHECK  → Reviewer agent verifies spec compliance & code quality
VERIFY → QA agent runs full suite + browser tests
            │
            └─ FAIL: re-spawn Developer with defect list → back to GREEN
```

### 5.0 Orchestrator State Files

The Orchestrator maintains two files in `scripts/` throughout the session. Create them
if they do not exist. Update them as work progresses — do not batch updates.

#### scripts/ORCHESTRATOR_STATE.md

Records everything that has been completed. Update this file **after every step** that
reaches `QA_PASSED`, and again after every phase sweep passes.

Maintain this structure (append; never delete past entries):

```markdown
# Orchestrator State

## Current Position
Phase: <number> — <name>
Step: <number> — <description>
Status: IN PROGRESS | PHASE SWEEP | COMPLETE

## Completed Steps
### Phase 1 — Scaffold
- [x] Step 1: <one-line summary of what was done> — QA_PASSED <timestamp>
- [x] Step 2: ...
...

### Phase 2 — Types & API Layer
- [x] Step 1: ...
...

## Phase Sweeps
- [x] Phase 1 sweep — PASSED <timestamp>
...

## Final Verification Checklist
(copy from §8 and check off items as the final QA sweep confirms them)
```

#### scripts/BLOCKERS.md

Records anything that cannot be resolved autonomously and requires the user's attention.
Write to this file **immediately** when a blocker is identified — do not wait.

Prepend new entries (most recent at top). Use this structure:

```markdown
# Blockers

## [OPEN] <short title> — <timestamp>
**Phase / Step:** Phase X, Step Y
**Severity:** Critical | Major | Minor
**Description:** What happened and why autonomous resolution is not possible.
**What is needed:** Exactly what the user must do or decide to unblock.

---
```

When a blocker is resolved (e.g., the user updates the spec or fixes an external issue),
mark the heading `[RESOLVED]` and add a **Resolution:** line below **What is needed**.

If `BLOCKERS.md` remains empty at the end of the session, write a single line:
`_No blockers encountered._`

---

### 5.1 QA Agent — RED phase (test authoring)

**When to spawn:** First, before the Developer, at the start of every step.

**Critical constraint:** The QA agent is fully independent of the development team. Provide
it only the spec and the current codebase state — never the Developer's notes or the
Reviewer's PASS items. It represents the user and product owner.

**What to provide:**
- The full text of this `autonomous_dev.md` (spec only)
- The current `src/` file tree and contents of files relevant to the step
- The specific phase step to cover
- Instruction: "You are a QA engineer. Write failing tests for the feature described in
  this step. Do not implement the feature — only write tests. Use Vitest +
  @testing-library/react for unit/component tests. For browser-level flows, write a
  test plan (ordered checklist) that the QA agent will execute manually in the VERIFY phase."

**What QA — RED delivers:**
- Test files in `src/__tests__/` (Vitest) that currently fail or cannot compile
- A `QA_TEST_PLAN.md` section appended to the step's entry describing browser flows
  the QA agent will execute manually in the VERIFY phase

**Running the red suite:** Orchestrator runs `npm test -- --run` to confirm tests fail
(exit non-zero). If tests accidentally pass, QA agent must strengthen them.

### 5.2 Developer Agent — GREEN phase

**When to spawn:** After RED tests are confirmed failing.

**What to provide:**
- The full text of this `autonomous_dev.md`
- The specific phase step to implement
- The failing test files written by QA in RED phase (full contents)
- Current state of relevant source files
- Any feedback from a previous Reviewer or VERIFY-phase QA run (if re-spawn)

**What Developer must deliver:**
- Source files that make all RED tests pass (exit zero on `npm test -- --run`)
- A brief summary of every file touched and why
- No changes to test files — only source files under `src/` (excluding `__tests__/`)

**Constraints:**
- Implement only the current step; do not jump ahead
- Follow the file structure in §4 exactly
- Use only `var(--color-*)` tokens for colors; no hardcoded hex in TSX/JSX
- Zero `any` TypeScript types; strict mode must stay green

### 5.3 Reviewer Agent — CHECK phase

**When to spawn:** After Developer confirms all RED tests pass.

**What to provide:**
- The full text of this `autonomous_dev.md`
- The diff or full contents of every file the Developer touched
- The phase step that was implemented

**What Reviewer must deliver:**
A structured report with:
1. **PASS items** — correct, spec-compliant elements
2. **FAIL items** — every deviation, with exact file path + line number + §reference

Returns `APPROVED` (zero FAILs) or `REJECTED` (one or more FAILs).
On `REJECTED`, Orchestrator re-spawns Developer (GREEN) with FAIL list appended to prompt.

**Reviewer checklist (apply every step):**
- [ ] TypeScript strict: no `any`, no implicit `any`, no `@ts-ignore`
- [ ] Colors: only `var(--color-*)` in TSX/JSX — no hardcoded hex
- [ ] Font assignments: Source Serif 4 for headings/body, JetBrains Mono for badges/mono,
      Inter Tight for UI labels — per §3.2
- [ ] API types: interfaces match §2 schemas exactly (field names, optionality, discriminated unions)
- [ ] File paths: new files match §4 structure
- [ ] No dead imports or unused variables
- [ ] All API `status` variants handled — no missing `switch`/`if` branches
- [ ] Tailwind for layout/spacing; CSS custom properties for brand colors
- [ ] Test files untouched by Developer (no test modifications to force passes)

### 5.4 QA Agent — VERIFY phase

**When to spawn:** After Reviewer returns `APPROVED`.

**Same independence constraint applies.** Provide only spec + codebase state — not the
Developer's notes or Reviewer's PASS items.

**What QA must do:**
1. Run `npm test -- --run` — confirm all tests still pass
2. Run `npm run build` — confirm zero TypeScript errors
3. Execute the browser flows from `QA_TEST_PLAN.md` written in the RED phase using
   available preview and browser tools (start dev server, navigate, interact, observe)
4. Report every defect:
   - **Critical** — feature broken, data wrong, crash
   - **Major** — visible spec deviation a user would notice
   - **Minor** — cosmetic or edge-case

Returns `QA_PASSED` (zero Critical/Major) or `QA_FAILED` (any Critical or Major found).
On `QA_FAILED`, Orchestrator re-spawns Developer (GREEN) with QA's defect list.
Minor items are logged but do not block progression.

### 5.6 Orchestrator Loop

```python
create_if_missing("scripts/ORCHESTRATOR_STATE.md")
create_if_missing("scripts/BLOCKERS.md")

for step in phases_1_through_7:
    update_state(phase=current_phase, step=step, status="IN PROGRESS")

    # RED
    try:
        qa_agent.write_failing_tests(step)
        assert npm_test_exits_nonzero()
    except UnresolvableError as e:
        write_blocker(phase=current_phase, step=step, description=e)
        halt()  # wait for user to resolve BLOCKERS.md entry

    feedback = ""
    while True:
        # GREEN
        try:
            developer_agent.implement(step, failing_tests, feedback)
            assert npm_test_exits_zero()
        except UnresolvableError as e:
            write_blocker(phase=current_phase, step=step, description=e)
            halt()

        # CHECK
        result = reviewer_agent.review(step, developer_diff)
        if result == REJECTED:
            feedback = result.fail_items
            continue

        # VERIFY
        result = qa_agent.verify(step, codebase_state)
        if result == QA_FAILED:
            feedback = result.critical_and_major_defects
            continue

        break  # step complete

    update_state(phase=current_phase, step=step, status="QA_PASSED")  # ← write to ORCHESTRATOR_STATE.md

# Phase-level sweep
update_state(phase=current_phase, status="PHASE SWEEP")
qa_agent.phase_sweep(phase, all_features_implemented_so_far)
update_state(phase=current_phase, status="SWEEP PASSED")            # ← write to ORCHESTRATOR_STATE.md
```

After the phase sweep passes, proceed to the next phase.

---

## 6. Implementation Phases

Execute these phases in order. Complete each phase fully before starting the next.

### Phase 1 — Scaffold

1. Run `npm create vite@latest . -- --template react-ts` (in current directory).
2. Install dependencies — fetch latest stable version from `https://registry.npmjs.org/{package}/latest` before pinning each:
   - `react-router-dom`
   - `swr`
   - `react-markdown`
   - `remark-gfm`
   - `date-fns`
   - `lucide-react`
   - `@tailwindcss/vite` (Tailwind v4 Vite plugin)
   - `tailwindcss`
   - `vitest`, `@vitest/ui`, `jsdom`, `@testing-library/react` (dev deps — for QA agent tests)
3. Configure Tailwind v4 in `vite.config.ts` using `@tailwindcss/vite`.
4. Add Google Fonts import to `index.html` for Source Serif 4, JetBrains Mono, Inter Tight.
5. Define CSS custom properties (§3.1 colors) in `src/index.css`.
6. Write `.env.example` with `VITE_API_BASE_URL=http://arxivagent-dev:8000`.
7. Verify dev server starts with no errors: `npm run dev`.

### Phase 2 — Types & API Layer

1. Write all TypeScript interfaces in `src/types/api.ts` matching §2 schemas exactly.
   Include discriminated unions for the status variants.
2. Write `src/api/client.ts` — a `fetchApi<T>` helper that:
   - Reads `VITE_API_BASE_URL` from `import.meta.env`
   - Throws typed errors on non-2xx responses
3. Write `src/api/digests.ts` — `getDailyDigest(date: string)` and `getWeeklyDigest(weekStart: string)`.
4. Write `src/api/qa.ts` — `postQuestion(question: string)`.
5. Write SWR hooks in `src/hooks/`.

### Phase 3 — Layout Shell

1. Implement `AppShell.tsx` — two-column flexbox, 280px sidebar + flex-1 main.
2. Implement `Sidebar.tsx` — assembles Logo, ViewToggle, DateNavigator, DigestList.
3. Implement `MainContent.tsx` — router outlet + QAPanel pinned to bottom.
4. Wire React Router in `router.tsx` with routes:
   - `/` → redirect to `/daily/:today`
   - `/daily/:date` → `DailyPage`
   - `/weekly/:weekStart` → `WeeklyPage`
5. Render `AppShell` in `App.tsx`.
6. Verify layout renders correctly with placeholder content.

### Phase 4 — Sidebar Components

1. `Logo.tsx` — "χν" monogram pill + "ArXivAgent" title + subtitle chip.
2. `ViewToggle.tsx` — Daily/Weekly segmented control that switches routes.
3. `DateNavigator.tsx` — prev/next arrows + date label. For daily: navigate ±1 day.
   For weekly: navigate ±7 days always landing on Sunday.
4. `DigestList.tsx` — renders last 14 days (daily) or last 8 Sundays (weekly) as a
   scrollable list. Each item: date, status pill, groundbreaking badge. Clicking navigates.
   - Pre-render the date list; fetch individual statuses via SWR (each row is its own SWR
     key, so cache is shared with the page already loaded for that date).
5. `StatusPill.tsx` and `Badge.tsx` — reusable chips.

### Phase 5 — Digest Views

1. `SkeletonDigest.tsx` — three animated gray blocks (Tailwind `animate-pulse`).
2. `EmptyState.tsx` — accepts `status` prop, renders icon + heading + message per §3.5 table.
3. `DigestHeader.tsx` — date/week label, paper count, groundbreaking badge.
4. `MarkdownRenderer.tsx` — wraps `react-markdown` with `remark-gfm`; applies typography
   styles (Source Serif 4 body, proper heading sizes, code blocks in JetBrains Mono,
   `<hr>` as thin dividers).
5. `TopicSection.tsx` — renders one topic: name H2, paper count, `MarkdownRenderer`.
6. `CoverageNote.tsx` — collapsible banner showing coverage details.
7. `WeeklySection.tsx` — three sections with tab or collapsible UI.
8. `DailyPage.tsx` — uses `useDailyDigest(date)`, renders skeleton → empty state → digest.
9. `WeeklyPage.tsx` — uses `useWeeklyDigest(weekStart)`, validates Sunday (redirect if not),
   renders skeleton → empty state → weekly digest.
10. `RedirectPage.tsx` — computes today's date, redirects to `/daily/:today`.

### Phase 6 — QA Panel

1. `SuggestedPrompts.tsx` — four suggestion buttons (§3.6), hidden once conversation starts.
2. `MessageBubble.tsx` — user vs. agent bubble styles.
3. `SourceList.tsx` — renders source chips below agent answers.
4. `QAPanel.tsx` — full panel: conversation scroll area + input bar + send button.
   - Maintain conversation as `Message[]` local state.
   - Use `useQA` hook for mutation.
   - Render all status variants (`ok`, `rejected`, `empty`).
   - Auto-scroll to bottom on new messages.
5. Wire `QAPanel` into `MainContent` (pinned to bottom, fixed height, conversation scrolls above).

### Phase 7 — Polish & Verification

1. Add loading spinner to send button while Q&A request is in-flight.
2. Confirm all color tokens from §3.1 are used; no hardcoded hex in any component.
3. Verify fonts load (check network tab in browser for Google Fonts requests).
4. Run `npm run build` — confirm zero TypeScript errors and zero build warnings.
5. Run `npm run preview` — confirm production build loads correctly.
6. Write `DEVELOPMENT.md` with: env vars, `npm install`, `npm run dev`, `npm test` instructions.

---

## 7. Key Constraints

- **Context window hygiene.** The Orchestrator and every sub-agent (Developer, Reviewer,
  QA) must monitor their remaining context window at all times. If the remaining context
  drops below **30%**, run `/compact` immediately before continuing any further work.
  This applies mid-step — do not wait until a step boundary to compact.

- **No backend changes.** Consume the API exactly as documented. Do not add endpoints.
- **No authentication.** The API has no auth; do not add login screens.
- **Markdown is pre-rendered by backend.** Do not parse paper data — render `body`/`sections`
  strings with `react-markdown`.
- **INCEPTION_DATE is 2026-01-01.** Do not allow navigation before this date.
- **Weekly digests must start on Sunday.** Validate in `DateNavigator` and `WeeklyPage`.
- **Strict TypeScript.** `tsconfig.json` must have `"strict": true`. Zero `any` types.
- **Test files live in `src/__tests__/`.** The QA agent writes unit tests for pure logic
  (date helpers, status mapping, type guards). Browser-level flows are executed manually
  in the VERIFY phase. Test files are committed alongside source.
- **Single-page app.** No SSR. Pure client-side rendering via Vite.

---

## 8. Final Verification Checklist

Before declaring the full build complete, the QA agent runs a final sweep covering all
phases. Any Critical or Major failure restarts the Developer on the affected step.

- [ ] `npm run dev` starts without errors on port 5173
- [ ] `npm test -- --run` exits zero (all unit tests pass)
- [ ] `npm run build` completes with no TypeScript errors
- [ ] `/` redirects to today's daily digest URL
- [ ] Daily page loads and renders digest content (with skeleton during fetch)
- [ ] All 6 daily status states render the correct empty state UI
- [ ] Weekly page validates Sunday; redirects or errors if not Sunday
- [ ] Weekly page renders all three sections (Benchmarks, Trends, Cross-Paper)
- [ ] CoverageNote expands and collapses
- [ ] DateNavigator prev/next arrows update the URL correctly
- [ ] DigestList sidebar shows last 14 days; clicking each navigates correctly
- [ ] View toggle switches between Daily and Weekly modes
- [ ] QA panel sends a question and displays the answer with sources
- [ ] `rejected` and `empty` QA statuses display correct messages
- [ ] Fonts (Source Serif 4, JetBrains Mono, Inter Tight) render visibly
- [ ] Color palette matches §3.1 — no gray or white Bootstrap/browser defaults visible
- [ ] App is usable at 1024px minimum width
- [ ] `DEVELOPMENT.md` is present with setup instructions
