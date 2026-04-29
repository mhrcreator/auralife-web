'use client';

import { useState, useEffect } from 'react';
import { RoadmapNode } from '@/types';
import { useRoadmapStore } from '@/store/useRoadmapStore';
import { Bold, Italic, Underline, Strikethrough, Link as LinkIcon, Lock, Unlock } from 'lucide-react';

interface Props {
  selectedIds: string[];
  roadmapId: string;
}

const PRESET_COLORS = [
  '#6366F1','#8B5CF6','#A78BFA','#60A5FA','#34D399',
  '#F472B6','#FB923C','#FBBF24','#F87171','#E2E8F0',
];

const TEXT_COLORS = ['#FFFFFF','#1A1A1A','#FDE68A','#86EFAC','#93C5FD'];

const SHAPE_OPTIONS: { value: RoadmapNode['shape']; label: string; icon: string }[] = [
  { value:'rect',           label:'Rectangle',     icon:'⬛' },
  { value:'round',          label:'Rounded',       icon:'▢' },
  { value:'circle',         label:'Circle',        icon:'⬤' },
  { value:'diamond',        label:'Diamond',       icon:'◆' },
  { value:'sticky',         label:'Sticky',        icon:'📝' },
  { value:'text',           label:'Text',          icon:'T'  },
  { value:'hexagon',        label:'Hexagon',       icon:'⬡' },
  { value:'pill',           label:'Pill',          icon:'⬜' },
  { value:'parallelogram',  label:'Parallel',      icon:'▱' },
  { value:'triangle-up',    label:'Triangle Up',   icon:'▲' },
  { value:'triangle-down',  label:'Triangle Down', icon:'▼' },
  { value:'star',           label:'Star',          icon:'⭐' },
  { value:'cloud',          label:'Cloud',         icon:'☁️' },
  { value:'tag',            label:'Tag',           icon:'🏷️' },
  { value:'capsule',        label:'Capsule',       icon:'💊' },
];

