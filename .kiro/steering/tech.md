# Tech Stack

## Framework & Language
- **Next.js** (App Router, `pageExtensions: ['ts', 'tsx']`, `reactStrictMode: true`)
- **TypeScript** — strict mode enabled
- **React 18**

## Styling
- **Tailwind CSS v3** with a custom dark theme defined in `tailwind.config.ts`
- Custom color tokens (use these, not raw hex where possible):
  - Backgrounds: `bg-base` (#0D0D0F), `bg-panel` (#131316), `bg-panel-hover` (#1A1A1F)
  - Borders: `border-panel` (#2A2A30), `border-subtle` (#1E1E24), `border-accent` (#7C3AED)
  - Text: `text-primary` (#F4F4F5), `text-secondary` (#A1A1AA), `text-dim` (#52525B), `text-accent` (#7C3AED)
  - Accents: `accent-purple` (#7C3AED), `accent-cyan` (#06B6D4), `accent-amber` (#F59E0B)
  - Status: `status-pending`, `status-active`, `status-completed`, `status-overdue`
  - Priority: `priority-low`, `priority-medium`, `priority-high`
- Fonts: `font-mono` (JetBrains Mono) for UI labels/code, `font-body` (Geist) for prose
- Path alias: `@/*` → `./src/*`

## State Management
- **Zustand v4** with `persist` middleware (localStorage)
- Store keys: `auralife-skills`, `auralife-roles`, `auralife-roadmaps`
- UI-only state (no persistence): `useUIStore`

## Key Libraries
| Library | Purpose |
|---|---|
| `zustand` | Global state + localStorage persistence |
| `recharts` | Analytics charts (Reports page) |
| `lucide-react` | Icons |
| `@dnd-kit/core` | Drag-and-drop |
| `date-fns` | Date formatting/manipulation |
| `uuid` | ID generation (wrapped in `src/utils/uuid.ts`) |

## Common Commands

```bash
npm run dev       # Start development server (localhost:3000)
npm run build     # Production build
npm start         # Serve production build
npm run lint      # ESLint via next lint
```
