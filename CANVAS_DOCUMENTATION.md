# AuraLife Canvas — সম্পূর্ণ ডকুমেন্টেশন

> এই ডকুমেন্টটি AuraLife-এর HTML5 Canvas whiteboard সিস্টেমের সম্পূর্ণ বিবরণ। Canvas দুটি জায়গায় ব্যবহার হয়: **Roadmap page** (`/roadmap/[id]`) এবং **Role detail page** (`/roles/[id]`)।

---

## ফাইল স্ট্রাকচার

```
src/
├── components/roadmap/
│   ├── RoadmapCanvas.tsx        ← মূল Canvas component (HTML5 Canvas + React)
│   ├── CanvasToolbar.tsx        ← Top-right toolbar (tools, colors, zoom)
│   ├── NodePropertiesPanel.tsx  ← Right-side properties panel (node select হলে দেখায়)
│   └── NodeEditOverlay.tsx      ← Legacy overlay (বর্তমানে ব্যবহার হয় না)
├── store/
│   └── useRoadmapStore.ts       ← Zustand store (localStorage persist)
└── types/index.ts               ← TypeScript interfaces
```

---

## Canvas কী কী করতে পারে

### ১. Node তৈরি করা (Shape Tools)

Toolbar থেকে shape select করে canvas-এ click করলে node তৈরি হয়।

**সমর্থিত shapes (মোট ১৬টি):**

| Shape | Toolbar Key | বিবরণ |
|---|---|---|
| `rect` | R | সাধারণ rectangle |
| `round` | — | Rounded corner rectangle |
| `circle` | C | বৃত্তাকার node |
| `diamond` | D | Diamond / rhombus |
| `sticky` | 📝 | Sticky note (random রঙ, fold corner) |
| `text` | T | Plain text box (background নেই) |
| `tag` | — | Tag/bookmark shape |
| `hexagon` | — | ষড়ভুজ |
| `pill` | — | Pill shape |
| `parallelogram` | — | বাঁকানো rectangle |
| `triangle-up` | — | উপরমুখী triangle |
| `triangle-down` | — | নিচমুখী triangle |
| `star` | — | তারা |
| `cloud` | — | মেঘ আকৃতি |
| `bookmark` | — | Bookmark tab |
| `capsule` | — | Capsule shape |

**Node তৈরির code:**
```typescript
// RoadmapCanvas.tsx — createNode()
const createNode = (wp: Vec2, shape: RoadmapNode['shape'], color: string) => {
  const isSticky = shape === 'sticky';
  const isText = shape === 'text';
  addNode({
    roadmapId,
    text: isSticky ? 'Note' : isText ? 'Text' : 'Node',
    shape,
    x: wp.x - 100, y: wp.y - 50,
    width: isText ? 200 : isSticky ? 160 : 200,
    height: isText ? 40 : isSticky ? 120 : 100,
    colorHex: isSticky ? color : isText ? '#F1F5F9' : color,
    textColorHex: (isSticky || isText) ? '#1A1A1A' : '#FFFFFF',
    fontSize: isSticky ? 13 : isText ? 16 : 14,
    orderZ: Date.now(),
  });
};
```

---

### ২. Node Edit করা (Double-click)

যেকোনো node-এ **double-click** করলে inline text editor খোলে।

**Features:**
- Textarea সরাসরি node-এর উপরে overlay হয়
- Font size বাড়ানো/কমানো (8px–48px)
- Text color picker
- Multi-line support (Enter দিয়ে নতুন লাইন)
- Auto word-wrap (node width অনুযায়ী)
- Node size auto-resize হয় content অনুযায়ী
- **Save:** `Ctrl+Enter` বা Save button
- **Cancel:** `Escape` বা Cancel button

**Text rendering code:**
```typescript
// Word-wrap with paragraph support
const paragraphs = text.split(/\r?\n/);
const lines: string[] = [];
for (const para of paragraphs) {
  const words = para.split(' ');
  let cur = '';
  for (const word of words) {
    const test = cur ? cur + ' ' + word : word;
    if (ctx.measureText(test).width <= maxW) cur = test;
    else { lines.push(cur); cur = word; }
  }
  if (cur) lines.push(cur);
}
```

---

### ৩. Node Select করা

**Single select:** Select tool (`V`) দিয়ে node-এ click।

**Multi-select দুটি উপায়ে:**
- `Shift + Click` — একটি একটি করে add/remove
- Click + Drag — selection box দিয়ে একসাথে অনেক node select

