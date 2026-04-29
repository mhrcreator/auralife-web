'use client';

interface StatusBadgeProps {
  status: 'pending' | 'active' | 'completed' | 'overdue';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const colorMap = {
    pending: 'bg-[#EAB308] text-black',
    active: 'bg-[#22C55E] text-black',
    completed: 'bg-[#3B82F6] text-white',
    overdue: 'bg-[#EF4444] text-white',
  };

  return (
    <span className={`px-2 py-1 rounded text-xs font-mono uppercase tracking-wider ${colorMap[status]}`}>
      {status}
    </span>
  );
}
