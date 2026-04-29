'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useSkillStore } from '@/store/useSkillStore';
import { useRoleStore } from '@/store/useRoleStore';
import { WindowPanel } from '@/components/ui/WindowPanel';
import { startOfDay } from '@/utils/dateUtils';

export function WeeklyLineChart() {
  const skillTasks = useSkillStore((s) => s.skillTasks);
  const roleTasks = useRoleStore((s) => s.roleTasks);

  const allTasks = [...skillTasks, ...roleTasks];
  const data = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dayStart = startOfDay(date.getTime());
    const dayEnd = dayStart + 24 * 60 * 60 * 1000;

    const count = allTasks.filter((t) => t.completedAt && t.completedAt >= dayStart && t.completedAt < dayEnd).length;
    data.push({ name: date.toLocaleDateString('en-US', { weekday: 'short' }), completed: count });
  }

  return (
    <WindowPanel title="[ WEEKLY COMPLETIONS ]">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A2A30" />
          <XAxis dataKey="name" stroke="#A1A1AA" />
          <YAxis stroke="#A1A1AA" />
          <Tooltip contentStyle={{ backgroundColor: '#131316', border: '1px solid #2A2A30' }} />
          <Line type="monotone" dataKey="completed" stroke="#7C3AED" strokeWidth={2} dot={{ fill: '#7C3AED' }} />
        </LineChart>
      </ResponsiveContainer>
    </WindowPanel>
  );
}
