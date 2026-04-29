'use client';

import { Roadmap } from '@/types';
import { WindowPanel } from '@/components/ui/WindowPanel';
import Link from 'next/link';

interface RoadmapCardProps {
  roadmap: Roadmap;
  nodeCount?: number;
  connectionCount?: number;
  onEdit?: (roadmapId: string) => void;
  onDelete?: (roadmapId: string) => void;
}

export function RoadmapCard({ roadmap, nodeCount = 0, connectionCount = 0, onEdit, onDelete }: RoadmapCardProps) {
  return (
    <Link href={`/roadmap/${roadmap.id}`}>
      <WindowPanel className="cursor-pointer hover:border-[#7C3AED]/50 transition-colors h-full">
        <div className="flex flex-col justify-between h-full min-w-0">
          <div>
            <h3 className="font-mono font-semibold text-[#F4F4F5] truncate">{roadmap.title}</h3>
            <p className="text-xs text-[#A1A1AA] line-clamp-2 truncate">{roadmap.description}</p>
          </div>

          <div className="mt-2">
            <div className="text-xs font-mono text-[#52525B] mb-2">{nodeCount} NODES | {connectionCount} CONNECTIONS</div>
            {(onEdit || onDelete) && (
              <div className="flex gap-2 pt-2 border-t border-[#2A2A30]" onClick={(e) => e.preventDefault()}>
                {onEdit && <button onClick={() => onEdit(roadmap.id)} className="flex-1 px-2 py-1 bg-[#1A1A1F] rounded text-xs">✎</button>}
                {onDelete && <button onClick={() => onDelete(roadmap.id)} className="flex-1 px-2 py-1 bg-[#1A1A1F] rounded text-xs text-[#EF4444]">✕</button>}
              </div>
            )}
          </div>
        </div>
      </WindowPanel>
    </Link>
  );
}
