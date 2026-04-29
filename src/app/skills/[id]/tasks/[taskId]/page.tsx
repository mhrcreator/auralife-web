"use client";

import { useState, useEffect, use } from 'react';
import { useSkillStore } from '@/store/useSkillStore';
import { Button } from '@/components/ui/Button';
import { Stopwatch } from '@/components/common/Stopwatch';
import { RichTextEditor } from '@/components/common/RichTextEditor';
import { WindowPanel } from '@/components/ui/WindowPanel';
import Link from 'next/link';

export default function SkillTaskDetailPage({ params }: { params: Promise<{ id: string; taskId: string }> }) {
  const p = use(params);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const task = useSkillStore((s) => s.skillTasks.find((t) => t.id === p.taskId));
  const { updateSkillTask } = useSkillStore();

  if (!mounted) {
    return (
      <div className="space-y-6 page-enter">
        <div className="flex items-center justify-between">
          <Link href={`/skills/${p.id}`}>
            <Button variant="secondary">← BACK</Button>
          </Link>
          <div>
            <h1 className="text-2xl font-mono font-bold"><span className="opacity-0">Loading</span></h1>
            <p className="text-xs text-[#A1A1AA]">Skill ID: {p.id}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <WindowPanel title="STOPWATCH">
            <div className="h-24 bg-white/5 rounded" />
          </WindowPanel>
          <WindowPanel title="INFO">
            <div className="h-24 bg-white/5 rounded" />
          </WindowPanel>
        </div>
        <WindowPanel title="DESCRIPTION">
          <div className="h-24 bg-white/5 rounded" />
        </WindowPanel>
      </div>
    );
  }

  if (!task) return <div>Task not found</div>;

  const handleDescriptionChange = (newDescription: string) => {
    updateSkillTask(task.id, { taskDescription: newDescription });
  };

  return (
    <div className="space-y-6 page-enter">
      <div className="flex items-center justify-between">
        <Link href={`/skills/${p.id}`}>
          <Button variant="secondary">← BACK</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-mono font-bold">{task.taskName}</h1>
          <p className="text-xs text-[#A1A1AA]">Skill ID: {p.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <WindowPanel title="STOPWATCH">
          <Stopwatch taskId={task.id} skillId={p.id} taskName={task.taskName} initialSeconds={task.elapsedSeconds} onTaskUpdate={(seconds) => updateSkillTask(task.id, { elapsedSeconds: seconds })} />
        </WindowPanel>

        <WindowPanel title="INFO">
          <div className="space-y-3 text-sm font-mono text-[#A1A1AA]">
            <div className="space-y-1">
              <span className="block text-xs font-bold text-[#52525B]">SCORE</span>
              <div className="text-[#F4F4F5]">{task.score}/100</div>
            </div>
            <div className="space-y-1">
              <span className="block text-xs font-bold text-[#52525B]">PRIORITY</span>
              <div className="text-[#F4F4F5]">{task.priority}</div>
            </div>
            <div className="space-y-1">
              <span className="block text-xs font-bold text-[#52525B]">STATUS</span>
              <div className="text-[#F4F4F5]">{task.status}</div>
            </div>
          </div>
        </WindowPanel>
      </div>

      <WindowPanel title="DESCRIPTION">
        <RichTextEditor value={task.taskDescription} onChange={handleDescriptionChange} placeholder="Write your task description here... Supports Markdown!" defaultPreview={true} />
      </WindowPanel>
    </div>
  );
}
