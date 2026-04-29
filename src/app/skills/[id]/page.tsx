"use client";

import { useState, useEffect, use } from 'react';
import { useSkillStore } from '@/store/useSkillStore';
import { Button } from '@/components/ui/Button';
import { TaskCard } from '@/components/common/TaskCard';
import { AddSkillTaskModal } from '@/components/skills/AddSkillTaskModal';
import { FilterPills } from '@/components/common/FilterPills';
import { WindowPanel } from '@/components/ui/WindowPanel';
import { XPProgressBar } from '@/components/ui/XPProgressBar';
import { computeLevel } from '@/utils/skillUtils';
import { effectiveStatus } from '@/utils/taskUtils';
import Link from 'next/link';

export default function SkillDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const p = use(params);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const skill = useSkillStore((s) => s.getSkillById(p.id));
  const tasks = useSkillStore((s) => s.getTasksBySkillId(p.id));
  const { addSkillTask, deleteSkillTask, completeSkillTask, toggleSkillTaskActive } = useSkillStore();

  if (mounted && !skill) return <div>Skill not found</div>;

  const filteredTasks = (filterStatus === 'ALL' ? tasks : tasks.filter((t) => effectiveStatus(t).toUpperCase() === filterStatus)).sort((a, b) => {
    const statusA = effectiveStatus(a);
    const statusB = effectiveStatus(b);
    // Active tasks first, then others
    if (statusA === 'active' && statusB !== 'active') return -1;
    if (statusA !== 'active' && statusB === 'active') return 1;
    return 0;
  });

  const skillId = mounted && skill ? skill.id : undefined;

  return (
    <div className="space-y-6 page-enter">
      <div className="flex items-center gap-4">
        <Link href="/skills">
          <Button variant="secondary">← SKILLS</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-mono font-bold">
            {mounted && skill ? (
              <>
                {skill.iconEmoji} {skill.name}
              </>
            ) : (
              <span className="opacity-0">Loading</span>
            )}
          </h1>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-sm font-mono font-bold">{mounted && skill ? `LV.${computeLevel(skill.xp)}` : <span className="opacity-0">LV</span>}</span>
            {mounted && skill ? (
              <XPProgressBar current={skill.xp} max={100} colorHex={skill.colorHex} />
            ) : (
              <div className="w-32 h-2 bg-white/5 rounded" />
            )}
          </div>
        </div>
      </div>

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
              href={skillId ? `/skills/${skillId}/tasks/${task.id}` : '#'}
              onComplete={() => completeSkillTask(task.id)}
              onDelete={() => deleteSkillTask(task.id)}
              onToggleActive={() => toggleSkillTaskActive(task.id)}
            />
          </div>
        ))}
      </div>

      <AddSkillTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={(data) => {
        if (!skillId) return;
        addSkillTask({ ...data, skillId: skillId, status: 'pending', elapsedSeconds: 0, completedAt: null });
      }} />
    </div>
  );
}
