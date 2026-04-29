'use client';

import { useState } from 'react';
import { RoadmapNode } from '@/types';
import { Input } from '@/components/ui/Input';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

interface NodeEditOverlayProps {
  node: RoadmapNode | null;
  onUpdate: (updates: Partial<RoadmapNode>) => void;
  onClose: () => void;
}

export function NodeEditOverlay({ node, onUpdate, onClose }: NodeEditOverlayProps) {
  const [text, setText] = useState(node?.text || '');
  const [color, setColor] = useState(node?.colorHex || '#6750A4');
  const [shape, setShape] = useState(node?.shape || 'rect');
  const [fontSize, setFontSize] = useState(node?.fontSize || 14);

  if (!node) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center" onClick={onClose}>
      <div className="bg-[#131316] border border-[#2A2A30] rounded p-4 w-96 space-y-4" onClick={(e) => e.stopPropagation()}>
        <Input label="Text" value={text} onChange={(e) => setText(e.target.value)} />
        <Select label="Shape" value={shape} onChange={(e) => setShape(e.target.value as 'rect' | 'circle' | 'diamond')} options={[
          { value: 'rect', label: 'Rectangle' },
          { value: 'circle', label: 'Circle' },
          { value: 'diamond', label: 'Diamond' },
        ]} />
        <div>
          <label className="text-xs font-mono text-[#A1A1AA] uppercase tracking-wider">Color</label>
          <ColorPicker value={color} onChange={setColor} />
        </div>
        <Input label="Font Size" type="number" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} min="8" max="32" />
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            CANCEL
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onUpdate({ text, colorHex: color, shape, fontSize });
              onClose();
            }}
            className="flex-1"
          >
            UPDATE
          </Button>
        </div>
      </div>
    </div>
  );
}
