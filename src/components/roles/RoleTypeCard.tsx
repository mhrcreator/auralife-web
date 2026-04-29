'use client';

import { RoleType } from '@/types';
import { WindowPanel } from '@/components/ui/WindowPanel';
import Link from 'next/link';

interface RoleTypeCardProps {
  role: RoleType;
  taskCount?: number;
  onEdit?: (roleId: string) => void;
  onDelete?: (roleId: string) => void;
}

export function RoleTypeCard({ role, taskCount = 0, onEdit, onDelete }: RoleTypeCardProps) {
  return (
    <Link href={`/roles/${role.id}`}>
      <WindowPanel className="cursor-pointer hover:border-[#7C3AED]/50 transition-colors h-full">
        <div className="flex flex-col justify-between h-full min-w-0">
          <div className="text-3xl sm:text-4xl text-center">{role.iconEmoji}</div>
          <div className="min-w-0">
            <h3 className="font-mono font-semibold text-center text-[#F4F4F5] truncate">{role.name}</h3>
            <div className="text-xs text-center text-[#52525B] font-mono">{taskCount} TASKS</div>
          </div>
          {(onEdit || onDelete) && (
            <div className="flex gap-2 pt-2 border-t border-[#2A2A30]" onClick={(e) => e.preventDefault()}>
              {onEdit && (
                <button onClick={() => onEdit(role.id)} className="flex-1 px-2 py-1 bg-[#1A1A1F] hover:bg-[#2A2A30] rounded text-xs text-[#A1A1AA]">
                  ✎
                </button>
              )}
              {onDelete && !role.isDefault && (
                <button onClick={() => onDelete(role.id)} className="flex-1 px-2 py-1 bg-[#1A1A1F] hover:bg-[#EF4444]/20 rounded text-xs text-[#EF4444]">
                  ✕
                </button>
              )}
            </div>
          )}
        </div>
      </WindowPanel>
    </Link>
  );
}
