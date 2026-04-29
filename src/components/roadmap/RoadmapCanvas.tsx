'use client';

import { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { useRoadmapStore } from '@/store/useRoadmapStore';
import { RoadmapNode } from '@/types';

export type CanvasTool =
  | 'select' | 'pan' | 'draw' | 'eraser'
  | 'sticky' | 'rect' | 'round' | 'circle' | 'diamond' | 'text'
  | 'hexagon' | 'pill' | 'parallelogram' | 'triangle-up' | 'triangle-down'
  | 'star' | 'cloud' | 'tag' | 'capsule' | 'arrow-right' | 'arrow-left'
  | 'arrow-up' | 'arrow-down' | 'heart' | 'connect';

interface ShapePickerPopupProps {
  nodeId: string;
  nodePos: { x: number; y: number };
  pickerNode: RoadmapNode | null | undefined;
  scale: number;
  containerRef: React.RefObject<HTMLDivElement>;
  onShapeSelect: (shape: RoadmapNode['shape']) => void;
  onClose: () => void;
  SHAPE_OPTIONS: RoadmapNode['shape'][];
  SHAPE_META: Record<string, { label: string; desc: string }>;
  renderShapePreview: (shape: string) => React.ReactNode;
}

function ShapePickerPopup({
  nodeId, nodePos, pickerNode, scale, containerRef, onShapeSelect, onClose,
  SHAPE_OPTIONS, SHAPE_META, renderShapePreview
}: ShapePickerPopupProps) {
  const [position, setPosition] = useState({ x: 0, y: 0, placement: 'bottom' as 'top' | 'bottom' });
  const [isMobile, setIsMobile] = useState(false);

  // Early return if no picker node
  if (!pickerNode) return null;

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 400);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!containerRef.current || !pickerNode) return;

    const container = containerRef.current;
    const containerRect = container.getBoundingClientRect();

    // Popup dimensions (approximate) - calculated for 21 shapes with no scroll
    const popupWidth = isMobile ? 280 : 320;
    const popupHeight = isMobile ? 320 : 360; // Reduced height to fit exactly
    const margin = 16;

    // Node center position in screen coordinates
    const nodeCenterX = nodePos.x + (pickerNode.width * scale) / 2;
    const nodeCenterY = nodePos.y + (pickerNode.height * scale) / 2;

    // Calculate optimal position
    let x = nodeCenterX;
    let y = nodePos.y;
    let placement: 'top' | 'bottom' = 'bottom';

    // Horizontal centering with bounds check
    x = Math.max(margin, Math.min(x, containerRect.width - popupWidth - margin));

    // Vertical placement logic
    const spaceBelow = containerRect.height - (nodePos.y + pickerNode.height * scale);
    const spaceAbove = nodePos.y;

    if (spaceBelow >= popupHeight + margin) {
      // Place below node
      placement = 'bottom';
      y = nodePos.y + pickerNode.height * scale + 12;
    } else if (spaceAbove >= popupHeight + margin) {
      // Place above node
      placement = 'top';
      y = nodePos.y - popupHeight - 12;
    } else {
      // Not enough space above or below, place in center
      placement = 'bottom';
      y = Math.max(margin, Math.min(
        containerRect.height / 2 - popupHeight / 2,
        containerRect.height - popupHeight - margin
      ));
    }

    setPosition({ x, y, placement });
  }, [nodePos, pickerNode, scale, containerRef, isMobile]);

  return (
    <div
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        zIndex: 70,
        pointerEvents: 'auto',
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Backdrop overlay for closing */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
        }}
        onClick={onClose}
      />

      <div
        className="backdrop-blur-sm"
        style={{
          backdropFilter: 'blur(32px) saturate(160%)',
          WebkitBackdropFilter: 'blur(32px) saturate(160%)',
          background: 'linear-gradient(180deg, rgba(8,8,10,0.92), rgba(8,8,10,0.85))',
          borderRadius: 16,
          padding: 16,
          boxShadow: '0 20px 60px rgba(2,6,23,0.9), 0 0 0 1px rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.1)',
          width: isMobile ? 280 : 320,
          maxWidth: 'calc(100vw - 32px)',
          maxHeight: 'none', // Remove max height constraint
          overflow: 'visible', // Remove scroll bars completely
          animation: 'fadeInScale 0.2s ease-out',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-medium text-white/90">Choose Shape</div>
          <button
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center rounded-md text-white/40 hover:text-white/80 hover:bg-white/10 transition-colors"
          >
            ×
          </button>
        </div>

        {/* Shape grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)', // Always 4 columns for both mobile and desktop
            gap: isMobile ? 3 : 4, // Reduced gap for tighter layout
          }}
        >
          {SHAPE_OPTIONS.map((s) => {
            const meta = SHAPE_META[s] || { label: s, desc: '' };
            return (
              <button
                key={s}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => onShapeSelect(s)}
                title={`${meta.label}: ${meta.desc}`}
                className="flex flex-col items-center justify-center gap-0.5 rounded-lg p-1 transition-all hover:bg-white/10 active:scale-95"
                style={{
                  minHeight: isMobile ? 44 : 48, // Reduced height
                  color: 'rgba(255,255,255,0.95)',
                }}
              >
                <div style={{
                  width: isMobile ? 28 : 32, // Reduced icon size
                  height: isMobile ? 18 : 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 0,
                }}>
                  {renderShapePreview(s)}
                </div>
                <div style={{
                  fontSize: isMobile ? 8 : 9, // Reduced font size
                  color: 'rgba(255,255,255,0.85)',
                  fontWeight: 500,
                  textAlign: 'center',
                  lineHeight: 1.1,
                }}>{meta.label}</div>
              </button>
            );
          })}
        </div>

        {/* Arrow pointer */}
        {position.placement === 'bottom' && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              top: -8,
              width: 16,
              height: 8,
              clipPath: 'polygon(50% 0, 0 100%, 100% 100%)',
              background: 'rgba(8,8,10,0.92)',
              filter: 'drop-shadow(0 -2px 4px rgba(0,0,0,0.3))',
            }}
          />
        )}
        {position.placement === 'top' && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              bottom: -8,
              width: 16,
              height: 8,
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              background: 'rgba(8,8,10,0.92)',
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
            }}
          />
        )}
      </div>
    </div>
  );
}

interface Props {
  roadmapId: string;
  tool: CanvasTool;
  drawColor: string;
  drawWidth: number;
  onSelectionChange?: (ids: string[]) => void;
}

interface Vec2 { x: number; y: number; }

function hexToRgba(hex: string, alpha: number) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function screenToCanvas(sx: number, sy: number, pan: Vec2, scale: number): Vec2 {
  return { x: (sx - pan.x) / scale, y: (sy - pan.y) / scale };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function hitTestNode(node: RoadmapNode, mx: number, my: number, pan: Vec2, scale: number): boolean {
  const nx = node.x * scale + pan.x, ny = node.y * scale + pan.y;
  const nw = node.width * scale, nh = node.height * scale;
  if (node.shape === 'circle') {
    const cx = nx + nw / 2, cy = ny + nh / 2, r = Math.min(nw, nh) / 2;
    return (mx - cx) ** 2 + (my - cy) ** 2 <= r ** 2;
  }
  if (node.shape === 'diamond') {
    const cx = nx + nw / 2, cy = ny + nh / 2;
    return Math.abs(mx - cx) / (nw / 2) + Math.abs(my - cy) / (nh / 2) <= 1;
  }
  return mx >= nx && mx <= nx + nw && my >= ny && my <= ny + nh;
}

// Point-to-segment distance for eraser
function pointSegDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax, dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

// Measure multi-line text block given font size (px) and a wrap width (px).
function measureTextBlock(text: string, fontSizePx: number, maxWidthPx: number, fontFamily = '-apple-system,BlinkMacSystemFont,Inter,sans-serif') {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  ctx.font = `${fontSizePx}px ${fontFamily}`;
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];
  let maxW = 0;
  for (let p = 0; p < paragraphs.length; p++) {
    const para = paragraphs[p];
    if (para.trim() === '') { lines.push(''); continue; }
    const words = para.split(' ');
    let cur = '';
    for (const word of words) {
      const test = cur ? cur + ' ' + word : word;
      const testW = ctx.measureText(test).width;
      if (testW <= maxWidthPx) cur = test;
      else {
        if (cur) { lines.push(cur); maxW = Math.max(maxW, ctx.measureText(cur).width); cur = word; }
        else {
          let part = '';
          for (const ch of word) {
            const t2 = part + ch;
            if (ctx.measureText(t2).width <= maxWidthPx) part = t2;
            else { if (part) { lines.push(part); maxW = Math.max(maxW, ctx.measureText(part).width); } part = ch; }
          }
          if (part) cur = part;
        }
      }
    }
    if (cur) { lines.push(cur); maxW = Math.max(maxW, ctx.measureText(cur).width); }
    if (p !== paragraphs.length - 1) lines.push('');
  }
  const lineHeight = fontSizePx * 1.5; // Match editor line height
  const height = Math.max(0, lines.length) * lineHeight;
  const width = Math.max(0, maxW, ...lines.map(l => ctx.measureText(l).width));
  return { width, height, lines, lineHeight };
}

function hexToRgb(hex: string) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  return { r, g, b };
}
function luminanceFromHex(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const srgb = [r, g, b].map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}
function contrastRatio(hexA: string, hexB: string) {
  const la = luminanceFromHex(hexA);
  const lb = luminanceFromHex(hexB);
  const L1 = Math.max(la, lb), L2 = Math.min(la, lb);
  return (L1 + 0.05) / (L2 + 0.05);
}
function getReadableTextColor(bgHex: string) {
  return luminanceFromHex(bgHex) < 0.5 ? '#FFFFFF' : '#1A1A1A';
}