**Selection box code:**
```typescript
// dragState type='select' এ selection box আঁকা হয়
const bx = Math.min(x1,x2), by = Math.min(y1,y2);
const bw = Math.abs(x2-x1), bh = Math.abs(y2-y1);
ctx.fillStyle = 'rgba(99,102,241,0.07)';
ctx.strokeStyle = 'rgba(99,102,241,0.65)';
ctx.fillRect(bx,by,bw,bh); ctx.strokeRect(bx,by,bw,bh);
```

---

### ৪. Node Move করা (Drag)

Select tool দিয়ে node drag করলে move হয়।

**Multi-node move:** একাধিক node select করে যেকোনো একটি drag করলে সবগুলো একসাথে move হয়।

```typescript
// Multi-node drag
if (selectedIdsRef.current.size > 1) {
  for (const id of selectedIdsRef.current) {
    if (id === ds.nodeId) continue;
    const n = allN.find(nn => nn.id === id);
    if (n) updateNode(id, { x: n.x + dx, y: n.y + dy });
  }
}
```

---

### ৫. Node Delete করা

- **Keyboard:** `Delete` বা `Backspace` key (selected node গুলো delete হয়)
- **Toolbar:** 🗑 button (selected থাকলে দেখায়)
- Node delete হলে সেই node-এর সব connection-ও automatically delete হয়

---

### ৬. Node Shape Change করা

**NodePropertiesPanel** (right side, node select করলে দেখায়) থেকে shape পরিবর্তন করা যায়।

Available shapes in panel: `rect`, `circle`, `diamond`, `sticky`, `text`

---

### ৭. Node Properties পরিবর্তন (Properties Panel)

একটি node select করলে right side-এ **NodePropertiesPanel** দেখায়।

**পরিবর্তন করা যায়:**
- **Shape** — 5টি preset shape
- **Color** — 10টি preset + custom color picker
- **Text Color** — 5টি preset
- **Font Size** — 8px থেকে 36px (slider)
- **Width** — 40px থেকে 600px (number input)
- **Height** — 30px থেকে 400px (number input)

---

### ৮. Node Connection তৈরি করা

দুটি node-এর মধ্যে arrow/line connect করা যায়।

**দুটি উপায়:**

**উপায় ১ — Connect tool:**
1. Toolbar থেকে Connect tool (`A`) select করো
2. প্রথম node-এ click করো
3. দ্বিতীয় node-এ click করো → connection তৈরি হবে

**উপায় ২ — Anchor dots:**
1. যেকোনো node-এ hover করো → চারদিকে নীল dots দেখাবে (top, right, bottom, left)
2. একটি dot-এ click করো
3. অন্য node-এর dot-এ click করো → connection তৈরি হবে

**Connection rendering:**
```typescript
// Bezier curve with gradient color
const grad = ctx.createLinearGradient(fc.x, fc.y, tc.x, tc.y);
grad.addColorStop(0, fn.colorHex || '#A78BFA');
grad.addColorStop(1, tn.colorHex || '#A78BFA');
ctx.bezierCurveTo(cp1.x, cp1.y, cp2.x, cp2.y, tc.x, tc.y);
// Arrow head
const angle = Math.atan2(tc.y - cp2.y, tc.x - cp2.x);
ctx.moveTo(tc.x, tc.y);
ctx.lineTo(tc.x - 10 * Math.cos(angle - Math.PI/6), ...);
```

**Connection style:** `solid`, `dashed`, `arrow`

---

### ৯. Freehand Drawing (Pencil Tool)

Pencil tool (`P`) দিয়ে canvas-এ freehand আঁকা যায়।

**Features:**
- Smooth quadratic bezier curves (জ্যাগড লাইন নেই)
- Color: toolbar থেকে যেকোনো রঙ
- Width: 2, 4, 8, 12, 20px (draw tool active থাকলে top-right-এ picker দেখায়)
- প্রতিটি stroke আলাদাভাবে store-এ save হয়

**Stroke rendering:**
```typescript
ctx.beginPath();
ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
for (let i = 1; i < stroke.points.length; i++) {
  const mid = {
    x: (stroke.points[i-1].x + stroke.points[i].x) / 2,
    y: (stroke.points[i-1].y + stroke.points[i].y) / 2
  };
  ctx.quadraticCurveTo(stroke.points[i-1].x, stroke.points[i-1].y, mid.x, mid.y);
}
ctx.strokeStyle = stroke.color;
ctx.lineWidth = stroke.width;
ctx.lineCap = 'round';
ctx.stroke();
```

