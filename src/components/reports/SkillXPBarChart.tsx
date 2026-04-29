'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useSkillStore } from '@/store/useSkillStore';
import { WindowPanel } from '@/components/ui/WindowPanel';

export function SkillXPBarChart() {
  const skills = useSkillStore((s) => s.skills);

  const data = skills.map((s) => ({ name: s.name.substring(0, 8), xp: s.xp }));

  return (
    <WindowPanel title="[ SKILL XP LEVELS ]">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A2A30" />
          <XAxis dataKey="name" stroke="#A1A1AA" />
          <YAxis stroke="#A1A1AA" />
          <Tooltip contentStyle={{ backgroundColor: '#131316', border: '1px solid #2A2A30' }} />
          <Bar dataKey="xp" fill="#7C3AED" />
        </BarChart>
      </ResponsiveContainer>
    </WindowPanel>
  );
}
