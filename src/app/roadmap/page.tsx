'use client';

import { useState } from 'react';
import { useRoadmapStore } from '@/store/useRoadmapStore';
import { Button } from '@/components/ui/Button';
import { RoadmapCard } from '@/components/roadmap/RoadmapCard';
import { AddRoadmapModal } from '@/components/roadmap/AddRoadmapModal';
import { EmptyState } from '@/components/common/EmptyState';

export default function RoadmapPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const roadmaps = useRoadmapStore((s) => s.roadmaps);
  const nodes = useRoadmapStore((s) => s.roadmapNodes);
  const connections = useRoadmapStore((s) => s.roadmapConnections);
  const { addRoadmap, deleteRoadmap } = useRoadmapStore();

  // Filter out role-canvas roadmaps (auto-created for role detail pages)
  const userRoadmaps = roadmaps.filter((r) => !r.title.startsWith('role-canvas-'));

  return (
    <div className="container mx-auto max-w-5xl px-4 md:px-0 space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-lg sm:text-2xl md:text-3xl font-mono uppercase tracking-widest">[ ROADMAP BOARDS ]</h1>
        <Button variant="primary" onClick={() => setIsModalOpen(true)} className="px-4 py-2 rounded-lg shadow-md min-w-[120px]">
          + NEW BOARD
        </Button>
      </div>

      {userRoadmaps.length === 0 ? (
        <EmptyState message="NO ROADMAPS CREATED" action={{ label: 'CREATE BOARD', onClick: () => setIsModalOpen(true) }} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {userRoadmaps.map((roadmap) => (
            <div key={roadmap.id} className="min-h-[12rem] sm:min-h-[14rem] md:min-h-[16rem] flex-none min-w-0">
              <RoadmapCard
                roadmap={roadmap}
                nodeCount={nodes.filter((n) => n.roadmapId === roadmap.id).length}
                connectionCount={connections.filter((c) => c.roadmapId === roadmap.id).length}
                onDelete={() => deleteRoadmap(roadmap.id)}
              />
            </div>
          ))}
        </div>
      )}

      <AddRoadmapModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={(data) => addRoadmap(data)} />
    </div>
  );
}
