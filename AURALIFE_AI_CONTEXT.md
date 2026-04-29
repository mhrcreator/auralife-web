# AURA LIFE — AI Context Document
> এই document টি যেকোনো AI কে দিলে সে এই project এ কাজ করতে পারবে।

---

## 1. PROJECT OVERVIEW

**Name:** Aura Life  
**Version:** 2.0.0  
**Type:** Client-side personal productivity web app  
**Aesthetic:** Linux / Terminal OS — dark, monospace, premium  

### Core Concept
- কোনো login নেই, কোনো backend নেই
- সব data browser-এর `localStorage`-এ থাকে
- Fully offline capable
- Zero external API dependency

---

## 2. TECH STACK

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v3 (custom dark theme) |
| State | Zustand v4 + localStorage persist |
| Charts | Recharts |
| Icons | Lucide React |
| Drag & Drop | @dnd-kit/core |
| Dates | date-fns |
| IDs | uuid (wrapped in `generateId()`) |
| Canvas | HTML5 Canvas 2D API |

### Commands
```bash
npm run dev      # localhost:3000
npm run build    # production build
npm run lint     # ESLint
```

---

## 3. FOLDER STRUCTURE

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Dashboard (/)
│   ├── skills/             # /skills, /skills/[id], /skills/[id]/tasks/[taskId]
│   ├── roles/              # /roles, /roles/[id], /roles/[id]/tasks/[taskId]
│   ├── roadmap/            # /roadmap, /roadmap/[id]
│   └── reports/            # /reports
├── components/
│   ├── ui/                 # Primitive components (Button, Modal, WindowPanel...)
│   ├── common/             # Shared components (TaskCard, FilterPills, Stopwatch...)
│   ├── layout/             # AppShell, Sidebar, Topbar
│   ├── skills/             # Skill-specific modals & cards
│   ├── roles/              # Role-specific modals & cards
│   ├── roadmap/            # Canvas, node editor, toolbar
│   └── reports/            # Chart components
├── store/                  # Zustand stores (one per domain)
│   ├── useSkillStore.ts
│   ├── useRoleStore.ts
│   ├── useRoadmapStore.ts
│   ├── useStopwatchStore.ts
│   └── useUIStore.ts
├── types/
│   └── index.ts            # সব TypeScript interface এখানে
└── utils/
    ├── taskUtils.ts        # effectiveStatus(), computeStreak()
    ├── skillUtils.ts       # computeLevel(), XP helpers
    ├── dateUtils.ts        # formatDate(), getGreeting()
    └── uuid.ts             # generateId()
```

---

## 4. DATA MODELS

### Skill
```typescript
interface Skill {
  id: string;
  name: string;
  description: string;
  iconEmoji: string;
  colorHex: string;
  xp: number;
  level: number;        // computed: Math.min(Math.floor(xp/100)+1, 99)
  createdAt: number;    // Unix ms
  updatedAt: number;
}
```

### SkillTask / RoleTask
```typescript
interface SkillTask {
  id: string;
  skillId: string;
  taskName: string;
  taskDescription: string;
  startDatetime: number;   // Unix ms
  endDatetime: number;     // Unix ms
  score: number;           // 0-100
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'active' | 'completed' | 'overdue';
  elapsedSeconds: number;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
}
```

### RoleType
```typescript
interface RoleType {
  id: string;
  name: string;
  colorHex: string;
  iconEmoji: string;
  isDefault: boolean;
  createdAt: number;
}
```

### Roadmap / RoadmapNode / RoadmapConnection
```typescript
interface RoadmapNode {
  id: string; roadmapId: string; text: string;
  shape: 'rect'|'round'|'circle'|'diamond'|'sticky'|'tag'|
         'hexagon'|'pill'|'parallelogram'|'triangle-up'|
         'triangle-down'|'star'|'cloud'|'bookmark'|'file'|'capsule'|'text';
  x: number; y: number; width: number; height: number;
  colorHex: string; textColorHex: string; fontSize: number; orderZ: number;
}
```

---

## 5. BUSINESS RULES

### XP & Level System
- Task complete করলে +10 XP
- `level = Math.min(Math.floor(xp / 100) + 1, 99)`
- Max level: 99, Max XP: 9900
- XP award idempotent — `status === 'completed'` check করে দ্বিতীয়বার দেওয়া হয় না

### Task Status Logic
- Status **কখনো directly read করা হয় না** UI-তে
- সবসময় `effectiveStatus(task)` call করতে হবে:
  ```typescript
  if (status === 'completed') return 'completed';
  if (Date.now() >= task.endDatetime) return 'overdue';
  if (Date.now() >= task.startDatetime) return 'active';
  return 'pending';
  ```

### Timestamps
- সব time field **Unix milliseconds** (`Date.now()`)
- ISO string ব্যবহার করা যাবে না

### Default Roles
- App প্রথম load-এ 3টি default role seed হয়: Agriculture 🌾, Content Creation 🎬, Code 💻
- `seedDefaultRoles()` idempotent — শুধু empty হলে seed করে

### localStorage Keys
| Key | Data |
|---|---|
| `auralife-skills` | Skills, skill tasks, content blocks |
| `auralife-roles` | Role types, role tasks |
| `auralife-roadmaps` | Roadmaps, nodes, connections, strokes |

---

## 6. DESIGN SYSTEM

### Color Tokens (Tailwind custom)
```
bg-base          #0D0D0F   — main background
bg-panel         #131316   — card/panel background
bg-panel-hover   #1A1A1F   — hover state
border-panel     #2A2A30   — default border
border-accent    #7C3AED   — purple accent border
text-primary     #F4F4F5   — main text
text-secondary   #A1A1AA   — secondary text
text-dim         #52525B   — muted/placeholder
accent-purple    #7C3AED   — primary accent
accent-cyan      #06B6D4   — secondary accent
status-pending   #EAB308
status-active    #22C55E
status-completed #3B82F6
status-overdue   #EF4444
priority-low     #22C55E
priority-medium  #EAB308
priority-high    #EF4444
```

### Typography
- **UI labels, code, headings:** `font-mono` (JetBrains Mono)
- **Body text:** `font-body` (Geist)
- Uppercase tracking-widest — section titles-এ

### Key UI Components
- **`WindowPanel`** — সব card/panel এর container। Raw div ব্যবহার করা যাবে না।
- **`Button`** — variant: `primary` (purple), `secondary` (dark), `danger` (red)
- **`StatusBadge`** / **`PriorityBadge`** — colored pill badges
- **`FilterPills`** — tab-style filter buttons
- **`Modal`** — সব modal এর wrapper

### Aesthetic Rules
- Background: deep `#0D0D0F` with subtle noise texture overlay
- Window chrome: red/yellow/green dots (macOS style) on panel headers
- Hover: purple glow `shadow-[0_0_16px_rgba(124,58,237,0.15)]`
- Animations: `page-enter` (fade+slide), `typing-animate`, `cursor-blink`
- Scan-line hover effect: `.scan-hover`