export function NodePropertiesPanel({ selectedIds, roadmapId }: Props) {
  const { updateNode, getNodesByRoadmapId } = useRoadmapStore();
  const [node, setNode] = useState<RoadmapNode|null>(null);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkValue, setLinkValue] = useState('');

  useEffect(() => {
    if (selectedIds.length !== 1) { setNode(null); return; }
    const nodes = getNodesByRoadmapId(roadmapId);
    const foundNode = nodes.find(n => n.id === selectedIds[0]) || null;
    setNode(foundNode);
    if (foundNode?.link) setLinkValue(foundNode.link);
  }, [selectedIds, roadmapId, getNodesByRoadmapId]);

  // Sync live updates from store
  useEffect(() => {
    if (!node) return;
    const unsub = useRoadmapStore.subscribe((state) => {
      const updated = state.roadmapNodes.find(n => n.id === node.id);
      if (updated) setNode({...updated});
    });
    return unsub;
  }, [node?.id]);

  if (!node) return null;

  const update = (updates: Partial<RoadmapNode>) => {
    updateNode(node.id, updates);
    setNode(prev => prev ? {...prev, ...updates} : prev);
  };

  const toggleBold = () => update({ fontWeight: node.fontWeight === 'bold' ? 'normal' : 'bold' });
  const toggleItalic = () => update({ fontStyle: node.fontStyle === 'italic' ? 'normal' : 'italic' });
  const toggleUnderline = () => update({ textDecoration: node.textDecoration === 'underline' ? 'none' : 'underline' });
  const toggleStrikethrough = () => update({ textDecoration: node.textDecoration === 'line-through' ? 'none' : 'line-through' });
  const toggleLock = () => update({ locked: !node.locked });

  const saveLink = () => {
    update({ link: linkValue.trim() || undefined });
    setShowLinkInput(false);
  };

  return (
    <div className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-72
                    bg-[#111116]/95 border border-white/[0.08] rounded-2xl p-4
                    backdrop-blur-xl shadow-[0_12px_48px_rgba(0,0,0,0.7)]
                    flex flex-col gap-3 max-h-[85vh] overflow-y-auto overflow-x-hidden custom-scrollbar">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-[9px] font-mono text-white/30 uppercase tracking-widest">Properties</div>
        <button
          onClick={toggleLock}
          className={`p-1 rounded-lg transition-all ${
            node.locked 
              ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30' 
              : 'text-white/40 hover:text-white hover:bg-white/10'
          }`}
          title={node.locked ? 'Unlock' : 'Lock'}
        >
          {node.locked ? <Lock size={13} /> : <Unlock size={13} />}
        </button>
      </div>

      {/* Shape */}
      <div>
        <div className="text-[9px] text-white/40 mb-1.5 px-1">Shape</div>
        <div className="grid grid-cols-3 gap-1">
          {SHAPE_OPTIONS.map(s => (
            <button key={s.value} onClick={() => update({shape:s.value})}
              title={s.label}
              className={`h-8 flex items-center justify-center rounded-lg text-sm transition-all
                ${node.shape===s.value
                  ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/40'
                  : 'text-white/40 hover:text-white hover:bg-white/[0.06] border border-transparent'}`}>
              <span className={s.value==='text'?'font-bold text-[11px]':''}>{s.icon}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Text Formatting */}
      <div>
        <div className="text-[9px] text-white/40 mb-1.5 px-1">Format</div>
        <div className="flex gap-1">
          <button
            onClick={toggleBold}
            className={`flex-1 h-8 flex items-center justify-center rounded-lg transition-all ${
              node.fontWeight === 'bold'
                ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/40'
                : 'text-white/40 hover:text-white hover:bg-white/10 border border-transparent'
            }`}
            title="Bold"
          >
            <Bold size={14} />
          </button>
          <button
            onClick={toggleItalic}
            className={`flex-1 h-8 flex items-center justify-center rounded-lg transition-all ${
              node.fontStyle === 'italic'
                ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/40'
                : 'text-white/40 hover:text-white hover:bg-white/10 border border-transparent'
            }`}
            title="Italic"
          >
            <Italic size={14} />
          </button>
          <button
            onClick={toggleUnderline}
            className={`flex-1 h-8 flex items-center justify-center rounded-lg transition-all ${
              node.textDecoration === 'underline'
                ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/40'
                : 'text-white/40 hover:text-white hover:bg-white/10 border border-transparent'
            }`}
            title="Underline"
          >
            <Underline size={14} />
          </button>
          <button
            onClick={toggleStrikethrough}
            className={`flex-1 h-8 flex items-center justify-center rounded-lg transition-all ${
              node.textDecoration === 'line-through'
                ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/40'
                : 'text-white/40 hover:text-white hover:bg-white/10 border border-transparent'
            }`}
            title="Strikethrough"
          >
            <Strikethrough size={14} />
          </button>
        </div>
      </div>

      {/* Letter Case & Alignment Combined */}
      <div>
        <div className="text-[9px] text-white/40 mb-1.5 px-1">Case & Align</div>
        <div className="grid grid-cols-4 gap-1 mb-1.5">
          {(['none', 'uppercase', 'lowercase', 'capitalize'] as const).map(transform => (
            <button
              key={transform}
              onClick={() => update({ textTransform: transform })}
              className={`h-7 flex items-center justify-center rounded-lg text-[9px] font-medium transition-all ${
                (node.textTransform || 'none') === transform
                  ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/40'
                  : 'text-white/40 hover:text-white hover:bg-white/10 border border-transparent'
              }`}
              title={transform.charAt(0).toUpperCase() + transform.slice(1)}
            >
              {transform === 'none' ? 'Aa' : transform === 'uppercase' ? 'AA' : transform === 'lowercase' ? 'aa' : 'Aa'}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-6 gap-1">
          {(['left', 'center', 'right'] as const).map(align => (
            <button
              key={align}
              onClick={() => update({ textAlign: align })}
              className={`h-7 flex items-center justify-center rounded-lg text-[9px] transition-all ${
                (node.textAlign || 'center') === align
                  ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/40'
                  : 'text-white/40 hover:text-white hover:bg-white/10 border border-transparent'
              }`}
              title={align}
            >
              {align === 'left' ? '⬅' : align === 'center' ? '↔' : '➡'}
            </button>
          ))}
          {(['top', 'middle', 'bottom'] as const).map(align => (
            <button
              key={align}
              onClick={() => update({ verticalAlign: align })}
              className={`h-7 flex items-center justify-center rounded-lg text-[9px] transition-all ${
                (node.verticalAlign || 'middle') === align
                  ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/40'
                  : 'text-white/40 hover:text-white hover:bg-white/10 border border-transparent'
              }`}
              title={align}
            >
              {align === 'top' ? '⬆' : align === 'middle' ? '↕' : '⬇'}
            </button>
          ))}
        </div>
      </div>

      {/* Link */}
      <div>
        <div className="text-[9px] text-white/40 mb-1.5 px-1">Link</div>
        {!showLinkInput ? (
          <button
            onClick={() => setShowLinkInput(true)}
            className={`w-full h-8 flex items-center justify-center gap-2 rounded-lg transition-all ${
              node.link
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-500/30'
                : 'text-white/40 hover:text-white hover:bg-white/10 border border-white/10'
            }`}
          >
            <LinkIcon size={13} />
            <span className="text-[10px]">{node.link ? 'Edit' : 'Add'}</span>
          </button>
        ) : (
          <div className="flex gap-1">
            <input
              type="url"
              value={linkValue}
              onChange={(e) => setLinkValue(e.target.value)}
              placeholder="https://..."
              className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-lg px-2 py-1
                         text-white/80 text-[10px] outline-none focus:border-indigo-500/50"
              autoFocus
            />
            <button
              onClick={saveLink}
              className="px-2 py-1 bg-indigo-500/25 text-indigo-300 rounded-lg text-[10px] hover:bg-indigo-500/35 transition-all"
            >
              ✓
            </button>
            <button
              onClick={() => setShowLinkInput(false)}
              className="px-2 py-1 text-white/40 hover:text-white hover:bg-white/10 rounded-lg text-[10px] transition-all"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Colors Combined */}
      <div>
        <div className="text-[9px] text-white/40 mb-1.5 px-1">Colors</div>
        <div className="grid grid-cols-5 gap-1 mb-1.5">
          {PRESET_COLORS.map(c => (
            <button key={c} onClick={() => update({colorHex:c})}
              className={`w-full aspect-square rounded-lg border-2 transition-all hover:scale-105
                ${node.colorHex===c ? 'border-white scale-105' : 'border-transparent'}`}
              style={{background:c}} />
          ))}
        </div>
        <div className="flex gap-1.5">
          {TEXT_COLORS.map(c => (
            <button key={c} onClick={() => update({textColorHex:c})}
              className={`w-7 h-7 rounded-lg border-2 transition-all hover:scale-105 flex-shrink-0
                ${node.textColorHex===c ? 'border-indigo-400 scale-105' : 'border-white/10'}`}
              style={{background:c}} />
          ))}
        </div>
      </div>

      {/* Border */}
      <div>
        <div className="text-[9px] text-white/40 mb-1.5 px-1">Border</div>
        <div className="grid grid-cols-2 gap-1.5">
          <input
            type="number"
            value={node.borderWidth || 0}
            min="0"
            max="20"
            onChange={e => update({ borderWidth: Number(e.target.value) })}
            placeholder="Width"
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-2 py-1
                       text-white/70 text-[10px] outline-none focus:border-indigo-500/50"
          />
          <input
            type="color"
            value={node.borderColor || '#FFFFFF'}
            onChange={e => update({ borderColor: e.target.value })}
            className="w-full h-[26px] rounded-lg cursor-pointer border border-white/10 bg-transparent"
          />
        </div>
      </div>

      {/* Font size */}
      <div>
        <div className="text-[9px] text-white/40 mb-1.5 px-1">Font — {node.fontSize}px</div>
        <input type="range" min="8" max="48" value={node.fontSize}
          onChange={e => update({fontSize:Number(e.target.value)})}
          className="w-full accent-indigo-400 h-1.5" />
      </div>

      {/* Size */}
      <div>
        <div className="text-[9px] text-white/40 mb-1.5 px-1">Size</div>
        <div className="grid grid-cols-2 gap-1.5">
          <input type="number" value={Math.round(node.width)} min="40" max="800"
            onChange={e => update({width:Number(e.target.value)})}
            placeholder="W"
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-2 py-1
                       text-white/70 text-[10px] outline-none focus:border-indigo-500/50" />
          <input type="number" value={Math.round(node.height)} min="30" max="600"
            onChange={e => update({height:Number(e.target.value)})}
            placeholder="H"
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-2 py-1
                       text-white/70 text-[10px] outline-none focus:border-indigo-500/50" />
        </div>
      </div>
    </div>
  );
}
