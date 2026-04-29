'use client';

import { useState } from 'react';
import { CanvasTool } from './RoadmapCanvas';
import Link from 'next/link';

interface Props {
  roadmapId: string;
  tool: CanvasTool;
  onToolChange: (t: CanvasTool) => void;
  drawColor: string;
  onColorChange: (c: string) => void;
  drawWidth: number;
  onWidthChange: (w: number) => void;
  onDeleteSelected: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitToScreen: () => void;
  onUndo: () => void;
  selectedCount: number;
  hideBackButton?: boolean;
  isPropertiesPanelOpen?: boolean;
}

const PALETTE = [
  '#A78BFA','#60A5FA','#34D399','#F472B6','#FB923C',
  '#FBBF24','#F87171','#E2E8F0','#6EE7B7','#67E8F9',
];
const WIDTHS = [2, 4, 8, 14];

type ToolDef = { id: CanvasTool; icon: string; label: string; shortcut?: string; };
const TOOLS: (ToolDef | 'sep')[] = [
  { id:'select',        icon:'↗',  label:'Select',        shortcut:'V' },
  { id:'pan',           icon:'✋',  label:'Pan',           shortcut:'H' },
  'sep',
  { id:'draw',          icon:'✏️',  label:'Pencil',        shortcut:'P' },
  { id:'eraser',        icon:'◻',  label:'Eraser',        shortcut:'E' },
  'sep',
  { id:'sticky',        icon:'📝',  label:'Sticky Note'                 },
  { id:'rect',          icon:'⬛',  label:'Rectangle',     shortcut:'R' },
  { id:'round',         icon:'▢',  label:'Rounded'                     },
  { id:'circle',        icon:'⬤',  label:'Circle',        shortcut:'C' },
  { id:'diamond',       icon:'◆',  label:'Diamond',       shortcut:'D' },
  { id:'text',          icon:'T',   label:'Text',          shortcut:'T' },
  'sep',
  { id:'hexagon',       icon:'⬡',  label:'Hexagon'                     },
  { id:'pill',          icon:'⬜',  label:'Pill'                        },
  { id:'parallelogram', icon:'▱',  label:'Parallelogram'               },
  { id:'triangle-up',   icon:'▲',  label:'Triangle Up'                 },
  { id:'triangle-down', icon:'▼',  label:'Triangle Down'               },
  { id:'star',          icon:'⭐',  label:'Star'                        },
  { id:'cloud',         icon:'☁️',  label:'Cloud'                       },
  { id:'tag',           icon:'🏷️',  label:'Tag'                         },
  { id:'capsule',       icon:'💊',  label:'Capsule'                     },
  'sep',
  { id:'arrow-right',   icon:'→',  label:'Arrow Right'                 },
  { id:'arrow-left',    icon:'←',  label:'Arrow Left'                  },
  { id:'arrow-up',      icon:'↑',  label:'Arrow Up'                    },
  { id:'arrow-down',    icon:'↓',  label:'Arrow Down'                  },
  { id:'heart',         icon:'♥',  label:'Heart'                       },
  'sep',
  { id:'connect',       icon:'↔',  label:'Connect',       shortcut:'A' },
];

