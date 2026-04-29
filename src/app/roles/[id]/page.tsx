'use client';

import { useState, useEffect, use, useRef, useCallback } from 'react';
import { useRoleStore } from '@/store/useRoleStore';
import { useRoadmapStore } from '@/store/useRoadmapStore';
import { Button } from '@/components/ui/Button';
import { TaskCard } from '@/components/common/TaskCard';
import { AddRoleTaskModal } from '@/components/roles/AddRoleTaskModal';
import { FilterPills } from '@/components/common/FilterPills';
import { RoadmapCanvas, RoadmapCanvasHandle, CanvasTool } from '@/components/roadmap/RoadmapCanvas';
import { CanvasToolbar } from '@/components/roadmap/CanvasToolbar';
import { NodePropertiesPanel } from '@/components/roadmap/NodePropertiesPanel';
import { effectiveStatus } from '@/utils/taskUtils';
import Link from 'next/link';

export default function RoleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const p = use(params);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [mounted, setMounted] = useState(false);
  const [canvasRoadmapId, setCanvasRoadmapId] = useState<string | null>(null);

  // Canvas state — same as roadmap page
  const canvasRef = useRef<RoadmapCanvasHandle>(null);
  const [tool, setTool] = useState<CanvasTool>('select');
  const [drawColor, setDrawColor] = useState('#A78BFA');
  const [drawWidth, setDrawWidth] = useState(4);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const handleSelectionChange = useCallback((ids: string[]) => setSelectedIds(ids), []);

  useEffect(() => {
    setMounted(true);
  }, []);

  const role = useRoleStore((s) => s.getRoleTypeById(p.id));
  const tasks = useRoleStore((s) => s.getTasksByRoleTypeId(p.id));
  const { addRoleTask, deleteRoleTask, completeRoleTask, toggleRoleTaskActive } = useRoleStore();

  // Auto-create a dedicated roadmap for this role's canvas
  const { roadmaps, addRoadmap } = useRoadmapStore();
  useEffect(() => {
    if (!mounted || !role) return;
    const canvasKey = `role-canvas-${p.id}`;
    const existing = roadmaps.find((r) => r.title === canvasKey);
    if (existing) {
      setCanvasRoadmapId(existing.id);
    } else {
      addRoadmap({
        title: canvasKey,
        description: `Canvas for role: ${role.name}`,
        backgroundColor: '#0D0D0F',
      });
    }
  }, [mounted, role, roadmaps, p.id, addRoadmap]);

  // After addRoadmap, pick up the new id
  useEffect(() => {
    if (!mounted || !role) return;
    const canvasKey = `role-canvas-${p.id}`;
    const existing = roadmaps.find((r) => r.title === canvasKey);
    if (existing && !canvasRoadmapId) {
      setCanvasRoadmapId(existing.id);
    }
  }, [roadmaps, mounted, role, p.id, canvasRoadmapId]);

  // Keyboard shortcuts — same as roadmap page
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const map: Record<string, CanvasTool> = {
        v: 'select', h: 'pan', p: 'draw', e: 'eraser',
        r: 'rect', c: 'circle', d: 'diamond', t: 'text', a: 'connect',
      };
      if (map[e.key.toLowerCase()]) setTool(map[e.key.toLowerCase()]);
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); canvasRef.current?.undo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (mounted && !role)
    return (
      <div className="space-y-6 page-enter">
        <div className="flex items-center gap-4">
          <Link href="/roles">
            <Button variant="secondary">← ROLES</Button>
          </Link>
          <h1 className="text-2xl font-mono font-bold">Role not found</h1>
        </div>
      </div>
    );

  const filteredTasks = (filterStatus === 'ALL' ? tasks : tasks.filter((t) => effectiveStatus(t).toUpperCase() === filterStatus)).sort((a, b) => {
    const statusA = effectiveStatus(a);
    const statusB = effectiveStatus(b);
    // Active tasks first, then others
    if (statusA === 'active' && statusB !== 'active') return -1;
    if (statusA !== 'active' && statusB === 'active') return 1;
    return 0;
  });

  const roleId = mounted && role ? role.id : undefined;

  return (
    <div className="flex flex-col h-full page-enter">
      {/* Header */}
      <div className="flex items-center gap-4 pl-16 pr-3 sm:pr-4 md:pr-6 py-4 border-b border-[#2A2A30] flex-shrink-0 bg-[#0D0D0F] relative z-10">
        <Link href="/roles">
          <Button variant="secondary">← ROLES</Button>
        </Link>
        <h1 className="text-xl sm:text-2xl font-mono font-bold">
          {mounted && role ? (
            <>{role.iconEmoji} {role.name}</>
          ) : (
            <span className="opacity-0">Loading</span>
          )}
        </h1>
      </div>

      {/* Canvas Section — exact same as roadmap page */}
      <div className="relative flex-shrink-0" style={{ height: '420px' }}>
        {canvasRoadmapId ? (
          <>
            <RoadmapCanvas
              ref={canvasRef}
              roadmapId={canvasRoadmapId}
              tool={tool}
              drawColor={drawColor}
              drawWidth={drawWidth}
              onSelectionChange={handleSelectionChange}
            />
            <CanvasToolbar
              roadmapId={canvasRoadmapId}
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
              hideBackButton
              isPropertiesPanelOpen={selectedIds.length === 1}
            />
            <NodePropertiesPanel
              selectedIds={selectedIds}
              roadmapId={canvasRoadmapId}
            />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#08080B]">
            <span className="text-xs font-mono text-[#2A2A30]">Loading canvas...</span>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="border-t border-[#2A2A30] flex-shrink-0" />

      {/* Tasks Section */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 md:px-6 py-6 space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <FilterPills filters={['ALL', 'PENDING', 'ACTIVE', 'COMPLETED', 'OVERDUE']} selected={filterStatus} onChange={setFilterStatus} />
          <Button variant="primary" onClick={() => setIsModalOpen(true)} className="ml-auto flex-shrink-0">
            + ADD TASK
          </Button>
        </div>

        <div className="flex flex-wrap gap-4">
          {filteredTasks.map((task) => (
            <div key={task.id} className="w-full sm:w-[360px]">
              <TaskCard
                task={task}
                href={roleId ? `/roles/${roleId}/tasks/${task.id}` : '#'}
                onComplete={() => completeRoleTask(task.id)}
                onDelete={() => deleteRoleTask(task.id)}
                onToggleActive={() => toggleRoleTaskActive(task.id)}
              />
            </div>
          ))}
        </div>
      </div>

      <AddRoleTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={(data) => {
          if (!roleId) return;
          addRoleTask({ ...data, roleTypeId: roleId, status: 'pending', elapsedSeconds: 0, completedAt: null });
        }}
      />
    </div>
  );
}
