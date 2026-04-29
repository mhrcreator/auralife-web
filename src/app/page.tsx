'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSkillStore } from '@/store/useSkillStore';
import { useRoleStore } from '@/store/useRoleStore';
import { WindowPanel } from '@/components/ui/WindowPanel';
import { SkillCard } from '@/components/skills/SkillCard';
import { EmptyState } from '@/components/common/EmptyState';
import { getGreeting, formatDate } from '@/utils/dateUtils';

export default function DashboardPage() {
  const router = useRouter();
  const [greeting, setGreeting] = useState('');
  const skills = useSkillStore((s) => s.skills);
  const skillTasks = useSkillStore((s) => s.skillTasks);
  const roleTasks = useRoleStore((s) => s.roleTasks);

  useEffect(() => {
    setGreeting(getGreeting());
  }, []);

  const allTasks = [...skillTasks, ...roleTasks].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 10);

  return (
    <div className="space-y-6 page-enter">
      {/* Greeting + Role Time Note */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        {/* Left: Greeting */}
        <div className="space-y-2 flex-1">
          <h1 className="text-2xl sm:text-3xl font-mono font-bold">{greeting} 👋</h1>
          <p className="text-xs font-mono text-[#52525B]">// your productivity dashboard</p>
          <p className="text-xs font-mono text-[#52525B]">{formatDate(Date.now())}</p>
        </div>

        {/* Right: Daily Minimum Time Note */}
        <div className="sm:w-72 flex-shrink-0">
          <WindowPanel title="[ DAILY MINIMUMS ]">
            <div className="space-y-3">
              <p className="text-xs font-mono text-[#52525B] mb-3">// minimum time per role</p>
              {[
                { emoji: '🌾', role: 'Agriculture',       time: '6h 00m', color: '#2E7D32', bar: 100 },
                { emoji: '🎬', role: 'Content Creation',  time: '2h 00m', color: '#7B1FA2', bar: 33  },
                { emoji: '💻', role: 'Code',              time: '2h 00m', color: '#0277BD', bar: 33  },
              ].map(({ emoji, role, time, color, bar }) => (
                <div key={role} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#A1A1AA] flex items-center gap-1.5">
                      <span>{emoji}</span>
                      <span>{role}</span>
                    </span>
                    <span className="text-xs font-mono font-bold" style={{ color }}>
                      {time}
                    </span>
                  </div>
                  <div className="h-1 rounded-full bg-[#1E1E24] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${bar}%`, backgroundColor: color, opacity: 0.7 }}
                    />
                  </div>
                </div>
              ))}
              <div className="border-t border-[#1E1E24] pt-2 mt-1">
                <p className="text-xs font-mono text-[#52525B]">
                  TOTAL <span className="text-[#A1A1AA]">10h 00m</span> / day
                </p>
              </div>
            </div>
          </WindowPanel>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <WindowPanel title="ACTIVE TASKS" className="h-24 sm:h-28 md:h-32">
          <div className="text-2xl font-mono font-bold text-[#22C55E]">
            {allTasks.filter((t) => {
              const now = Date.now();
              return now >= t.startDatetime && now < t.endDatetime && t.status !== 'completed';
            }).length}
          </div>
        </WindowPanel>
        <WindowPanel title="COMPLETED" className="h-24 sm:h-28 md:h-32">
          <div className="text-2xl font-mono font-bold text-[#3B82F6]">
            {allTasks.filter((t) => t.status === 'completed').length}
          </div>
        </WindowPanel>
        <WindowPanel title="OVERDUE" className="h-24 sm:h-28 md:h-32">
          <div className="text-2xl font-mono font-bold text-[#EF4444]">
            {allTasks.filter((t) => {
              const now = Date.now();
              return now > t.endDatetime && t.status !== 'completed';
            }).length}
          </div>
        </WindowPanel>
        <WindowPanel title="TODAY" className="h-24 sm:h-28 md:h-32">
          <div className="text-2xl font-mono font-bold text-[#06B6D4]">
            {allTasks.filter((t) => t.createdAt > Date.now() - 86400000).length}
          </div>
        </WindowPanel>
      </div>

      {/* Skills Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {skills.length === 0 ? (
          <div className="col-span-1 sm:col-span-2 md:col-span-3">
            <EmptyState message="NO SKILLS INITIALIZED" action={{ label: 'NEW SKILL', onClick: () => {} }} />
          </div>
        ) : (
          skills.map((skill) => (
            <div key={skill.id} className="h-64 sm:h-72 md:h-64 min-w-0">
              <SkillCard skill={skill} />
            </div>
          ))
        )}
      </div>

      {/* Recent Activity */}
      <WindowPanel title="[ RECENT ACTIVITY ]">
        {allTasks.length === 0 ? (
          <p className="text-xs font-mono text-[#52525B]">&gt; NO RECENT ACTIVITY</p>
        ) : (
          <div className="space-y-2">
            {allTasks.map((task) => {
              const isSkillTask = 'skillId' in task;
              const handleClick = () => {
                if (isSkillTask) {
                  router.push(`/skills/${(task as any).skillId}/tasks/${task.id}`);
                } else {
                  router.push(`/roles/${(task as any).roleTypeId}/tasks/${task.id}`);
                }
              };
              return (
                <button
                  key={task.id}
                  onClick={handleClick}
                  className="w-full text-left text-xs font-mono text-[#A1A1AA] border-l border-[#2A2A30] pl-3 py-1 hover:text-[#7C3AED] hover:border-l-[#7C3AED] transition-colors cursor-pointer"
                >
                  ● {task.taskName}
                </button>
              );
            })}
          </div>
        )}
      </WindowPanel>
    </div>
  );
}
