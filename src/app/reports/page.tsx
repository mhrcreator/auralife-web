'use client';

import { OverviewStatsBar } from '@/components/reports/OverviewStatsBar';
import { StatusPieChart } from '@/components/reports/StatusPieChart';
import { SkillXPBarChart } from '@/components/reports/SkillXPBarChart';
import { WeeklyLineChart } from '@/components/reports/WeeklyLineChart';
import { SkillRadarChart } from '@/components/reports/SkillRadarChart';
import { RoleTaskBarChart } from '@/components/reports/RoleTaskBarChart';

export default function ReportsPage() {
  return (
    <div className="space-y-6 page-enter">
      <h1 className="text-2xl font-mono uppercase tracking-widest">[ ANALYTICS ]</h1>

      <OverviewStatsBar />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <StatusPieChart />
        <SkillXPBarChart />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <WeeklyLineChart />
        <SkillRadarChart />
      </div>

      <RoleTaskBarChart />
    </div>
  );
}