---

### ১০. Eraser Tool

Eraser tool (`E`) দিয়ে drawn strokes মুছে ফেলা যায়।

- Eraser size: 8, 16, 28, 40px (eraser active থাকলে top-right-এ picker)
- Stroke-এর কাছে eraser গেলে সেই পুরো stroke delete হয়
- Visual cursor: dashed circle দেখায়

```typescript
// Point-to-segment distance check
function pointSegDist(px, py, ax, ay, bx, by): number {
  const dx = bx-ax, dy = by-ay;
  const t = Math.max(0, Math.min(1, ((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)));
  return Math.hypot(px-(ax+t*dx), py-(ay+t*dy));
}
```

---

### ১১. Undo

- **Keyboard:** `Ctrl+Z`
- **Toolbar:** ↩ button
- শুধু **drawn strokes** undo হয় (সর্বশেষ stroke delete হয়)
- Node/connection undo এখনো নেই

```typescript
undo: () => {
  const strokes = useRoadmapStore.getState().getDrawStrokesByRoadmapId(roadmapId);
  if (strokes.length) deleteDrawStroke(strokes[strokes.length - 1].id);
}
```

---

### ১২. Zoom

**৩টি উপায়ে zoom:**

1. **Mouse wheel** — cursor position-এ zoom in/out
2. **Pinch gesture** (touch) — দুই আঙুল দিয়ে pinch
3. **Toolbar buttons** — `+` (zoom in), `−` (zoom out), `FIT` (reset)

**Zoom range:** 15% থেকে 400%

```typescript
// Wheel zoom — cursor point-এ zoom
const factor = Math.exp(-delta);
setScale(prev => {
  const ns = Math.min(Math.max(prev * factor, 0.15), 4);
  setPan(p => ({
    x: mx - (mx - p.x) * (ns / prev),
    y: my - (my - p.y) * (ns / prev)
  }));
  return ns;
});
```

---

### ১৩. Pan (Canvas সরানো)

**৩টি উপায়ে pan:**

1. **Pan tool** (`H`) — click + drag
2. **Middle mouse button** — যেকোনো tool-এ middle click + drag
3. **Right mouse button** — যেকোনো tool-এ right click + drag
4. **Touch** — single finger drag (draw/eraser ছাড়া)

---

### ১৪. Fit to Screen

Toolbar-এর `FIT` button বা `fitToScreen()` call করলে canvas reset হয়:
- Pan: `{x: 80, y: 60}`
- Scale: `1` (100%)

---

### ১৫. Keyboard Shortcuts

| Key | Action |
|---|---|
| `V` | Select tool |
| `H` | Pan tool |
| `P` | Pencil/Draw tool |
| `E` | Eraser tool |
| `R` | Rectangle tool |
| `C` | Circle tool |
| `D` | Diamond tool |
| `T` | Text tool |
| `A` | Connect tool |
| `Ctrl+Z` | Undo (last stroke) |
| `Delete` / `Backspace` | Selected node(s) delete |
| `Escape` | Deselect / cancel connection / cancel edit |
| `Ctrl+Enter` | Finish text editing |

---

### ১৬. Background Grid

Canvas-এ dot grid pattern আঁকা হয়:
- Regular dots: `rgba(255,255,255,0.05)`, radius 0.9px
- Major dots (প্রতি 5×5): `rgba(255,255,255,0.14)`, radius 1.8px
- Grid step: 24px × scale

```typescript
const STEP = 24 * s;
const ox = ((p.x % STEP) + STEP) % STEP;
const oy = ((p.y % STEP) + STEP) % STEP;
// major dot = every 5th intersection
const isMajor = (Math.round((sx-ox)/STEP) % 5 === 0) && (Math.round((sy-oy)/STEP) % 5 === 0);
```

---

### ১৭. Touch / Mobile Support

- **Single touch** → pan (draw/eraser tool ছাড়া)
- **Two-finger pinch** → zoom in/out
- **Draw/Eraser tool** → single touch দিয়ে draw করা যায়
- `touchAction: 'none'` set করা আছে (browser default scroll বন্ধ)
- `setPointerCapture` দিয়ে touch tracking করা হয়

---

## Data Model (TypeScript Types)

