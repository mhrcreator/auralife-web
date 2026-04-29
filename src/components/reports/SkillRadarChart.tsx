'use client';

import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { useSkillStore } from '@/store/useSkillStore';
import { computeLevel } from '@/utils/skillUtils';
import { WindowPanel } from '@/components/ui/WindowPanel';

export function SkillRadarChart() {
  const skills = useSkillStore((s) => s.skills);

  const data = skills.map((s) => ({
    name: s.name.substring(0, 8),
    level: computeLevel(s.xp),
  }));

  return (
    <WindowPanel title="[ SKILL RADAR ]">
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={data}>
          <PolarGrid stroke="#2A2A30" />
          <PolarAngleAxis dataKey="name" stroke="#A1A1AA" fontSize={12} />
          <PolarRadiusAxis stroke="#A1A1AA" />
          <Radar name="Level" dataKey="level" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.3} />
        </RadarChart>
      </ResponsiveContainer>
    </WindowPanel>
  );
}