export interface RoadmapCanvasHandle {
  deleteSelected: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  fitToScreen: () => void;
  undo: () => void;
}

const STICKY_COLORS = [
  '#FFD166', // warm yellow
  '#06D6A0', // mint
  '#118AB2', // sky blue
  '#EF476F', // vivid pink
  '#8338EC', // purple
  '#FFB703', // amber
  '#00B4D8', // bright teal
  '#7CFFB2', // pale green
  '#FF7AA2', // coral
  '#B388FF', // light violet
  '#F72585', // magenta
  '#3A86FF', // blue
];

export const RoadmapCanvas = forwardRef<RoadmapCanvasHandle, Props>(
  ({ roadmapId, tool, drawColor, drawWidth, onSelectionChange }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const animFrameRef = useRef<number>(0);

    const [pan, setPan] = useState<Vec2>({ x: 80, y: 60 });
    const [scale, setScale] = useState(1);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [connectFrom, setConnectFrom] = useState<string | null>(null);
    const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
    const [editingText, setEditingText] = useState('');
    const [editOrigText, setEditOrigText] = useState('');
    const [editPos, setEditPos] = useState<Vec2>({ x: 0, y: 0 });
    const [editSize, setEditSize] = useState({ w: 0, h: 0 });
    const [editFontSize, setEditFontSize] = useState(14);
    const [editTextColor, setEditTextColor] = useState('#E2E8F0');
    const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
    const [shapePickerNodeId, setShapePickerNodeId] = useState<string | null>(null);
    const [shapePickerPos, setShapePickerPos] = useState<Vec2 | null>(null);
    const SHAPE_OPTIONS: RoadmapNode['shape'][] = [
      'rect', 'round', 'sticky', 'tag', 'hexagon', 'diamond', 'circle', 'pill', 'parallelogram', 'triangle-up', 'triangle-down', 'star', 'cloud', 'bookmark', 'file', 'capsule', 'arrow-right', 'arrow-left', 'arrow-up', 'arrow-down', 'heart'
    ];
    const SHAPE_META: Record<string, { label: string; desc: string }> = {
      rect: { label: 'Rectangle', desc: 'Standard rectangular node' },
      round: { label: 'Rounded', desc: 'Rectangle with rounded corners' },
      sticky: { label: 'Sticky', desc: 'Sticky-note style' },
      tag: { label: 'Tag', desc: 'Small tag shape' },
      hexagon: { label: 'Hexagon', desc: 'Six-sided shape' },
      diamond: { label: 'Diamond', desc: 'Diamond / rhombus' },
      circle: { label: 'Circle', desc: 'Circular node' },
      pill: { label: 'Pill', desc: 'Pill / capsule' },
      parallelogram: { label: 'Parallelogram', desc: 'Slanted rectangle' },
      'triangle-up': { label: 'Triangle Up', desc: 'Upward triangle' },
      'triangle-down': { label: 'Triangle Down', desc: 'Downward triangle' },
      star: { label: 'Star', desc: 'Star icon' },
      cloud: { label: 'Cloud', desc: 'Cloud-shaped' },
      bookmark: { label: 'Bookmark', desc: 'Bookmark tab' },
      file: { label: 'File', desc: 'File/document shape' },
      capsule: { label: 'Capsule', desc: 'Capsule rounded shape' },
      text: { label: 'Text', desc: 'Plain text box' },
      'arrow-right': { label: 'Arrow Right', desc: 'Right pointing arrow' },
      'arrow-left': { label: 'Arrow Left', desc: 'Left pointing arrow' },
      'arrow-up': { label: 'Arrow Up', desc: 'Upward pointing arrow' },
      'arrow-down': { label: 'Arrow Down', desc: 'Downward pointing arrow' },
      heart: { label: 'Heart', desc: 'Heart shape' },
    };

    const renderShapePreview = (shape: string) => {
      const baseFill = 'rgba(255,255,255,0.92)';
      const small = { width: 40, height: 24 }; // Reduced SVG size
      switch (shape) {
        case 'rect':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <rect x="5" y="5" width="30" height="14" rx="2" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'round':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <rect x="5" y="5" width="30" height="14" rx="7" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'circle':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <circle cx="20" cy="12" r="8" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'diamond':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <polygon points="20,4 34,12 20,20 6,12" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'pill':
        case 'capsule':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <rect x="5" y="7" width="30" height="10" rx="16" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'parallelogram':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <polygon points="10,5 36,5 30,19 4,19" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'triangle-up':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <polygon points="20,5 33,19 7,19" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'triangle-down':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <polygon points="7,5 33,5 20,19" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'hexagon':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <polygon points="13,5 27,5 33,12 27,19 13,19 7,12" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'arrow-right':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <polygon points="6,9 26,9 26,5 35,12 26,19 26,15 6,15" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'arrow-left':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <polygon points="34,9 14,9 14,5 5,12 14,19 14,15 34,15" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'arrow-up':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <polygon points="17,18 17,10 13,10 20,3 27,10 23,10 23,18" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'arrow-down':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <polygon points="17,6 17,14 13,14 20,21 27,14 23,14 23,6" fill={baseFill} opacity="0.14" />
            </svg>
          );
        case 'heart':
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <path d="M20,19 C20,19 7,11 7,7 C7,5 8.5,3 11,3 C13.5,3 15,5 20,7 C25,5 26.5,3 29,3 C31.5,3 33,5 33,7 C33,11 20,19 20,19 Z" fill={baseFill} opacity="0.14" />
            </svg>
          );
        default:
          return (
            <svg width={small.width} height={small.height} viewBox="0 0 40 24" fill="none">
              <rect x="6" y="6" width="28" height="12" rx="3" fill={baseFill} opacity="0.12" />
            </svg>
          );
      }
    };
    const [localDrawWidth, setLocalDrawWidth] = useState<number>(drawWidth);
    const [localEraserSize, setLocalEraserSize] = useState<number>(Math.max(6, drawWidth * 3));

    const panRef = useRef(pan);
    const scaleRef = useRef(scale);
    const pointerActiveRef = useRef(false);
    const touchPointsRef = useRef<Map<number, Vec2>>(new Map());
    const pinchRef = useRef<{ active: boolean; startDist: number; startScale: number; center: Vec2 } | null>(null);
    const toolRef = useRef(tool);
    const drawColorRef = useRef(drawColor);
    const drawWidthRef = useRef(drawWidth);
    const selectedIdsRef = useRef(selectedIds);
    const connectFromRef = useRef(connectFrom);
    const editingRef = useRef(editingNodeId);
    const hoveredRef = useRef<string | null>(hoveredNodeId);
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    panRef.current = pan;
    scaleRef.current = scale;
    toolRef.current = tool;
    drawColorRef.current = drawColor;
    drawWidthRef.current = drawWidth;
    selectedIdsRef.current = selectedIds;
    connectFromRef.current = connectFrom;
    editingRef.current = editingNodeId;
    hoveredRef.current = hoveredNodeId;

    const dragState = useRef<{
      active: boolean; type: 'node' | 'pan' | 'select' | 'draw' | 'erase' | 'resize';
      startMouse: Vec2; startPan?: Vec2;
      nodeId?: string; nodeStartPos?: Vec2;
      selectBox?: { x1: number; y1: number; x2: number; y2: number };
      currentStroke?: Vec2[];
      eraserPos?: Vec2;
      resizeHandle?: 'nw' | 'ne' | 'sw' | 'se'; // northwest, northeast, southwest, southeast
      nodeStartSize?: { w: number; h: number };
    }>({ active: false, type: 'pan', startMouse: { x: 0, y: 0 } });

    const { addNode, updateNode, deleteNodes, addConnection, deleteConnections, addDrawStroke, deleteDrawStroke } = useRoadmapStore();

    useImperativeHandle(ref, () => ({
      deleteSelected: () => {
        const ids = Array.from(selectedIdsRef.current);
        if (!ids.length) return;
        deleteNodes(ids);
        const connIds = useRoadmapStore.getState().getConnectionsByRoadmapId(roadmapId)
          .filter(c => ids.includes(c.fromNodeId) || ids.includes(c.toNodeId)).map(c => c.id);
        if (connIds.length) deleteConnections(connIds);
        setSelectedIds(new Set()); onSelectionChange?.([]);
      },
      zoomIn: () => setScale(s => Math.min(s * 1.25, 4)),
      zoomOut: () => setScale(s => Math.max(s / 1.25, 0.15)),
      fitToScreen: () => { setPan({ x: 80, y: 60 }); setScale(1); },
      undo: () => {
        const strokes = useRoadmapStore.getState().getDrawStrokesByRoadmapId(roadmapId);
        if (strokes.length) deleteDrawStroke(strokes[strokes.length - 1].id);
      },
    }));

    // ── RENDER ────────────────────────────────────────────────────────────
    const render = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const W = canvas.width, H = canvas.height;
      const p = panRef.current, s = scaleRef.current;
      const sel = selectedIdsRef.current;
      const cfrom = connectFromRef.current;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#08080B';
      ctx.fillRect(0, 0, W, H);

      // Premium dot grid
      const STEP = 24 * s;
      const ox = ((p.x % STEP) + STEP) % STEP;
      const oy = ((p.y % STEP) + STEP) % STEP;
      for (let xi = 0; xi * STEP < W + STEP * 2; xi++) {
        for (let yi = 0; yi * STEP < H + STEP * 2; yi++) {
          const sx = ox + (xi - 1) * STEP, sy = oy + (yi - 1) * STEP;
          const isMajor = (Math.round((sx - ox) / STEP) % 5 === 0) && (Math.round((sy - oy) / STEP) % 5 === 0);
          ctx.beginPath();
          ctx.arc(sx, sy, isMajor ? 1.8 : 0.9, 0, Math.PI * 2);
          ctx.fillStyle = isMajor ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)';
          ctx.fill();
        }
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(s, s);

      // Draw strokes
      const storeStrokes = useRoadmapStore.getState().getDrawStrokesByRoadmapId(roadmapId);
      for (const stroke of storeStrokes) {
        if (stroke.points.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          const mid = { x: (stroke.points[i - 1].x + stroke.points[i].x) / 2, y: (stroke.points[i - 1].y + stroke.points[i].y) / 2 };
          ctx.quadraticCurveTo(stroke.points[i - 1].x, stroke.points[i - 1].y, mid.x, mid.y);
        }
        ctx.strokeStyle = stroke.color; ctx.lineWidth = stroke.width;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.stroke();
      }

      // Active stroke
      const ds = dragState.current;
      if (ds.active && ds.type === 'draw' && ds.currentStroke && ds.currentStroke.length > 1) {
        ctx.beginPath();
        ctx.moveTo(ds.currentStroke[0].x, ds.currentStroke[0].y);
        for (let i = 1; i < ds.currentStroke.length; i++) {
          const mid = { x: (ds.currentStroke[i - 1].x + ds.currentStroke[i].x) / 2, y: (ds.currentStroke[i - 1].y + ds.currentStroke[i].y) / 2 };
          ctx.quadraticCurveTo(ds.currentStroke[i - 1].x, ds.currentStroke[i - 1].y, mid.x, mid.y);
        }
        ctx.strokeStyle = drawColorRef.current; ctx.lineWidth = localDrawWidth;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.stroke();
      }

      // Connections
      const allNodes = useRoadmapStore.getState().getNodesByRoadmapId(roadmapId);
      const allConns = useRoadmapStore.getState().getConnectionsByRoadmapId(roadmapId);

      for (const conn of allConns) {
        const fn = allNodes.find(n => n.id === conn.fromNodeId);
        const tn = allNodes.find(n => n.id === conn.toNodeId);
        if (!fn || !tn) continue;
        const fc = { x: fn.x + fn.width / 2, y: fn.y + fn.height / 2 };
        const tc = { x: tn.x + tn.width / 2, y: tn.y + tn.height / 2 };
        const dx = tc.x - fc.x, dy = tc.y - fc.y;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist, ny = dx / dist; // perpendicular
        const curvature = Math.min(140, dist * 0.22);
        const cp1 = { x: fc.x + dx * 0.25 + nx * curvature, y: fc.y + dy * 0.25 + ny * curvature };
        const cp2 = { x: fc.x + dx * 0.75 + nx * curvature, y: fc.y + dy * 0.75 + ny * curvature };

        // gradient stroke between node colors
        const grad = ctx.createLinearGradient(fc.x, fc.y, tc.x, tc.y);
        grad.addColorStop(0, fn.colorHex || '#A78BFA');
        grad.addColorStop(1, tn.colorHex || '#A78BFA');

        ctx.lineWidth = 3;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        conn.style === 'dashed' ? ctx.setLineDash([10, 6]) : ctx.setLineDash([]);
        ctx.shadowColor = 'rgba(0,0,0,0.24)'; ctx.shadowBlur = 10;
        ctx.strokeStyle = grad; ctx.fillStyle = grad;

        ctx.beginPath(); ctx.moveTo(fc.x, fc.y);
        ctx.bezierCurveTo(cp1.x, cp1.y, cp2.x, cp2.y, tc.x, tc.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;

        // arrow head
        const angle = Math.atan2(tc.y - cp2.y, tc.x - cp2.x);
        const aSize = 10;
        ctx.beginPath(); ctx.moveTo(tc.x, tc.y);
        ctx.lineTo(tc.x - aSize * Math.cos(angle - Math.PI / 6), tc.y - aSize * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(tc.x - aSize * Math.cos(angle + Math.PI / 6), tc.y - aSize * Math.sin(angle + Math.PI / 6));
        ctx.closePath(); ctx.fillStyle = tn.colorHex || '#A78BFA'; ctx.fill();

        if (conn.label) {
          const mx = (fc.x + tc.x) / 2, my = (fc.y + tc.y) / 2;
          ctx.fillStyle = 'rgba(0,0,0,0.7)';
          const lw = ctx.measureText(conn.label).width + 10;
          roundRect(ctx, mx - lw / 2, my - 9, lw, 18, 4); ctx.fill();
          ctx.fillStyle = '#E2E8F0'; ctx.font = `11px -apple-system,sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(conn.label, mx, my);
        }
      }

      // Nodes
      for (const node of allNodes) {
        const { x, y, width: w, height: h, shape, colorHex, textColorHex, fontSize, text } = node;
        const isSelected = sel.has(node.id);
        const isCFrom = cfrom === node.id;

        ctx.shadowBlur = 0;
        if (isSelected) { ctx.shadowColor = hexToRgba(colorHex, 0.5); ctx.shadowBlur = 18 / s; }

        ctx.fillStyle = colorHex;
        ctx.strokeStyle = isCFrom ? '#60A5FA' : '#FFFFFF';
        ctx.lineWidth = 2 / s;

        if (shape === 'circle') {
          const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) / 2;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
          if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'hexagon') {
          const cx = x + w / 2, cy = y + h / 2;
          const r = Math.min(w, h) / 2;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) { const ang = Math.PI / 3 * i - Math.PI / 6; const px = cx + Math.cos(ang) * r; const py = cy + Math.sin(ang) * r; i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); }
          ctx.closePath(); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'diamond') {
          const cx = x + w / 2, cy = y + h / 2;
          ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(x + w, cy);
          ctx.lineTo(cx, y + h); ctx.lineTo(x, cy); ctx.closePath(); ctx.fill();
          if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'pill') {
          const r2 = Math.min(h / 2, 9999);
          ctx.beginPath(); roundRect(ctx, x, y, w, h, r2); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'parallelogram') {
          const offset = Math.min(24, w * 0.25);
          ctx.beginPath(); ctx.moveTo(x + offset, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - offset, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'tag' || shape === 'bookmark' || shape === 'file') {
          const notch = Math.min(20, w * 0.22);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w - notch, y); ctx.lineTo(x + w, y + h / 2); ctx.lineTo(x + w - notch, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'triangle-up' || shape === 'triangle-down') {
          ctx.beginPath(); if (shape === 'triangle-up') { ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); } else { ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w / 2, y + h); } ctx.closePath(); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'round') {
          roundRect(ctx, x, y, w, h, Math.min(14, w / 5, h / 5)); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'sticky') {
          const fold = 16;
          ctx.beginPath();
          ctx.moveTo(x, y); ctx.lineTo(x + w - fold, y); ctx.lineTo(x + w, y + fold);
          ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = hexToRgba(colorHex, 0.55);
          ctx.beginPath(); ctx.moveTo(x + w - fold, y); ctx.lineTo(x + w, y + fold); ctx.lineTo(x + w - fold, y + fold); ctx.closePath(); ctx.fill();
          if (isSelected) { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5 / s; ctx.stroke(); }
        } else if (shape === 'star') {
          const cx = x + w / 2, cy = y + h / 2;
          const R = Math.min(w, h) * 0.45;
          const r2 = R * 0.45;
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const ang = -Math.PI / 2 + i * (Math.PI * 2 / 10);
            const rad = (i % 2 === 0) ? R : r2;
            const px = cx + Math.cos(ang) * rad;
            const py = cy + Math.sin(ang) * rad;
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          }
          ctx.closePath(); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'cloud') {
          const r = Math.min(w, h) * 0.18;
          const cyc = y + h * 0.42;
          const cx1 = x + w * 0.22, cx2 = x + w * 0.4, cx3 = x + w * 0.6, cx4 = x + w * 0.78;
          ctx.beginPath();
          ctx.moveTo(cx1 + r, cyc);
          ctx.arc(cx1, cyc, r, 0, Math.PI * 2);
          ctx.moveTo(cx2 + r, cyc - r * 0.4);
          ctx.arc(cx2, cyc - r * 0.4, r * 1.02, 0, Math.PI * 2);
          ctx.moveTo(cx3 + r, cyc);
          ctx.arc(cx3, cyc, r, 0, Math.PI * 2);
          ctx.moveTo(cx4 + r, cyc);
          ctx.arc(cx4, cyc, r * 0.9, 0, Math.PI * 2);
          // base rounded rectangle
          roundRect(ctx, x + w * 0.12, y + h * 0.52, w * 0.76, h * 0.36, Math.min(14, w * 0.08));
          ctx.closePath(); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'arrow-right') {
          const arrowH = h * 0.6; // arrow body height
          const arrowY = y + (h - arrowH) / 2;
          const headW = w * 0.25; // arrow head width
          ctx.beginPath();
          ctx.moveTo(x, arrowY);
          ctx.lineTo(x + w - headW, arrowY);
          ctx.lineTo(x + w - headW, y);
          ctx.lineTo(x + w, y + h / 2);
          ctx.lineTo(x + w - headW, y + h);
          ctx.lineTo(x + w - headW, arrowY + arrowH);
          ctx.lineTo(x, arrowY + arrowH);
          ctx.closePath(); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'arrow-left') {
          const arrowH = h * 0.6;
          const arrowY = y + (h - arrowH) / 2;
          const headW = w * 0.25;
          ctx.beginPath();
          ctx.moveTo(x + w, arrowY);
          ctx.lineTo(x + headW, arrowY);
          ctx.lineTo(x + headW, y);
          ctx.lineTo(x, y + h / 2);
          ctx.lineTo(x + headW, y + h);
          ctx.lineTo(x + headW, arrowY + arrowH);
          ctx.lineTo(x + w, arrowY + arrowH);
          ctx.closePath(); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'arrow-up') {
          const arrowW = w * 0.6;
          const arrowX = x + (w - arrowW) / 2;
          const headH = h * 0.25;
          ctx.beginPath();
          ctx.moveTo(arrowX, y + h);
          ctx.lineTo(arrowX, y + headH);
          ctx.lineTo(x, y + headH);
          ctx.lineTo(x + w / 2, y);
          ctx.lineTo(x + w, y + headH);
          ctx.lineTo(arrowX + arrowW, y + headH);
          ctx.lineTo(arrowX + arrowW, y + h);
          ctx.closePath(); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'arrow-down') {
          const arrowW = w * 0.6;
          const arrowX = x + (w - arrowW) / 2;
          const headH = h * 0.25;
          ctx.beginPath();
          ctx.moveTo(arrowX, y);
          ctx.lineTo(arrowX, y + h - headH);
          ctx.lineTo(x, y + h - headH);
          ctx.lineTo(x + w / 2, y + h);
          ctx.lineTo(x + w, y + h - headH);
          ctx.lineTo(arrowX + arrowW, y + h - headH);
          ctx.lineTo(arrowX + arrowW, y);
          ctx.closePath(); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'heart') {
          const cx = x + w / 2, cy = y + h / 2;
          const heartW = w * 0.8, heartH = h * 0.7;
          const leftCx = cx - heartW / 4, rightCx = cx + heartW / 4;
          const topCy = cy - heartH / 4;
          const bottomY = cy + heartH / 2;
          ctx.beginPath();
          // Left heart lobe
          ctx.arc(leftCx, topCy, heartW / 4, 0, Math.PI, true);
          // Right heart lobe  
          ctx.arc(rightCx, topCy, heartW / 4, 0, Math.PI, true);
          // Bottom point
          ctx.lineTo(cx, bottomY);
          ctx.closePath(); ctx.fill(); if (isSelected || isCFrom) ctx.stroke();
        } else if (shape === 'text') {
          if (isSelected) {
            ctx.fillStyle = 'rgba(255,255,255,0.06)';
            roundRect(ctx, x, y, w, h, 4); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1 / s; ctx.stroke();
          }
        } else {
          roundRect(ctx, x, y, w, h, Math.min(10, w / 5, h / 5)); ctx.fill();
          if (isSelected || isCFrom) ctx.stroke();
        }

        ctx.shadowBlur = 0;

        // Always render text for non-editing nodes, but for editing nodes, only render the shape (not the text)
        const isCurrentlyEditing = editingRef.current === node.id;

        if (!isCurrentlyEditing && text && shape !== 'text') {
          // Apply text formatting
          const fontWeight = node.fontWeight || 'normal';
          const fontStyle = node.fontStyle || 'normal';
          const textAlign = node.textAlign || 'center';
          const verticalAlign = node.verticalAlign || 'middle';
          
          // Save context and apply clipping to node bounds
          ctx.save();
          ctx.beginPath();
          if (shape === 'circle') {
            const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) / 2;
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
          } else if (shape === 'diamond') {
            const cx = x + w / 2, cy = y + h / 2;
            ctx.moveTo(cx, y);
            ctx.lineTo(x + w, cy);
            ctx.lineTo(cx, y + h);
            ctx.lineTo(x, cy);
            ctx.closePath();
          } else if (shape === 'round' || shape === 'pill') {
            const r2 = shape === 'pill' ? Math.min(h / 2, 9999) : Math.min(14, w / 5, h / 5);
            roundRect(ctx, x, y, w, h, r2);
          } else {
            // Default rectangular clipping
            ctx.rect(x, y, w, h);
          }
          ctx.clip();
          
          ctx.fillStyle = textColorHex;
          ctx.font = `${fontStyle} ${fontWeight === 'bold' ? 'bold' : 'normal'} ${fontSize}px -apple-system,BlinkMacSystemFont,"Inter",sans-serif`;
          ctx.textAlign = textAlign as CanvasTextAlign;
          ctx.textBaseline = 'middle';
          const maxW = Math.max(40, w - 16);
          const lh = fontSize * 1.5; // Match editor line height

          // Apply text transform
          let displayText = text;
          if (node.textTransform === 'uppercase') displayText = text.toUpperCase();
          else if (node.textTransform === 'lowercase') displayText = text.toLowerCase();
          else if (node.textTransform === 'capitalize') {
            displayText = text.split(' ').map(word => 
              word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            ).join(' ');
          }

          // Respect explicit newlines while still wrapping long paragraphs
          const paragraphs = displayText.split(/\r?\n/);
          const lines: string[] = [];
          for (let pi = 0; pi < paragraphs.length; pi++) {
            const para = paragraphs[pi];
            if (para.trim() === '') {
              // preserve blank line
              lines.push('');
              continue;
            }
            const words = para.split(' ');
            let cur = '';
            for (const word of words) {
              const test = cur ? cur + ' ' + word : word;
              const testW = ctx.measureText(test).width;
              if (testW <= maxW) {
                cur = test;
              } else {
                if (cur) {
                  lines.push(cur);
                  cur = word;
                } else {
                  // single long word — break by characters
                  let part = '';
                  for (const ch of word) {
                    const t2 = part + ch;
                    if (ctx.measureText(t2).width <= maxW) part = t2;
                    else { if (part) lines.push(part); part = ch; }
                  }
                  if (part) cur = part;
                }
              }
            }
            if (cur) lines.push(cur);
            // add explicit paragraph break as empty line (if not last)
            if (pi !== paragraphs.length - 1) lines.push('');
          }

          const totalH = lines.length * lh;
          
          // Calculate vertical position based on alignment
          let startY: number;
          if (verticalAlign === 'top') {
            startY = y + lh / 2 + 8;
          } else if (verticalAlign === 'bottom') {
            startY = y + h - totalH + lh / 2 - 8;
          } else {
            startY = y + h / 2 - totalH / 2 + lh / 2;
          }
          
          // Calculate horizontal position based on alignment
          const getTextX = () => {
            if (textAlign === 'left') return x + 8;
            if (textAlign === 'right') return x + w - 8;
            return x + w / 2;
          };
          
          const textX = getTextX();
          
          // Only render lines that are within the node bounds
          lines.forEach((ln, i) => {
            const lineY = startY + i * lh;
            // Check if line is within vertical bounds
            if (lineY >= y && lineY <= y + h) {
              ctx.fillText(ln, textX, lineY, maxW);
              
              // Apply text decoration
              if (node.textDecoration === 'underline' || node.textDecoration === 'line-through') {
                const metrics = ctx.measureText(ln);
                const lineWidth = metrics.width;
                let lineX = textX;
                if (textAlign === 'center') lineX = textX - lineWidth / 2;
                else if (textAlign === 'right') lineX = textX - lineWidth;
                
                ctx.beginPath();
                const decorationY = node.textDecoration === 'underline' 
                  ? lineY + fontSize * 0.15 
                  : lineY;
                ctx.moveTo(lineX, decorationY);
                ctx.lineTo(lineX + lineWidth, decorationY);
                ctx.strokeStyle = textColorHex;
                ctx.lineWidth = Math.max(1, fontSize * 0.08);
                ctx.stroke();
              }
            }
          });
          
          ctx.restore(); // Restore context after clipping
        } else if (!isCurrentlyEditing && text && shape === 'text') {
          // Apply text formatting for text nodes
          const fontWeight = node.fontWeight || 'normal';
          const fontStyle = node.fontStyle || 'normal';
          const textAlign = node.textAlign || 'left';
          const verticalAlign = node.verticalAlign || 'middle';
          
          // Save context and apply clipping for text nodes
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, h);
          ctx.clip();
          
          ctx.fillStyle = colorHex;
          ctx.font = `${fontStyle} ${fontWeight === 'bold' ? 'bold' : 'normal'} ${fontSize}px -apple-system,BlinkMacSystemFont,"Inter",sans-serif`;
          ctx.textAlign = textAlign as CanvasTextAlign;
          ctx.textBaseline = 'middle';
          const maxW = Math.max(40, w - 12);
          const lh = fontSize * 1.5; // Match editor line height
          
          // Apply text transform
          let displayText = text;
          if (node.textTransform === 'uppercase') displayText = text.toUpperCase();
          else if (node.textTransform === 'lowercase') displayText = text.toLowerCase();
          else if (node.textTransform === 'capitalize') {
            displayText = text.split(' ').map(word => 
              word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            ).join(' ');
          }
          
          const paragraphs = displayText.split(/\r?\n/);
          const lines: string[] = [];
          for (let pi = 0; pi < paragraphs.length; pi++) {
            const para = paragraphs[pi];
            if (para.trim() === '') { lines.push(''); continue; }
            const words = para.split(' ');
            let cur = '';
            for (const word of words) {
              const test = cur ? cur + ' ' + word : word;
              const testW = ctx.measureText(test).width;
              if (testW <= maxW) cur = test;
              else {
                if (cur) { lines.push(cur); cur = word; }
                else {
                  let part = '';
                  for (const ch of word) {
                    const t2 = part + ch;
                    if (ctx.measureText(t2).width <= maxW) part = t2;
                    else { if (part) lines.push(part); part = ch; }
                  }
                  if (part) cur = part;
                }
              }
            }
            if (cur) lines.push(cur);
            if (pi !== paragraphs.length - 1) lines.push('');
          }
          const totalH = lines.length * lh;
          
          // Calculate vertical position based on alignment
          let startY: number;
          if (verticalAlign === 'top') {
            startY = y + lh / 2 + 8;
          } else if (verticalAlign === 'bottom') {
            startY = y + h - totalH + lh / 2 - 8;
          } else {
            startY = y + h / 2 - totalH / 2 + lh / 2;
          }
          
          // Calculate horizontal position based on alignment
          const getTextX = () => {
            if (textAlign === 'left') return x + 8;
            if (textAlign === 'right') return x + w - 8;
            return x + w / 2;
          };
          
          const textX = getTextX();
          
          // Only render lines within bounds
          lines.forEach((ln, i) => {
            const lineY = startY + i * lh;
            if (lineY >= y && lineY <= y + h) {
            const lineY = startY + i * lh;
            ctx.fillText(ln, textX, lineY, maxW);
            
            // Apply text decoration
            if (node.textDecoration === 'underline' || node.textDecoration === 'line-through') {
              const metrics = ctx.measureText(ln);
              const lineWidth = metrics.width;
              let lineX = textX;
              if (textAlign === 'center') lineX = textX - lineWidth / 2;
              else if (textAlign === 'right') lineX = textX - lineWidth;
              
              ctx.beginPath();
              const decorationY = node.textDecoration === 'underline' 
                ? lineY + fontSize * 0.15 
                : lineY;
              ctx.moveTo(lineX, decorationY);
              ctx.lineTo(lineX + lineWidth, decorationY);
              ctx.strokeStyle = colorHex;
              ctx.lineWidth = Math.max(1, fontSize * 0.08);
              ctx.stroke();
            }
            }
          });
          
          ctx.restore(); // Restore context after text node clipping
        }

        // Draw custom border if specified
        if (node.borderWidth && node.borderWidth > 0) {
          ctx.strokeStyle = node.borderColor || '#FFFFFF';
          ctx.lineWidth = node.borderWidth / s;
          ctx.setLineDash([]);
          
          if (shape === 'circle') {
            const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) / 2;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();
          } else if (shape === 'diamond') {
            const cx = x + w / 2, cy = y + h / 2;
            ctx.beginPath();
            ctx.moveTo(cx, y);
            ctx.lineTo(x + w, cy);
            ctx.lineTo(cx, y + h);
            ctx.lineTo(x, cy);
            ctx.closePath();
            ctx.stroke();
          } else if (shape === 'round' || shape === 'pill') {
            const r2 = shape === 'pill' ? Math.min(h / 2, 9999) : Math.min(14, w / 5, h / 5);
            ctx.beginPath();
            roundRect(ctx, x, y, w, h, r2);
            ctx.stroke();
          } else {
            ctx.beginPath();
            roundRect(ctx, x, y, w, h, Math.min(10, w / 5, h / 5));
            ctx.stroke();
          }
        }

        // Draw lock indicator
        if (node.locked) {
          const lockSize = 16 / s;
          const lockX = x + w - lockSize - 4 / s;
          const lockY = y + 4 / s;
          
          ctx.fillStyle = 'rgba(251, 191, 36, 0.9)';
          ctx.beginPath();
          roundRect(ctx, lockX, lockY, lockSize, lockSize, 3 / s);
          ctx.fill();
          
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
          ctx.lineWidth = 1.2 / s;
          ctx.beginPath();
          const lockBodyW = lockSize * 0.5;
          const lockBodyH = lockSize * 0.4;
          const lockBodyX = lockX + (lockSize - lockBodyW) / 2;
          const lockBodyY = lockY + lockSize * 0.5;
          roundRect(ctx, lockBodyX, lockBodyY, lockBodyW, lockBodyH, 1 / s);
          ctx.stroke();
          
          ctx.beginPath();
          const shackleW = lockSize * 0.35;
          const shackleH = lockSize * 0.3;
          const shackleX = lockX + (lockSize - shackleW) / 2;
          const shackleY = lockY + lockSize * 0.25;
          ctx.arc(shackleX + shackleW / 2, shackleY + shackleH, shackleW / 2, Math.PI, 0, false);
          ctx.stroke();
        }

        if (isCFrom) {
          ctx.strokeStyle = 'rgba(96,165,250,0.6)'; ctx.lineWidth = 2 / s;
          ctx.setLineDash([5, 5]);
          roundRect(ctx, x - 8 / s, y - 8 / s, w + 16 / s, h + 16 / s, 14 / s); ctx.stroke();
          ctx.setLineDash([]);
        }

        if (isSelected && sel.size === 1 && shape !== 'text') {
          const hs = 8 / s;
          [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([hx, hy]) => {
            ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#0A0A0B'; ctx.lineWidth = 1.5 / s;
            roundRect(ctx, hx - hs / 2, hy - hs / 2, hs, hs, 2 / s); ctx.fill(); ctx.stroke();
          });
        }
        // connection/anchor dots on hover or when single-selected
        const showDots = (hoveredRef.current === node.id) || (isSelected && sel.size === 1 && shape !== 'text');
        if (showDots) {
          const dr = 6 / s;
          const dots = [
            { x: x + w / 2, y: y },
            { x: x + w, y: y + h / 2 },
            { x: x + w / 2, y: y + h },
            { x: x, y: y + h / 2 },
          ];
          for (let i = 0; i < dots.length; i++) {
            const dp = dots[i];
            ctx.beginPath();
            ctx.fillStyle = (hoveredRef.current === node.id) ? '#60A5FA' : '#FFFFFF';
            ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.2 / s;
            ctx.arc(dp.x, dp.y, dr, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
          }
        }
      }

      ctx.restore();

      // Eraser cursor
      if (ds.active && ds.type === 'erase' && ds.eraserPos) {
        const er = drawWidthRef.current * 4;
        ctx.beginPath();
        ctx.arc(ds.eraserPos.x, ds.eraserPos.y, er, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      }

      // Selection box
      if (ds.active && ds.type === 'select' && ds.selectBox) {
        const { x1, y1, x2, y2 } = ds.selectBox;
        const bx = Math.min(x1, x2), by = Math.min(y1, y2), bw = Math.abs(x2 - x1), bh = Math.abs(y2 - y1);
        ctx.fillStyle = 'rgba(99,102,241,0.07)';
        ctx.strokeStyle = 'rgba(99,102,241,0.65)';
        ctx.lineWidth = 1; ctx.setLineDash([5, 5]);
        ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx, by, bw, bh);
        ctx.setLineDash([]);
      }
    }, [roadmapId]);

    useEffect(() => {
      setLocalDrawWidth(drawWidth);
    }, [drawWidth]);

    useEffect(() => {
      setLocalEraserSize(Math.max(6, localDrawWidth * 3));
    }, [localDrawWidth]);

    // keep hoveredRef in sync
    useEffect(() => {
      const loop = () => { render(); animFrameRef.current = requestAnimationFrame(loop); };
      animFrameRef.current = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(animFrameRef.current);
    }, [render]);

    useEffect(() => {
      const cont = containerRef.current, canvas = canvasRef.current;
      if (!cont || !canvas) return;
      const ro = new ResizeObserver(() => { canvas.width = cont.clientWidth; canvas.height = cont.clientHeight; });
      ro.observe(cont);
      canvas.width = cont.clientWidth; canvas.height = cont.clientHeight;
      return () => ro.disconnect();
    }, []);

    const getCanvasPos = (e: React.MouseEvent | MouseEvent | PointerEvent): Vec2 => {
      const r = canvasRef.current!.getBoundingClientRect();
      return { x: (e as any).clientX - r.left, y: (e as any).clientY - r.top };
    };
    const getWorldPos = (e: React.MouseEvent | MouseEvent | PointerEvent): Vec2 => {
      const sp = getCanvasPos(e as any);
      return screenToCanvas(sp.x, sp.y, panRef.current, scaleRef.current);
    };
    const findNodeAt = (sp: Vec2): RoadmapNode | null => {
      const ns = useRoadmapStore.getState().getNodesByRoadmapId(roadmapId);
      for (let i = ns.length - 1; i >= 0; i--) if (hitTestNode(ns[i], sp.x, sp.y, panRef.current, scaleRef.current)) return ns[i];
      return null;
    };

    const createNode = (wp: Vec2, shape: RoadmapNode['shape'], color: string) => {
      const isSticky = shape === 'sticky', isText = shape === 'text', isCircle = shape === 'circle', isDiamond = shape === 'diamond';
      const orderZ = Date.now();
      addNode({
        roadmapId, text: isSticky ? 'Note' : isText ? 'Text' : 'Node',
        shape, x: wp.x - (isText ? 100 : 100), y: wp.y - (isText ? 20 : 50),
        width: isText ? 200 : isSticky ? 160 : 200, height: isText ? 40 : isSticky ? 120 : 100,
        colorHex: isSticky ? color : isText ? '#F1F5F9' : color,
        textColorHex: (isSticky || isText) ? '#1A1A1A' : '#FFFFFF',
        fontSize: isSticky ? 13 : isText ? 16 : 14, orderZ,
      });

      // Automatically open the shape picker for a newly created sticky note
      // while it still has the default text (so user can quickly change shape).
      if (isSticky) {
        const all = useRoadmapStore.getState().getNodesByRoadmapId(roadmapId);
        const created = all.find(n => n.orderZ === orderZ);
        if (created && (!created.text || created.text.trim() === '' || created.text.trim().toLowerCase() === 'note')) {
          setShapePickerNodeId(created.id);
          setShapePickerPos({ x: created.x * scaleRef.current + panRef.current.x, y: created.y * scaleRef.current + panRef.current.y });
        }
      }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
      if (pointerActiveRef.current) return;
      // allow left(0), middle(1) and right(2) buttons
      if (e.button !== 0 && e.button !== 1 && e.button !== 2) return;
      const sp = getCanvasPos(e), wp = getWorldPos(e);
      const t = toolRef.current;

      if (editingRef.current) { finishEditing(); return; }

      // Connection-dot hit detection (clicking the small dots around a node)
      const allNodes = useRoadmapStore.getState().getNodesByRoadmapId(roadmapId);
      const dotThresh = 10; // px
      for (const node of allNodes) {
        const sx = node.x * scaleRef.current + panRef.current.x;
        const sy = node.y * scaleRef.current + panRef.current.y;
        const sw = node.width * scaleRef.current, sh = node.height * scaleRef.current;
        const candidates = [
          { x: sx + sw / 2, y: sy },
          { x: sx + sw, y: sy + sh / 2 },
          { x: sx + sw / 2, y: sy + sh },
          { x: sx, y: sy + sh / 2 },
        ];
        for (const pos of candidates) {
          const dx = sp.x - pos.x, dy = sp.y - pos.y;
          if (dx * dx + dy * dy <= dotThresh * dotThresh) {
            if (!connectFromRef.current) { setConnectFrom(node.id); setSelectedIds(new Set([node.id])); onSelectionChange?.([node.id]); }
            else if (connectFromRef.current !== node.id) { addConnection({ roadmapId, fromNodeId: connectFromRef.current, toNodeId: node.id, label: '', style: 'arrow', color: drawColorRef.current }); setConnectFrom(null); }
            return;
          }
        }
      }

      if (e.button === 1 || e.button === 2 || t === 'pan') {
        // start panning with middle OR right mouse button
        e.preventDefault();
        dragState.current = { active: true, type: 'pan', startMouse: sp, startPan: { ...panRef.current } };
        return;
      }
      if (t === 'draw') {
        dragState.current = { active: true, type: 'draw', startMouse: sp, currentStroke: [wp] };
        return;
      }
      if (t === 'eraser') {
        dragState.current = { active: true, type: 'erase', startMouse: sp, eraserPos: sp };
        return;
      }
      if (t === 'connect') {
        // connection creation is handled by dot-click only (early return above)
        // clicking elsewhere cancels a pending connection
        setConnectFrom(null);
        return;
      }
      if (t === 'select') {
        const hit = findNodeAt(sp);
        if (hit) {
          // Check if node is locked - prevent dragging but allow selection
          if (hit.locked) {
            const ns = new Set([hit.id]);
            setSelectedIds(ns);
            onSelectionChange?.([hit.id]);
            return; // Don't start drag for locked nodes
          }
          
          // Check if clicking on a resize handle (only for single selected node)
          if (selectedIdsRef.current.size === 1 && selectedIdsRef.current.has(hit.id)) {
            const sx = hit.x * scaleRef.current + panRef.current.x;
            const sy = hit.y * scaleRef.current + panRef.current.y;
            const sw = hit.width * scaleRef.current;
            const sh = hit.height * scaleRef.current;
            const handleSize = 8 / scaleRef.current; // Match the visual handle size
            const handleThresh = 12; // px threshold in screen space
            
            const handles = [
              { corner: 'nw' as const, x: sx, y: sy },
              { corner: 'ne' as const, x: sx + sw, y: sy },
              { corner: 'sw' as const, x: sx, y: sy + sh },
              { corner: 'se' as const, x: sx + sw, y: sy + sh },
            ];
            
            console.log('Checking resize handles for node:', hit.id, 'at screen pos:', sp);
            
            for (const handle of handles) {
              const dx = sp.x - handle.x;
              const dy = sp.y - handle.y;
              const distance = Math.sqrt(dx * dx + dy * dy);
              
              console.log(`Handle ${handle.corner}: distance=${distance.toFixed(2)}, threshold=${handleThresh}`);
              
              // Use circular detection
              if (distance <= handleThresh) {
                console.log('✓ Resize handle clicked:', handle.corner);
                // Start resize
                dragState.current = {
                  active: true,
                  type: 'resize',
                  startMouse: sp,
                  nodeId: hit.id,
                  nodeStartPos: { x: hit.x, y: hit.y },
                  nodeStartSize: { w: hit.width, h: hit.height },
                  resizeHandle: handle.corner,
                };
                return;
              }
            }
            
            console.log('No resize handle hit, will start node drag');
          }
          
          // clicking a sticky opens the shape picker for easy shape change
          // Only open the picker if the node has no text (empty note)
          if (hit.shape === 'sticky' && (!hit.text || hit.text.trim() === '' || hit.text.trim().toLowerCase() === 'note')) {
            setShapePickerNodeId(hit.id);
            setShapePickerPos({ x: hit.x * scaleRef.current + panRef.current.x, y: hit.y * scaleRef.current + panRef.current.y });
            const ns = new Set([hit.id]); setSelectedIds(ns); onSelectionChange?.([hit.id]);
            return;
          }
          if (!e.shiftKey && !selectedIdsRef.current.has(hit.id)) {
            const ns = new Set([hit.id]); setSelectedIds(ns); onSelectionChange?.([hit.id]);
          } else if (e.shiftKey) {
            const ns = new Set(selectedIdsRef.current);
            ns.has(hit.id) ? ns.delete(hit.id) : ns.add(hit.id);
            setSelectedIds(ns); onSelectionChange?.(Array.from(ns));
          }
          dragState.current = { active: true, type: 'node', startMouse: sp, nodeId: hit.id, nodeStartPos: { x: hit.x, y: hit.y } };
        } else {
          if (!e.shiftKey) { setSelectedIds(new Set()); onSelectionChange?.([]); }
          dragState.current = { active: true, type: 'select', startMouse: sp, selectBox: { x1: sp.x, y1: sp.y, x2: sp.x, y2: sp.y } };
        }
        return;
      }
      const shapeMap: Record<string, RoadmapNode['shape']> = {
        rect: 'rect', round: 'round', circle: 'circle', diamond: 'diamond', sticky: 'sticky', text: 'text',
        tag: 'tag', hexagon: 'hexagon', pill: 'pill', parallelogram: 'parallelogram',
        'triangle-up': 'triangle-up', 'triangle-down': 'triangle-down', star: 'star', cloud: 'cloud', bookmark: 'bookmark', file: 'file', capsule: 'capsule',
        'arrow-right': 'arrow-right', 'arrow-left': 'arrow-left', 'arrow-up': 'arrow-up', 'arrow-down': 'arrow-down', heart: 'heart'
      };
      if (shapeMap[t]) {
        const stickyC = STICKY_COLORS[Math.floor(Math.random() * STICKY_COLORS.length)];
        createNode(wp, shapeMap[t], t === 'sticky' ? stickyC : drawColorRef.current);
      }
    };

    // Pointer (touch/pen) wrappers to support mobile devices, plus pinch-to-zoom
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        // update touch points
        try {
          const pos = getCanvasPos(e as any);
          touchPointsRef.current.set(e.pointerId, pos);
        } catch { }

        // pinch gesture
        if (pinchRef.current && pinchRef.current.active && touchPointsRef.current.size >= 2) {
          const it = touchPointsRef.current.values();
          const a = it.next().value as Vec2;
          const b = it.next().value as Vec2;
          if (!a || !b) return;
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          const start = pinchRef.current;
          const newScale = Math.min(Math.max(start.startScale * (dist / start.startDist), 0.15), 4);
          setScale(prev => {
            const ns = newScale;
            setPan(p => ({ x: center.x - (center.x - p.x) * (ns / prev), y: center.y - (center.y - p.y) * (ns / prev) }));
            return ns;
          });
          return;
        }

        // otherwise treat single-touch as pan (if drag state indicates pan) or forward to mouse handler
        (handleMouseMove as unknown as (ev: MouseEvent) => void)(e as unknown as MouseEvent);
        return;
      }
      (handleMouseMove as unknown as (ev: MouseEvent) => void)(e as unknown as MouseEvent);
    };

    const handlePointerUp = (e: PointerEvent) => {
      try { canvasRef.current?.releasePointerCapture?.(e.pointerId); } catch { }
      if (e.pointerType === 'touch') {
        touchPointsRef.current.delete(e.pointerId);
        if (pinchRef.current && touchPointsRef.current.size < 2) pinchRef.current = null;
      }
      pointerActiveRef.current = false;
      (handleMouseUp as unknown as () => void)();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (pointerActiveRef.current) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      // Only capture pointers for touch (and keep default behavior for mouse)
      if (e.pointerType === 'touch') {
        try { canvas.setPointerCapture?.(e.pointerId); } catch { }
        e.preventDefault?.();

        const sp = getCanvasPos(e as any);
        touchPointsRef.current.set(e.pointerId, sp);
        if (touchPointsRef.current.size >= 2) {
          // start pinch
          const it = touchPointsRef.current.values();
          const a = it.next().value as Vec2;
          const b = it.next().value as Vec2;
          if (!a || !b) return;
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          pinchRef.current = { active: true, startDist: dist, startScale: scaleRef.current, center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
          pointerActiveRef.current = true;
          return;
        }

        // single touch -> prefer panning for non-draw tools
        const t = toolRef.current;
        if (t === 'draw' || t === 'eraser' || t === 'text') {
          (handleMouseDown as unknown as (ev: MouseEvent) => void)(e as unknown as MouseEvent);
        } else {
          dragState.current = { active: true, type: 'pan', startMouse: getCanvasPos(e as any), startPan: { ...panRef.current } };
        }
        pointerActiveRef.current = true;
        return;
      }

      // mouse / pen (do NOT capture pointer) - allows overlays to receive clicks normally
      (handleMouseDown as unknown as (ev: MouseEvent) => void)(e as unknown as MouseEvent);
      pointerActiveRef.current = true;
    };

    const handleMouseMove = useCallback((e: MouseEvent) => {
      const sp = getCanvasPos(e), ds = dragState.current;
      if (!ds.active) return;
      const wp = screenToCanvas(sp.x, sp.y, panRef.current, scaleRef.current);
      if (ds.type === 'pan' && ds.startPan) {
        setPan({ x: ds.startPan.x + sp.x - ds.startMouse.x, y: ds.startPan.y + sp.y - ds.startMouse.y });
      } else if (ds.type === 'resize' && ds.nodeId && ds.nodeStartPos && ds.nodeStartSize && ds.resizeHandle) {
        // Resize logic
        console.log('Resizing node:', ds.nodeId, 'handle:', ds.resizeHandle);
        const sc = scaleRef.current;
        const dx = (sp.x - ds.startMouse.x) / sc;
        const dy = (sp.y - ds.startMouse.y) / sc;
        
        let newX = ds.nodeStartPos.x;
        let newY = ds.nodeStartPos.y;
        let newW = ds.nodeStartSize.w;
        let newH = ds.nodeStartSize.h;
        
        const minSize = 40; // minimum width/height
        
        switch (ds.resizeHandle) {
          case 'nw': // northwest - top-left
            newX = ds.nodeStartPos.x + dx;
            newY = ds.nodeStartPos.y + dy;
            newW = Math.max(minSize, ds.nodeStartSize.w - dx);
            newH = Math.max(minSize, ds.nodeStartSize.h - dy);
            // Adjust position if hit minimum
            if (ds.nodeStartSize.w - dx < minSize) newX = ds.nodeStartPos.x + ds.nodeStartSize.w - minSize;
            if (ds.nodeStartSize.h - dy < minSize) newY = ds.nodeStartPos.y + ds.nodeStartSize.h - minSize;
            break;
          case 'ne': // northeast - top-right
            newY = ds.nodeStartPos.y + dy;
            newW = Math.max(minSize, ds.nodeStartSize.w + dx);
            newH = Math.max(minSize, ds.nodeStartSize.h - dy);
            if (ds.nodeStartSize.h - dy < minSize) newY = ds.nodeStartPos.y + ds.nodeStartSize.h - minSize;
            break;
          case 'sw': // southwest - bottom-left
            newX = ds.nodeStartPos.x + dx;
            newW = Math.max(minSize, ds.nodeStartSize.w - dx);
            newH = Math.max(minSize, ds.nodeStartSize.h + dy);
            if (ds.nodeStartSize.w - dx < minSize) newX = ds.nodeStartPos.x + ds.nodeStartSize.w - minSize;
            break;
          case 'se': // southeast - bottom-right
            newW = Math.max(minSize, ds.nodeStartSize.w + dx);
            newH = Math.max(minSize, ds.nodeStartSize.h + dy);
            break;
        }
        
        console.log('New size:', { x: newX, y: newY, width: newW, height: newH });
        useRoadmapStore.getState().updateNode(ds.nodeId, { x: newX, y: newY, width: newW, height: newH });
      } else if (ds.type === 'node' && ds.nodeId && ds.nodeStartPos) {
        const sc = scaleRef.current;
        const dx = (sp.x - ds.startMouse.x) / sc, dy = (sp.y - ds.startMouse.y) / sc;
        const newX = ds.nodeStartPos.x + dx, newY = ds.nodeStartPos.y + dy;
        useRoadmapStore.getState().updateNode(ds.nodeId, { x: newX, y: newY });
        if (selectedIdsRef.current.size > 1) {
          const allN = useRoadmapStore.getState().getNodesByRoadmapId(roadmapId);
          for (const id of selectedIdsRef.current) {
            if (id === ds.nodeId) continue;
            const n = allN.find(nn => nn.id === id);
            if (n) useRoadmapStore.getState().updateNode(id, { x: n.x + dx, y: n.y + dy });
          }
        }
        ds.nodeStartPos = { x: newX, y: newY }; ds.startMouse = { ...sp };
      } else if (ds.type === 'draw' && ds.currentStroke) {
        ds.currentStroke.push(wp);
      } else if (ds.type === 'erase') {
        // Erase strokes that come near the eraser brush
        ds.eraserPos = sp;
        const eraserR = localEraserSize / scaleRef.current;
        const strokes = useRoadmapStore.getState().getDrawStrokesByRoadmapId(roadmapId);
        for (const stroke of strokes) {
          let hit = false;
          for (let i = 1; i < stroke.points.length; i++) {
            if (pointSegDist(wp.x, wp.y, stroke.points[i - 1].x, stroke.points[i - 1].y, stroke.points[i].x, stroke.points[i].y) <= eraserR) {
              hit = true; break;
            }
          }
          if (hit) useRoadmapStore.getState().deleteDrawStroke(stroke.id);
        }
      } else if (ds.type === 'select' && ds.selectBox) {
        ds.selectBox.x2 = sp.x; ds.selectBox.y2 = sp.y;
        const box = ds.selectBox;
        const minX = Math.min(box.x1, box.x2), maxX = Math.max(box.x1, box.x2);
        const minY = Math.min(box.y1, box.y2), maxY = Math.max(box.y1, box.y2);
        const p = panRef.current, sc = scaleRef.current;
        const allN = useRoadmapStore.getState().getNodesByRoadmapId(roadmapId);
        const ns = new Set<string>();
        for (const n of allN) {
          const nx = n.x * sc + p.x, ny = n.y * sc + p.y, nw = n.width * sc, nh = n.height * sc;
          if (nx + nw >= minX && nx <= maxX && ny + nh >= minY && ny <= maxY) ns.add(n.id);
        }
        setSelectedIds(ns); onSelectionChange?.(Array.from(ns));
      }
    }, [roadmapId, onSelectionChange]);

    const handleMouseUp = useCallback(() => {
      const ds = dragState.current;
      if (ds.type === 'draw' && ds.currentStroke && ds.currentStroke.length > 1) {
        addDrawStroke({ roadmapId, points: ds.currentStroke, color: drawColorRef.current, width: localDrawWidth });
      }
      dragState.current = { active: false, type: 'pan', startMouse: { x: 0, y: 0 } };
    }, [roadmapId, addDrawStroke]);

    const handleDblClick = (e: React.MouseEvent) => {
      const sp = getCanvasPos(e), hit = findNodeAt(sp);
      if (!hit) return;
      const p = panRef.current, s = scaleRef.current;
      
      // Set all edit state together
      setEditOrigText(hit.text);
      setEditingText(hit.text);
      setEditFontSize(hit.fontSize);
      setEditTextColor(hit.textColorHex || '#E2E8F0');
      
      // Use the node's actual size in screen pixels - NO auto-resize
      const nodeScreenX = hit.x * s + p.x;
      const nodeScreenY = hit.y * s + p.y;
      const nodeScreenW = hit.width * s;
      const nodeScreenH = hit.height * s;

      // Editor size matches node size exactly
      setEditPos({ x: nodeScreenX, y: nodeScreenY });
      setEditSize({ w: nodeScreenW, h: nodeScreenH });
      
      // Finally set the editing node ID to trigger the useEffect
      setEditingNodeId(hit.id);
    };

    useEffect(() => {
      if (editingNodeId) {
        // focus & select text when editor opens
        setTimeout(() => {
          const ta = textareaRef.current;
          if (ta) { 
            ta.focus(); 
            ta.select();
          }
        }, 0);
      }
    }, [editingNodeId]);

    const finishEditing = useCallback(() => {
      if (!editingRef.current) return;
      const nodeId = editingRef.current;
      const node = useRoadmapStore.getState().roadmapNodes.find(n => n.id === nodeId);
      if (node) {
        // Fix text color for contrast if needed
        let textColor = editTextColor;
        try {
          if (node.colorHex && contrastRatio(node.colorHex, textColor) < 1.5) {
            textColor = getReadableTextColor(node.colorHex);
          }
        } catch { }

        // Update only text, fontSize, and textColor - DO NOT change width/height
        updateNode(nodeId, { 
          text: editingText, 
          fontSize: editFontSize, 
          textColorHex: textColor 
        });
      } else {
        updateNode(nodeId, { 
          text: editingText, 
          fontSize: editFontSize, 
          textColorHex: editTextColor 
        });
      }
      setEditingNodeId(null);
    }, [editingText, editFontSize, editTextColor, updateNode]);

    const handleWheel = useCallback((e: WheelEvent) => {
      e.preventDefault();
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      const delta = e.ctrlKey ? e.deltaY * 0.01 : e.deltaY * 0.001;
      const factor = Math.exp(-delta);
      setScale(prev => {
        const ns = Math.min(Math.max(prev * factor, 0.15), 4);
        setPan(p => ({ x: mx - (mx - p.x) * (ns / prev), y: my - (my - p.y) * (ns / prev) }));
        return ns;
      });
    }, []);

    useEffect(() => {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.addEventListener('wheel', handleWheel, { passive: false });
        canvas.addEventListener('pointerdown', handlePointerDown as any, { passive: false } as any);
        canvas.style.touchAction = 'none';
      }
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('pointercancel', handlePointerUp);
        canvas?.removeEventListener('wheel', handleWheel);
        canvas?.removeEventListener('pointerdown', handlePointerDown as any);
      };
    }, [handleMouseMove, handleMouseUp, handleWheel, handlePointerMove, handlePointerUp, handlePointerDown]);

    useEffect(() => {
      const onKey = (e: KeyboardEvent) => {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if ((e.key === 'Delete' || e.key === 'Backspace') && !editingRef.current) {
          const ids = Array.from(selectedIdsRef.current);
          if (!ids.length) return;
          deleteNodes(ids);
          const connIds = useRoadmapStore.getState().getConnectionsByRoadmapId(roadmapId)
            .filter(c => ids.includes(c.fromNodeId) || ids.includes(c.toNodeId)).map(c => c.id);
          if (connIds.length) deleteConnections(connIds);
          setSelectedIds(new Set()); onSelectionChange?.([]);
        }
        if (e.key === 'Escape') { setConnectFrom(null); setSelectedIds(new Set()); finishEditing(); }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [roadmapId, deleteNodes, deleteConnections, onSelectionChange, finishEditing]);

    const cursorMap: Record<CanvasTool, string> = {
      select: 'default', pan: 'grab', draw: 'crosshair', eraser: 'none',
      sticky: 'crosshair', rect: 'crosshair', round: 'crosshair', circle: 'crosshair',
      diamond: 'crosshair', text: 'text', hexagon: 'crosshair', pill: 'crosshair',
      parallelogram: 'crosshair', 'triangle-up': 'crosshair', 'triangle-down': 'crosshair',
      star: 'crosshair', cloud: 'crosshair', tag: 'crosshair', capsule: 'crosshair',
      'arrow-right': 'crosshair', 'arrow-left': 'crosshair', 'arrow-up': 'crosshair',
      'arrow-down': 'crosshair', heart: 'crosshair', connect: 'cell',
    };

    const editingNode = editingNodeId ? useRoadmapStore.getState().roadmapNodes.find(n => n.id === editingNodeId) : null;
    const pickerNode = shapePickerNodeId ? useRoadmapStore.getState().roadmapNodes.find(n => n.id === shapePickerNodeId) : null;

    // Determine effective textarea text color against the node background for legibility
    const editorBgHex = editingNode?.colorHex || '#08080B';
    const effectiveEditTextColor = (() => {
      try {
        if (editingNode?.textColorHex) return editingNode.textColorHex;
        if (editTextColor && contrastRatio(editorBgHex, editTextColor) >= 3) return editTextColor;
        return getReadableTextColor(editorBgHex);
      } catch {
        return editTextColor || editingNode?.textColorHex || '#E2E8F0';
      }
    })();

    return (
      <div ref={containerRef} className="relative w-full h-full overflow-hidden">
        <canvas
          ref={canvasRef}
          style={{ cursor: cursorMap[tool], touchAction: 'none' }}
          onMouseDown={handleMouseDown}
          onDoubleClick={handleDblClick}
          onMouseMove={(e) => { const sp = getCanvasPos(e); const hit = findNodeAt(sp); setHoveredNodeId(hit ? hit.id : null); }}
          onMouseLeave={() => setHoveredNodeId(null)}
          onContextMenu={(e) => e.preventDefault()}
          className="w-full h-full block"
        />
        {editingNodeId && (
          <div>
            {/* Edit toolbar */}
            <div
              onMouseDown={(e) => e.preventDefault()}
              style={{ 
                position: 'absolute', 
                left: editPos.x, 
                top: Math.max(4, editPos.y - 44), 
                width: Math.min(editSize.w, 480), 
                display: 'flex', 
                gap: 8, 
                alignItems: 'center', 
                padding: '6px 8px', 
                borderRadius: 8, 
                background: 'rgba(8,8,11,0.92)', 
                border: '1px solid rgba(255,255,255,0.2)',
                zIndex: 50,
              }}
            >
              <button className="text-xs px-2 py-1" onClick={() => setEditFontSize(fs => Math.max(8, fs - 1))}>-</button>
              <div className="text-xs text-white/80">{editFontSize}px</div>
              <button className="text-xs px-2 py-1" onClick={() => setEditFontSize(fs => Math.min(48, fs + 1))}>+</button>
              <input type="color" value={editTextColor} onChange={e => setEditTextColor(e.target.value)} className="w-8 h-6 p-0 border-0" />
              <div style={{ flex: 1 }} />
              <button className="text-xs px-3 py-1 bg-slate-700 rounded" onClick={() => finishEditing()}>Save</button>
              <button className="text-xs px-3 py-1" onClick={() => { setEditingText(editOrigText); setEditingNodeId(null); }}>Cancel</button>
            </div>
            {/* Wrapper div for the textarea - matches note appearance exactly */}
            <div style={{
              position: 'absolute',
              left: editPos.x,
              top: editPos.y,
              width: editSize.w,
              height: editSize.h,
              zIndex: 50,
              pointerEvents: 'none',
              background: editingNode?.colorHex || 'transparent',
              borderRadius: editingNode?.shape === 'round' ? '14px' : 
                           editingNode?.shape === 'circle' ? '50%' : 
                           editingNode?.shape === 'pill' ? '999px' : '4px',
              border: editingNode?.borderWidth ? `${editingNode.borderWidth}px solid ${editingNode.borderColor || '#FFFFFF'}` : 'none',
            }}>
              <textarea
                ref={(el) => { textareaRef.current = el; }}
                autoFocus
                value={editingText}
                onChange={e => { 
                  setEditingText(e.target.value);
                }}
                onBlur={finishEditing}
                onKeyDown={e => {
                  if (e.key === 'Escape') { e.preventDefault(); setEditingText(editOrigText); setEditingNodeId(null); }
                  if (e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); finishEditing(); }
                }}
                className="canvas-textarea-scrollbar"
                style={{
                  width: '100%',
                  height: '100%',
                  fontSize: editFontSize * scaleRef.current,
                  background: 'transparent',
                  border: 'none',
                  color: effectiveEditTextColor,
                  padding: '8px 10px',
                  outline: 'none',
                  resize: 'none',
                  overflow: 'auto',
                  fontFamily: '-apple-system,BlinkMacSystemFont,Inter,sans-serif',
                  textAlign: editingNode?.textAlign || 'center',
                  lineHeight: 1.5, // Match canvas rendering line spacing
                  boxSizing: 'border-box',
                  pointerEvents: 'auto',
                  whiteSpace: 'pre-wrap',
                  wordWrap: 'break-word',
                  WebkitTextFillColor: effectiveEditTextColor, // Override browser autofill
                  caretColor: effectiveEditTextColor, // Cursor color
                }}
              />
            </div>
          </div>
        )}
        {shapePickerNodeId && shapePickerPos && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              right: 0,
              bottom: 0,
              zIndex: 60,
              pointerEvents: 'none',
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <ShapePickerPopup
              nodeId={shapePickerNodeId}
              nodePos={shapePickerPos}
              pickerNode={pickerNode || undefined}
              scale={scale}
              containerRef={containerRef}
              onShapeSelect={(shape) => {
                if (shapePickerNodeId) {
                  updateNode(shapePickerNodeId, { shape });
                  setShapePickerNodeId(null);
                }
              }}
              onClose={() => setShapePickerNodeId(null)}
              SHAPE_OPTIONS={SHAPE_OPTIONS}
              SHAPE_META={SHAPE_META}
              renderShapePreview={renderShapePreview}
            />
          </div>
        )}

        {/* Pencil / Eraser size picker */}
        {tool === 'draw' && (
          <div className="absolute top-5 right-5 bg-[#0B0B0D]/90 p-2 rounded-lg border border-[#2a2a30] flex gap-2 items-center">
            {[2, 4, 8, 12, 20].map(sz => (
              <button key={sz} onClick={() => setLocalDrawWidth(sz)} className={`w-8 h-8 rounded-full flex items-center justify-center ${localDrawWidth === sz ? 'ring-2 ring-[#7C3AED]' : ''}`}>
                <div style={{ width: Math.max(2, sz / 2), height: Math.max(2, sz / 2), background: '#E2E8F0', borderRadius: 999 }} />
              </button>
            ))}
          </div>
        )}
        {tool === 'eraser' && (
          <div className="absolute top-5 right-5 bg-[#0B0B0D]/90 p-2 rounded-lg border border-[#2a2a30] flex gap-2 items-center">
            {[8, 16, 28, 40].map(sz => (
              <button key={sz} onClick={() => setLocalEraserSize(sz)} className={`w-8 h-8 rounded-full flex items-center justify-center ${localEraserSize === sz ? 'ring-2 ring-[#7C3AED]' : ''}`}>
                <div style={{ width: Math.max(4, sz / 4), height: Math.max(4, sz / 4), background: '#F87171', borderRadius: 4 }} />
              </button>
            ))}
          </div>
        )}
        {connectFrom && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-[#0D0D14]/90 border border-blue-500/30 text-blue-300 text-xs px-4 py-2 rounded-full backdrop-blur-md shadow-lg">
            Click a target node to connect · ESC to cancel
          </div>
        )}
        <div className="absolute bottom-5 right-5 text-[11px] font-mono text-white/25 select-none">
          {Math.round(scale * 100)}%
        </div>
      </div>
    );
  }
);

RoadmapCanvas.displayName = 'RoadmapCanvas';
