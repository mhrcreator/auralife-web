'use client';

import { generateTerminalProgressBar, getXPPercentage } from '@/utils/skillUtils';

interface XPProgressBarProps {
  current: number;
  max: number;
  colorHex?: string;
}

export function XPProgressBar({ current, max, colorHex = '#7C3AED' }: XPProgressBarProps) {
  const percentage = getXPPercentage(current);
  const bar = generateTerminalProgressBar(current, max, 12);

  return (
    <div className="flex flex-col gap-1">
      <div className="font-mono text-xs text-[#A1A1AA]">
        {bar} {percentage}%
      </div>
      <div className="text-xs text-[#52525B] font-mono">
        {current % 100}/100 XP to next level
      </div>
    </div>
  );
}
