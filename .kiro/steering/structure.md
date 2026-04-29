# Project Structure

## Directory Layout

```
src/
├── app/                        # Next.js App Router pages
│   ├── layout.tsx              # Root layout (wraps everything in AppShell)
│   ├── page.tsx                # Dashboard (/)
│   ├── reports/page.tsx        # Analytics (/reports)
│   ├── roadmap/
│   │   ├── page.tsx            # Roadmap list (/roadmap)
│   │   └── [id]/page.tsx       # Roadmap canvas (/roadmap/[id])
│   ├── roles/
│   │   ├── page.tsx            # Role list (/roles)
│   │   └── [id]/
│   │       ├── page.tsx        # Role detail (/roles/[id])
│   │       └── tasks/[taskId]/page.tsx
│   └── skills/
│       ├── page.tsx            # Skill list (/skills)
│       └── [id]/
│           ├── page.tsx        # Skill detail (/skills/[id])
│           └── tasks/[taskId]/page.tsx
├── components/
│   ├── ui/                     # Primitive, reusable UI components
│   │   └── Button, Input, Modal, Select, Textarea, WindowPanel,
│   │       StatusBadge, PriorityBadge, XPProgressBar, ColorPicker,
│   │       EmojiPicker, ConfirmDialog
│   ├── common/                 # Shared cross-domain components
│   │   └── TaskCard, FilterPills, EmptyState, Stopwatch,
│   │       ActiveTasksIndicator, RichTextEditor
│   ├── layout/                 # App shell, sidebar, topbar
│   ├── skills/                 # Skill-specific components & modals
│   ├── roles/                  # Role-specific components & modals
│   ├── roadmap/                # Canvas, node editor, toolbar
│   └── reports/                # Chart components (Recharts wrappers)
├── store/                      # Zustand stores (one per domain)
│   ├── useSkillStore.ts        # Skills, skill tasks, content blocks
│   ├── useRoleStore.ts         # Role types, role tasks
│   ├── useRoadmapStore.ts      # Roadmaps, nodes, connections, strokes
│   ├── useStopwatchStore.ts    # Active stopwatch state
│   └── useUIStore.ts           # Sidebar, mobile nav, current time
├── types/
│   └── index.ts                # All TypeScript interfaces (single source of truth)
└── utils/
    ├── taskUtils.ts            # effectiveStatus(), computeStreak(), isOverdue(), etc.
    ├── skillUtils.ts           # computeLevel(), XP helpers, terminal progress bar
    ├── dateUtils.ts            # formatDate(), formatDatetime(), getGreeting(), etc.
    └── uuid.ts                 # generateId() wrapper around uuid
```

## Conventions

- **All pages use `'use client'`** — there are no server components with data fetching; state comes from Zustand stores.
- **One store per domain** — skills, roles, roadmaps each have their own store. Cross-domain reads are done by importing multiple stores in the component.
- **Types live in `src/types/index.ts`** — do not define interfaces inline in components or stores.
- **IDs are generated with `generateId()`** from `@/utils/uuid` — never use `Math.random()` or inline uuid calls.
- **Timestamps are `Date.now()` (ms)** — all `createdAt`, `updatedAt`, `startDatetime`, `endDatetime`, `completedAt` fields are Unix milliseconds.
- **`WindowPanel`** is the standard card/panel container — use it instead of raw `div` with border styles.
- **Modals** follow the pattern: local `isOpen` state → render `<Modal>` component with form inside.
- **`effectiveStatus()`** in `taskUtils.ts` must be used to derive display status — never read `task.status` directly for UI rendering (except to check `=== 'completed'`).
- **Tailwind custom tokens** (defined in `tailwind.config.ts`) should be preferred over raw hex values in className strings.
