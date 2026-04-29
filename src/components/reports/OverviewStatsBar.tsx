'use client';

import { WindowPanel } from '@/components/ui/WindowPanel';
import { useSkillStore } from '@/store/useSkillStore';
import { useRoleStore } from '@/store/useRoleStore';
import { computeStreak } from '@/utils/taskUtils';

export function OverviewStatsBar() {
  const skillTasks = useSkillStore((s) => s.skillTasks);
  const roleTasks = useRoleStore((s) => s.roleTasks);
  const skills = useSkillStore((s) => s.skills);

  const allTasks = [...skillTasks, ...roleTasks];
  const completed = allTasks.filter((t) => t.status === 'completed').length;
  const streak = computeStreak(allTasks);

  return (
    <div className="grid grid-cols-4 gap-4 mb-6">
      <WindowPanel title="TOTAL TASKS">
        <div className="text-3xl font-mono font-bold text-[#F4F4F5]">{allTasks.length}</div>
      </WindowPanel>
      <WindowPanel title="COMPLETED">
        <div className="text-3xl font-mono font-bold text-[#22C55E]">{completed}</div>
      </WindowPanel>
      <WindowPanel title="SKILLS">
        <div className="text-3xl font-mono font-bold text-[#7C3AED]">{skills.length}</div>
      </WindowPanel>
      <WindowPanel title="STREAK">
        <div className="text-3xl font-mono font-bold text-[#F59E0B]">{streak}d</div>
      </WindowPanel>
    </div>
  );
}
