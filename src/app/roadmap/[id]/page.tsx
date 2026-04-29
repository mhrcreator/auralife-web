"use client";

import { useRef, useState, useCallback, useEffect, use } from 'react';
import { useRoadmapStore } from '@/store/useRoadmapStore';
import { RoadmapCanvas, RoadmapCanvasHandle, CanvasTool } from '@/components/roadmap/RoadmapCanvas';
import { CanvasToolbar } from '@/components/roadmap/CanvasToolbar';
import { NodePropertiesPanel } from '@/components/roadmap/NodePropertiesPanel';

export default function RoadmapDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const p = use(params);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const roadmap = useRoadmapStore((s) => s.getRoadmapById(p.id));
  const canvasRef = useRef<RoadmapCanvasHandle>(null);

  const [tool, setTool] = useState<CanvasTool>('select');
  const [drawColor, setDrawColor] = useState('#A78BFA');
  const [drawWidth, setDrawWidth] = useState(4);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const map: Record<string, CanvasTool> = {
        v:'select', h:'pan', p:'draw', e:'eraser',
        r:'rect', c:'circle', d:'diamond', t:'text', a:'connect',
      };
      if (map[e.key.toLowerCase()]) setTool(map[e.key.toLowerCase()]);
      if ((e.ctrlKey||e.metaKey) && e.key==='z') { e.preventDefault(); canvasRef.current?.undo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSelectionChange = useCallback((ids: string[]) => {
    setSelectedIds(ids);
  }, []);

  if (mounted && !roadmap) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-white/40 text-sm font-mono">Roadmap not found</div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <RoadmapCanvas
        ref={canvasRef}
        roadmapId={p.id}
        tool={tool}
        drawColor={drawColor}
        drawWidth={drawWidth}
        onSelectionChange={handleSelectionChange}
      />
      <CanvasToolbar
        roadmapId={p.id}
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
        isPropertiesPanelOpen={selectedIds.length === 1}
      />
      <NodePropertiesPanel
        selectedIds={selectedIds}
        roadmapId={p.id}
      />
    </div>
  );
}
