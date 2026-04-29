'use client';

import { SkillTask, RoleTask } from '@/types';
import { effectiveStatus } from '@/utils/taskUtils';
import { formatDatetime, formatDuration } from '@/utils/dateUtils';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { WindowPanel } from '@/components/ui/WindowPanel';
import { Button } from '@/components/ui/Button';
import { useStopwatchStore } from '@/store/useStopwatchStore';
import Link from 'next/link';
import { useState, useEffect } from 'react';

interface TaskCardProps {
  task: SkillTask | RoleTask;
  onComplete?: (taskId: string) => void;
  onEdit?: (taskId: string) => void;
  onDelete?: (taskId: string) => void;
  onToggleActive?: (taskId: string) => void;
  href?: string;
}

export function TaskCard({ task, onComplete, onEdit, onDelete, onToggleActive, href }: TaskCardProps) {
  const status = effectiveStatus(task);
  const { getTaskById } = useStopwatchStore();
  const [displayElapsed, setDisplayElapsed] = useState(task.elapsedSeconds);

  // Live update for running tasks
  useEffect(() => {
    const activeTask = getTaskById(task.id);
    if (!activeTask) {
      setDisplayElapsed(task.elapsedSeconds);
      return;
    }

    // Update every 100ms to show live timer
    const interval = setInterval(() => {
      const timeSinceStart = Math.floor((Date.now() - activeTask.startedAt) / 1000);
      const actualElapsed = activeTask.elapsedSeconds + timeSinceStart;
      setDisplayElapsed(actualElapsed);
    }, 100);

    return () => clearInterval(interval);
  }, [task.id, task.elapsedSeconds, getTaskById]);

  const priorityColor = {
    low: 'border-l-[#22C55E]',
    medium: 'border-l-[#EAB308]',
    high: 'border-l-[#EF4444]',
  }[task.priority];

  const content = (
    <div className={`border-l-4 ${priorityColor} pl-4 py-1`}>
      {/* Row 1: Title */}
      <h3 className="font-mono font-semibold text-[#F4F4F5] text-sm leading-snug break-words mb-1">
        {task.taskName}
      </h3>

      {/* Row 2: Badges */}
      <div className="flex gap-1.5 flex-wrap mb-3">
        {onToggleActive && (status === 'pending' || status === 'active') ? (
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleActive(task.id); }}
            className="cursor-pointer hover:opacity-80 transition-opacity"
          >
            <StatusBadge status={status} />
          </button>
        ) : (
          <StatusBadge status={status} />
        )}
        <PriorityBadge priority={task.priority} />
      </div>

      {/* Row 3: Description */}
      {task.taskDescription ? (
        <p className="text-xs text-[#52525B] mb-3 line-clamp-2 leading-relaxed">
          {task.taskDescription}
        </p>
      ) : null}

      {/* Row 4: Date range */}
      <div className="text-xs font-mono text-[#3D3D45] mb-4 leading-relaxed">
        <span>{formatDatetime(task.startDatetime)}</span>
        <span className="mx-1 text-[#2A2A30]">→</span>
        <span>{formatDatetime(task.endDatetime)}</span>
      </div>

      {/* Row 5: Divider */}
      <div className="border-t border-[#1E1E24] mb-3" />

      {/* Row 6: Timer + Score + Actions */}
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-mono">
          <span className="text-[#EF4444]">⏱ {formatDuration(displayElapsed)}</span>
          <span className="text-[#2A2A30] mx-1">|</span>
          <span className="text-[#52525B]">SCORE {task.score}/100</span>
        </div>
        <div className="flex gap-1 items-center flex-shrink-0">
          {onComplete && status !== 'completed' && (
            <Button variant="primary" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onComplete(task.id); }}>✓</Button>
          )}
          {onEdit && status !== 'completed' && (
            <Button variant="secondary" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(task.id); }}>✎</Button>
          )}
          {onDelete && status !== 'completed' && (
            <Button variant="danger" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(task.id); }}>✕</Button>
          )}
          {status === 'completed' && (
            <span className="text-[#22C55E] font-bold text-sm">✓✓</span>
          )}
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href}>
        <WindowPanel className="cursor-pointer hover:border-[#7C3AED]/50 hover:shadow-[0_0_16px_rgba(124,58,237,0.15)] transition-all duration-200">
          {content}
        </WindowPanel>
      </Link>
    );
  }

  return <WindowPanel>{content}</WindowPanel>;
}