```typescript
// src/types/index.ts

interface Roadmap {
  id: string;
  title: string;
  description: string;
  backgroundColor: string;
  createdAt: number;   // Unix ms
  updatedAt: number;   // Unix ms
}

interface RoadmapNode {
  id: string;
  roadmapId: string;
  text: string;
  shape: 'rect' | 'round' | 'circle' | 'diamond' | 'sticky' | 'tag' | 'hexagon'
       | 'pill' | 'parallelogram' | 'triangle-up' | 'triangle-down' | 'star'
       | 'cloud' | 'bookmark' | 'file' | 'capsule' | 'text';
  x: number;           // Canvas world position
  y: number;
  width: number;
  height: number;
  colorHex: string;    // Node fill color
  textColorHex: string;
  fontSize: number;    // px
  orderZ: number;      // Z-order (Date.now() at creation)
}

interface RoadmapConnection {
  id: string;
  roadmapId: string;
  fromNodeId: string;
  toNodeId: string;
  label: string;
  style: 'solid' | 'dashed' | 'arrow';
  color?: string;
}

interface DrawStroke {
  id: string;
  roadmapId: string;
  points: { x: number; y: number }[];  // World coordinates
  color: string;
  width: number;
}
```

---

## Zustand Store (useRoadmapStore)

**Store key:** `auralife-roadmaps` (localStorage)

```typescript
// src/store/useRoadmapStore.ts

// State
roadmaps: Roadmap[]
roadmapNodes: RoadmapNode[]
roadmapConnections: RoadmapConnection[]
drawStrokes: DrawStroke[]

// Roadmap actions
addRoadmap(r)       // id, createdAt, updatedAt auto-generate হয়
updateRoadmap(id, updates)
deleteRoadmap(id)   // সব nodes, connections, strokes-ও delete হয়

// Node actions
addNode(node)
updateNode(id, updates)
deleteNode(id)      // সংযুক্ত connections-ও delete হয়
deleteNodes(ids[])
moveNode(id, x, y)

// Connection actions
addConnection(conn)
updateConnection(id, updates)
deleteConnection(id)
deleteConnections(ids[])

// Draw stroke actions
addDrawStroke(stroke)
deleteDrawStroke(id)

// Selectors
getRoadmapById(id)
getNodesByRoadmapId(roadmapId)
getConnectionsByRoadmapId(roadmapId)
getDrawStrokesByRoadmapId(roadmapId)
```

---

## Canvas Component API

```typescript
// RoadmapCanvas props
interface Props {
  roadmapId: string;          // কোন roadmap-এর data render করবে
  tool: CanvasTool;           // Active tool
  drawColor: string;          // Pencil/shape color (hex)
  drawWidth: number;          // Pencil stroke width
  onSelectionChange?: (ids: string[]) => void;  // Selection callback
}

// Imperative handle (ref দিয়ে access)
interface RoadmapCanvasHandle {
  deleteSelected: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  fitToScreen: () => void;
  undo: () => void;
}

// Tool types
type CanvasTool =
  | 'select' | 'pan' | 'draw' | 'eraser'
  | 'sticky' | 'rect' | 'circle' | 'diamond'
  | 'text' | 'connect';
```

**ব্যবহারের উদাহরণ:**
```tsx
const canvasRef = useRef<RoadmapCanvasHandle>(null);
const [tool, setTool] = useState<CanvasTool>('select');
const [drawColor, setDrawColor] = useState('#A78BFA');
const [drawWidth, setDrawWidth] = useState(4);
const [selectedIds, setSelectedIds] = useState<string[]>([]);

<RoadmapCanvas
  ref={canvasRef}
  roadmapId={roadmapId}
  tool={tool}
  drawColor={drawColor}
  drawWidth={drawWidth}
  onSelectionChange={setSelectedIds}
/>
<CanvasToolbar
  roadmapId={roadmapId}
  tool={tool}
  onToolChange={setTool}
  drawColor={drawColor}
  onColorChange={setDrawColor}
  drawWidth={drawWidth}
  onWidthChange={setDrawWidth}
  onDeleteSelected={() => canvasRef.current?.deleteSelected()}
  onZoomIn={() => canvasRef.current?.zoomIn()}
  onZoomOut={() => canvasRef.current?.zoomOut()}
  onFitToScreen={() => canvasRef.current?.fitToScreen()}
  onUndo={() => canvasRef.current?.undo()}
  selectedCount={selectedIds.length}
  hideBackButton={false}  // Role page-এ true করো
/>
<NodePropertiesPanel
  selectedIds={selectedIds}
  roadmapId={roadmapId}
/>
```

---

## Role Page Canvas (বিশেষ ব্যবহার)

