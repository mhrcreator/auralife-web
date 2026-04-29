'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useRoleStore } from '@/store/useRoleStore';
import { WindowPanel } from '@/components/ui/WindowPanel';

export function RoleTaskBarChart() {
  const roles = useRoleStore((s) => s.roleTypes);
  const tasks = useRoleStore((s) => s.roleTasks);

  const data = roles.map((r) => ({
    name: r.name,
    count: tasks.filter((t) => t.roleTypeId === r.id).length,
  }));

  return (
    <WindowPanel title="[ TASKS BY ROLE ]">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#2A2A30" />
          <XAxis type="number" stroke="#A1A1AA" />
          <YAxis dataKey="name" type="category" width={100} stroke="#A1A1AA" fontSize={12} />
          <Tooltip contentStyle={{ backgroundColor: '#131316', border: '1px solid #2A2A30' }} />
          <Bar dataKey="count" fill="#06B6D4" />
        </BarChart>
      </ResponsiveContainer>
    </WindowPanel>
  );
}
