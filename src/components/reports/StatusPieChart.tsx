'use client';

import { PieChart, Pie, Cell, Legend, ResponsiveContainer } from 'recharts';
import { useSkillStore } from '@/store/useSkillStore';
import { useRoleStore } from '@/store/useRoleStore';
import { WindowPanel } from '@/components/ui/WindowPanel';

export function StatusPieChart() {
  const skillTasks = useSkillStore((s) => s.skillTasks);
  const roleTasks = useRoleStore((s) => s.roleTasks);

  const allTasks = [...skillTasks, ...roleTasks];
  const data = [
    {pending: allTasks.filter((t) => {
      const now = Date.now();
      return now < t.startDatetime && t.status !== 'completed';
    }).length},
    {active: allTasks.filter((t) => {
      const now = Date.now();
      return now >= t.startDatetime && now < t.endDatetime && t.status !== 'completed';
    }).length},
    {completed: allTasks.filter((t) => t.status === 'completed').length},
    {overdue: allTasks.filter((t) => {
      const now = Date.now();
      return now > t.endDatetime && t.status !== 'completed';
    }).length},
  ];

  return (
    <WindowPanel title="[ STATUS DISTRIBUTION ]">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie data={[
            { name: 'Pending', value: data[0].pending, fill: '#EAB308' },
            { name: 'Active', value: data[1].active, fill: '#22C55E' },
            { name: 'Completed', value: data[2].completed, fill: '#3B82F6' },
            { name: 'Overdue', value: data[3].overdue, fill: '#EF4444' },
          ]} dataKey="value" label>
            <Cell fill="#EAB308" />
            <Cell fill="#22C55E" />
            <Cell fill="#3B82F6" />
            <Cell fill="#EF4444" />
          </Pie>
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </WindowPanel>
  );
}