export function CanvasToolbar({
  roadmapId, tool, onToolChange, drawColor, onColorChange,
  drawWidth, onWidthChange, onDeleteSelected, onZoomIn, onZoomOut,
  onFitToScreen, onUndo, selectedCount, hideBackButton = false,
  isPropertiesPanelOpen = false,
}: Props) {
  const [showPalette, setShowPalette] = useState(false);

  return (
    <>
      {/* Top toolbar — horizontal, right-aligned with smooth hide/show animation */}
      <div className={`absolute top-3 right-3 z-30 flex items-center gap-1
                      bg-[#111116]/90 border border-white/[0.07] rounded-2xl px-2 py-1.5
                      backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.6)] flex-wrap max-w-[calc(100%-1.5rem)]
                      transition-all duration-300 ease-in-out
                      ${isPropertiesPanelOpen ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'}`}>

        {/* Back button */}
        {!hideBackButton && (
          <>
            <Link href="/roadmap">
              <button title="Back to boards"
                className="w-9 h-9 flex items-center justify-center rounded-xl text-white/40 hover:text-white hover:bg-white/[0.06] transition-all text-base">
                ←
              </button>
            </Link>
            <div className="h-6 w-px bg-white/[0.06] mx-0.5" />
          </>
        )}

        {/* Tool buttons */}
        {TOOLS.map((item, i) => {
          if (item === 'sep') return <div key={`sep-${i}`} className="h-6 w-px bg-white/[0.06] mx-0.5" />;
          const active = tool === item.id;
          return (
            <button key={item.id} onClick={() => onToolChange(item.id)}
              title={`${item.label}${item.shortcut ? ` (${item.shortcut})` : ''}`}
              className={`w-9 h-9 flex items-center justify-center rounded-xl text-sm transition-all relative group
                ${active ? 'bg-indigo-500/20 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.3)]'
                         : 'text-white/50 hover:text-white hover:bg-white/[0.06]'}`}>
              <span className={item.id==='text'?'font-bold text-[13px]':'text-base'}>{item.icon}</span>
              <span className="absolute top-11 left-1/2 -translate-x-1/2 bg-[#1C1C24] border border-white/10 text-white/80 text-[11px] rounded-lg px-2.5 py-1.5 whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-lg z-50">
                {item.label}{item.shortcut&&<span className="ml-2 opacity-40">{item.shortcut}</span>}
              </span>
            </button>
          );
        })}

        <div className="h-6 w-px bg-white/[0.06] mx-0.5" />

        {/* Color swatch */}
        <button onClick={() => setShowPalette(!showPalette)} title="Color"
          className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-white/[0.06] transition-all relative">
          <span className="w-5 h-5 rounded-full border-2 border-white/20 shadow-inner"
                style={{ background: drawColor }} />
        </button>

        {/* Width buttons */}
        {WIDTHS.map(w => (
          <button key={w} onClick={() => onWidthChange(w)} title={`Stroke ${w}px`}
            className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all
              ${drawWidth===w ? 'bg-white/[0.1] text-white' : 'text-white/40 hover:bg-white/[0.06]'}`}>
            <span className="rounded-full bg-current" style={{width:Math.min(w+2,14), height:Math.min(w+2,14)}} />
          </button>
        ))}

        <div className="h-6 w-px bg-white/[0.06] mx-0.5" />

        {/* Zoom controls */}
        <button onClick={onZoomOut} title="Zoom out"
          className="w-9 h-9 flex items-center justify-center rounded-xl text-white/50 hover:text-white hover:bg-white/[0.06] text-lg transition-all font-light">
          −
        </button>
        <button onClick={onFitToScreen} title="Fit to screen"
          className="px-3 h-9 flex items-center justify-center rounded-xl text-white/40 hover:text-white hover:bg-white/[0.06] text-[11px] font-mono transition-all">
          FIT
        </button>
        <button onClick={onZoomIn} title="Zoom in"
          className="w-9 h-9 flex items-center justify-center rounded-xl text-white/50 hover:text-white hover:bg-white/[0.06] text-lg transition-all">
          +
        </button>

        <div className="h-6 w-px bg-white/[0.06] mx-0.5" />

        {/* Undo */}
        <button onClick={onUndo} title="Undo (Ctrl+Z)"
          className="w-9 h-9 flex items-center justify-center rounded-xl text-white/40 hover:text-white hover:bg-white/[0.06] text-sm transition-all">
          ↩
        </button>

        {/* Delete selected */}
        {selectedCount > 0 && (
          <button onClick={onDeleteSelected} title="Delete selected"
            className="w-9 h-9 flex items-center justify-center rounded-xl text-red-400/70 hover:text-red-300 hover:bg-red-500/10 text-sm transition-all">
            🗑
          </button>
        )}
      </div>

      {/* Color palette popup */}
      {showPalette && (
        <div className="absolute top-16 right-3 z-40 bg-[#111116]/95 border border-white/[0.08]
                       rounded-2xl p-3 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.7)]"
             onMouseLeave={() => setShowPalette(false)}>
          <div className="grid grid-cols-5 gap-2 mb-3">
            {PALETTE.map(c => (
              <button key={c} onClick={() => { onColorChange(c); setShowPalette(false); }}
                className={`w-7 h-7 rounded-full border-2 transition-all hover:scale-110
                  ${drawColor===c ? 'border-white scale-110' : 'border-transparent'}`}
                style={{ background: c }} />
            ))}
          </div>
          <input type="color" value={drawColor} onChange={e => onColorChange(e.target.value)}
            className="w-full h-8 rounded-lg cursor-pointer border border-white/10 bg-transparent" />
        </div>
      )}

      {/* Bottom-left info bar */}
      <div className="absolute bottom-3 left-3 z-30 flex items-center gap-2
                      bg-[#111116]/80 border border-white/[0.06] rounded-2xl px-4 py-2
                      backdrop-blur-xl text-[11px] text-white/30 font-mono shadow-lg">
        <span className="capitalize text-indigo-400/80 font-medium">{tool}</span>
        <span>·</span>
        <span>double-click to edit</span>
        <span>·</span>
        <span>scroll to zoom</span>
        {selectedCount>0&&<><span>·</span><span className="text-white/50">{selectedCount} selected</span></>}
      </div>
    </>
  );
}
