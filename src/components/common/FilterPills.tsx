'use client';

interface FilterPillsProps {
  filters: string[];
  selected: string;
  onChange: (filter: string) => void;
}

export function FilterPills({ filters, selected, onChange }: FilterPillsProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {filters.map((filter) => (
        <button
          key={filter}
          onClick={() => onChange(filter)}
          className={`px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider transition-all ${
            selected === filter
              ? 'bg-[#7C3AED] text-white'
              : 'bg-[#1A1A1F] text-[#A1A1AA] hover:bg-[#2A2A30]'
          }`}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}
