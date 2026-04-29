'use client';

import { useEffect, useState } from 'react';
import { useUIStore } from '@/store/useUIStore';
import { useSkillStore } from '@/store/useSkillStore';
import { useRoleStore } from '@/store/useRoleStore';
import { computeStreak } from '@/utils/taskUtils';
import { Menu } from 'lucide-react';

export function Topbar() {
  const [currentTime, setCurrentTime] = useState('');
  const { setCurrentTime: setUITime, toggleMobileSidebar } = useUIStore();
  const skillTasks = useSkillStore((s) => s.skillTasks);
  const roleTasks = useRoleStore((s) => s.roleTasks);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
      setCurrentTime(time);
      setUITime(time);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, [setUITime]);

  const allTasks = [...skillTasks, ...roleTasks];
  const activeCount = allTasks.filter((t) => {
    const now = Date.now();
    return now >= t.startDatetime && now < t.endDatetime && t.status !== 'completed';
  }).length;
  const completedCount = allTasks.filter((t) => t.status === 'completed').length;
  const streak = computeStreak(allTasks);

  return (
    <div className="fixed top-0 left-0 right-0 h-12 bg-[#0D0D0F] border-b border-[#2A2A30] px-3 md:px-4 flex items-center z-20">
      <div className="flex items-center gap-3">
        <button
          aria-label="Open menu"
          onClick={() => toggleMobileSidebar && toggleMobileSidebar()}
          className="md:hidden p-2 rounded bg-[#131316] border border-[#2A2A30]"
        >
          <Menu size={18} />
        </button>
        <div className="font-mono text-sm tracking-widest text-[#7C3AED] whitespace-nowrap">
          ○ AURA LIFE
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3 text-xs font-mono text-[#A1A1AA] min-w-0">
        <div className="hidden sm:flex items-center gap-3 flex-shrink-0">
          <span>TASKS: {allTasks.length}</span>
          <span>│</span>
          <span>ACTIVE: {activeCount}</span>
          <span>│</span>
          <span>STREAK: {streak}d</span>
          <span>│</span>
        </div>
        <div className="text-xs font-mono flex-shrink-0">{currentTime}</div>
        <div className="hidden sm:flex gap-1 flex-shrink-0">
          <span className="pulse-1">●</span>
          <span className="pulse-2">●</span>
          <span className="pulse-3">●</span>
        </div>
      </div>
    </div>
  );
}