---

## 7. CODING CONVENTIONS

1. **সব page-এ `'use client'`** — server component নেই
2. **Types শুধু `src/types/index.ts`-এ** — inline interface নয়
3. **ID: `generateId()`** from `@/utils/uuid` — `Math.random()` নয়
4. **Path alias:** `@/*` → `./src/*`
5. **`effectiveStatus()`** দিয়ে status derive করতে হবে — `task.status` directly নয়
6. **Tailwind tokens** ব্যবহার করতে হবে — raw hex class-এ নয় (যেখানে token আছে)
7. **Modal pattern:** local `isOpen` state → `<Modal>` component
8. **Store pattern:** `create<State>()(persist((set, get) => ({...}), { name: 'key' }))`

---

## 8. RESPONSIVE LAYOUT RULES

| Breakpoint | Behavior |
|---|---|
| Mobile `< 640px` | Full width, 1 column, hamburger menu |
| Tablet `640px–1023px` | Sidebar hidden (drawer), fixed 360px task cards |
| Desktop `≥ 1024px` | Sidebar visible (240px), fixed 360px task cards side by side |

### Task Card Layout
- Mobile: `w-full`
- Tablet+: `w-[360px]` fixed, flex-wrap
- Title সবসময় পুরো দেখাবে (`break-words`, no truncate)
- Badges (status + priority) title-এর নিচে
- Bottom row: timer | score — action buttons

### Grid Patterns
- Skill/Role list: `grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4`
- Task list: `flex flex-wrap gap-4` with `w-full sm:w-[360px]`
- Reports charts: `grid-cols-1 sm:grid-cols-2`
- Dashboard stats: `grid-cols-2 sm:grid-cols-4`

---

## 9. MODULES SUMMARY

### Skills Module (`/skills`)
- Skill তৈরি: name, description, emoji icon, color
- Skill detail: task list with filter (ALL/PENDING/ACTIVE/COMPLETED/OVERDUE)
- Task detail: stopwatch, content blocks (text/todo/media), complete button
- XP bar progress, level display

### Roles Module (`/roles`)
- Default roles pre-seeded on first load
- Custom role তৈরি করা যায়
- Role-specific task management (same structure as skill tasks)

### Roadmap Module (`/roadmap`)
- Multiple roadmap boards
- Canvas: nodes (14+ shapes), connections (solid/dashed/arrow), freehand drawing
- Pan, zoom, drag nodes, double-click to edit

### Reports Module (`/reports`)
- Overview stats bar (total, active, completed, streak)
- Status pie chart
- Skill XP bar chart
- Weekly completion line chart
- Skill radar chart
- Role task distribution bar chart

---

## 10. WHAT NOT TO DO

- ❌ Backend বা API call যোগ করা
- ❌ Authentication/login system
- ❌ `task.status` directly UI-তে render করা
- ❌ ISO string timestamp ব্যবহার
- ❌ `Math.random()` দিয়ে ID generate করা
- ❌ Inline TypeScript interface (types/index.ts-এ রাখতে হবে)
- ❌ Raw `div` দিয়ে card বানানো (WindowPanel ব্যবহার করতে হবে)
- ❌ Light theme বা color scheme পরিবর্তন
- ❌ `grid-cols-2` tablet-এ task card-এর জন্য (card ছোট হয়ে যায়)

---

*Document generated for Aura Life v2.0.0*  
*Stack: Next.js · TypeScript · Tailwind CSS · Zustand · Recharts*