Role detail page (`/roles/[id]`) এ canvas ব্যবহার হয় একটু আলাদাভাবে:

```typescript
// প্রতিটি role-এর জন্য auto-create একটি dedicated roadmap
const canvasKey = `role-canvas-${roleId}`;
const existing = roadmaps.find(r => r.title === canvasKey);
if (existing) {
  setCanvasRoadmapId(existing.id);
} else {
  addRoadmap({
    title: canvasKey,
    description: `Canvas for role: ${role.name}`,
    backgroundColor: '#0D0D0F',
  });
}
```

**Roadmap list page থেকে filter করা হয়:**
```typescript
// src/app/roadmap/page.tsx
const userRoadmaps = roadmaps.filter(r => !r.title.startsWith('role-canvas-'));
```

---

## Rendering Architecture

Canvas **60fps** এ render হয় `requestAnimationFrame` loop দিয়ে:

```typescript
useEffect(() => {
  const loop = () => {
    render();
    animFrameRef.current = requestAnimationFrame(loop);
  };
  animFrameRef.current = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(animFrameRef.current);
}, [render]);
```

**Render order (প্রতি frame):**
1. Background clear (`#08080B`)
2. Dot grid
3. `ctx.save()` + translate/scale (pan + zoom apply)
4. Draw strokes (saved + active)
5. Connections (bezier curves + arrows)
6. Nodes (shapes + text)
7. Selection handles + anchor dots
8. `ctx.restore()`
9. Eraser cursor (screen space)
10. Selection box (screen space)

---

## Coordinate System

দুটি coordinate space আছে:

| Space | বিবরণ |
|---|---|
| **Screen space** | Browser pixel (0,0 = canvas top-left) |
| **World space** | Canvas logical coordinate (pan + scale দিয়ে transform) |

```typescript
// Screen → World
function screenToCanvas(sx, sy, pan, scale): Vec2 {
  return { x: (sx - pan.x) / scale, y: (sy - pan.y) / scale };
}

// Node positions store হয় world space-এ
// Rendering-এ ctx.translate(pan.x, pan.y); ctx.scale(scale, scale); apply হয়
```

---

## বর্তমান সীমাবদ্ধতা (Limitations)

| বিষয় | অবস্থা |
|---|---|
| Node undo | ❌ নেই (শুধু stroke undo আছে) |
| Connection undo | ❌ নেই |
| Export (PNG/SVG) | ❌ নেই |
| Import | ❌ নেই |
| Collaboration | ❌ নেই (client-only) |
| Node resize by drag | ❌ নেই (properties panel দিয়ে করতে হয়) |
| Connection label edit | ❌ নেই |
| Copy/Paste node | ❌ নেই |
| Layers | ❌ নেই |
| Image node | ❌ নেই |

---

## Sticky Note বিশেষ আচরণ

Sticky note তৈরি হলে বা empty sticky-তে click করলে **Shape Picker** popup দেখায়:

```typescript
// 16টি shape-এর grid দেখায়
const SHAPE_OPTIONS = [
  'rect','round','sticky','tag','hexagon','diamond','circle','pill',
  'parallelogram','triangle-up','triangle-down','star','cloud','bookmark','file','capsule'
];
```

Sticky note-এর রঙ random হয় এই palette থেকে:
```typescript
const STICKY_COLORS = [
  '#FFD166', '#06D6A0', '#118AB2', '#EF476F', '#8338EC',
  '#FFB703', '#00B4D8', '#7CFFB2', '#FF7AA2', '#B388FF',
  '#F72585', '#3A86FF',
];
```

---

## Text Contrast Auto-correction

Node-এ text save করার সময় background color-এর বিপরীতে text readable কিনা check হয়:

```typescript
function luminanceFromHex(hex: string): number {
  // sRGB luminance calculation (WCAG formula)
  const srgb = [r,g,b].map(c => c <= 0.03928 ? c/12.92 : Math.pow((c+0.055)/1.055, 2.4));
  return 0.2126*srgb[0] + 0.7152*srgb[1] + 0.0722*srgb[2];
}

function contrastRatio(hexA, hexB): number {
  const L1 = Math.max(la, lb), L2 = Math.min(la, lb);
  return (L1 + 0.05) / (L2 + 0.05);
}

// Contrast ratio < 1.5 হলে auto-correct
if (contrastRatio(node.colorHex, textColor) < 1.5) {
  textColor = getReadableTextColor(node.colorHex); // '#FFFFFF' বা '#1A1A1A'
}
```
