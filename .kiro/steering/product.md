# Aura Life — Product Overview

Aura Life is a **client-side personal productivity web app** with a Linux/terminal OS aesthetic. It has no backend, no authentication, and no network dependencies — all data lives in browser `localStorage`.

## Core Modules

- **Skills** — Create skills with emoji/color, track XP (0–9900) and levels (1–99). Each skill has tasks; completing a task awards +10 XP.
- **Roles & Tasks** — Role-based task management (e.g. Agriculture, Code, Content Creation). Roles are pre-seeded with defaults on first load.
- **Roadmap Canvas** — HTML5 Canvas whiteboard for visual planning. Supports nodes (multiple shapes), directional connections, and freehand drawing.
- **Reports** — Analytics dashboard with Recharts: status pie, XP bar, weekly line, skill radar, role distribution, streak tracking.

## Key Product Rules

- **No login, no backend** — everything is `localStorage`-only.
- **XP formula**: `level = Math.min(Math.floor(xp / 100) + 1, 99)`. Each level requires 100 XP.
- **Task status** is derived at runtime via `effectiveStatus()` — never stored directly (except `completed`). Status is computed from `startDatetime`, `endDatetime`, and `Date.now()`.
- **Timestamps** are Unix milliseconds (`Date.now()`), not ISO strings.
- **Completing a task** is idempotent — XP is only awarded once (guarded by checking `status !== 'completed'` before awarding).
