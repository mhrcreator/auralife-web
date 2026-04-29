'use client';

interface PriorityBadgeProps {
  priority: 'low' | 'medium' | 'high';
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const colorMap = {
    low: 'bg-[#22C55E] text-black',
    medium: 'bg-[#EAB308] text-black',
    high: 'bg-[#EF4444] text-white',
  };

  return (
    <span className={`px-2 py-1 rounded text-xs font-mono uppercase tracking-wider ${colorMap[priority]}`}>
      {priority}
    </span>
  );
}
