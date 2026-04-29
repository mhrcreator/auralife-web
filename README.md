# ⚡ AURA LIFE — Web Version

A premium open-source personal productivity web app with a Linux OS aesthetic. Track skills with XP/leveling, manage role-based tasks, plan visual roadmaps, and monitor your growth with beautiful analytics.

**Zero login. 100% localStorage. Fully offline-capable.**

## 🚀 Quick Start

```bash
cd auralife-web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS + CSS Variables
- **State**: Zustand + localStorage persistence
- **Charts**: Recharts
- **Icons**: Lucide React
- **Canvas**: HTML5 Canvas 2D API
- **Dates**: date-fns

## 📂 Project Structure

```
src/
├── app/                    # Next.js pages & layouts
├── components/
│   ├── ui/                 # Primitive UI components
│   ├── common/             # Shared components (TaskCard, Stopwatch, etc)
│   ├── layout/             # Layout components (Topbar, Sidebar, AppShell)
│   ├── skills/             # Skill-related components
│   ├── roles/              # Role-related components
│   ├── roadmap/            # Roadmap canvas components
│   └── reports/            # Analytics & chart components
├── store/                  # Zustand stores (Zustand + localStorage)
├── types/                  # TypeScript interfaces
└── utils/                  # Utility functions
```

## 📖 Features

### Skills Module
- Create skills with custom icons, colors, and descriptions
- Track XP and levels (1-99)
- Add detailed tasks with start/end dates, priority, scoring
- Content blocks: text notes, todo lists, media attachments
- XP progression system

### Roles & Tasks
- Pre-seeded default roles: Agriculture, Content Creation, Code
- Create custom roles with icons and colors
- Role-specific task management
- Task completion tracking

### Roadmap Canvas
- Whiteboard-style planning with HTML5 Canvas
- Create nodes (rect, circle, diamond shapes) with custom colors
- Draw connections between nodes (solid, dashed, arrow styles)
- Pan, zoom, and edit nodes dynamically
- Drag-drop node positioning

### Analytics & Reports
- Status distribution pie chart (pending/active/completed/overdue)
- Skill XP levels bar chart
- Weekly completion line chart
- Skill radar chart (levels per skill)
- Role task distribution chart
- Streak tracking
- Overview stats dashboard

### Linux OS Aesthetic
- Deep `#0D0D0F` background with subtle noise texture
- Terminal-style typography (JetBrains Mono for UI, Geist for body)
- Window chrome with decorative close/minimize/maximize dots
- Grid-based design with monospace labels
- Scan-line hover effects, cursor blink animations
- Purple accent (`#7C3AED`), cyan secondary (`#06B6D4`)

## 🎮 Usage

### Create a Skill
1. Navigate to **SKILLS**
2. Click **+ NEW SKILL**
3. Enter name, description, pick an emoji and color
4. Click **CREATE**

### Add a Task to a Skill
1. Go to **SKILLS** → select a skill
2. Click **+ ADD TASK**
3. Fill in task details: name, start/end dates, priority, score
4. Click **CREATE**

### Start Working
1. Click a task to open the detail page
2. Use the **STOPWATCH** to track time
3. Add **CONTENT BLOCKS** (text notes, todos, media)
4. Mark as **COMPLETE** when done (+10 XP to skill)

### Plan with Roadmap
1. Go to **ROADMAP**
2. Click **+ NEW BOARD**
3. Click **+ ADD NODE** on the canvas toolbar
4. Draw connections with the **CONNECT** tool
5. Drag nodes to reposition, double-click to edit

### View Analytics
- **REPORTS** page shows charts, streak, task stats, completion trends

## 💾 Data Persistence

All data is stored in browser **localStorage**:
- `auralife-skills` — Skills, skill tasks, content blocks
- `auralife-roles` — Roles, role tasks
- `auralife-roadmaps` — Roadmaps, nodes, connections

No backend server. Data persists across browser Sessions.

## 🎨 Customization

### Colors & Theming
Edit `src/app/globals.css` and `tailwind.config.ts` to customize:
- Background colors (`--bg-base`, `--bg-panel`)
- Text colors (`--text-primary`, `--text-dim`)
- Accent colors (`--accent-purple`, `--accent-cyan`)
- Status colors (`--status-pending`, `--status-active`, etc)

### Fonts
Edit `src/app/globals.css` to change Google Fonts imports. Currently using:
- **JetBrains Mono** for UI (weights 300–700)
- **Geist** for body text (weights 400–700)

## 📖 Documentation

Refer to [AuraLife_Website_Master_Instructions.md](../AuraLife_Website_Master_Instructions.md) for:
- Complete data model specifications
- Store architecture
- Component specifications
- Page layout details
- Design language & aesthetic rules

## 🔧 Development

### Build for production
```bash
npm run build
npm start
```

### Lint code
```bash
npm run lint
```

### Environment Variables
Create `.env.local` (not committed):
```
# No backend APIs required — all local!
```

## 📱 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (responsive design, best on tablet 768px+)

## ⚖️ License

Open source. Free to use, modify, distribute.

## 🚀 Future Enhancements

- [ ] Sync with cloud backend (optional)
- [ ] Dark/Light theme toggle
- [ ] Import/export JSON data
- [ ] Recurring tasks
- [ ] Notifications & reminders
- [ ] Collaborative roadmaps
- [ ] Mobile app version
- [ ] AI-powered insights

---

**Built with ⚡ precision. Designed for 🐧 Linux lovers & 🎯 productivity enthusiasts.**
