'use client';

import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Array<{ value: string; label: string }>;
}

export function Select({ label, options, className, ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs font-mono text-[#A1A1AA] uppercase tracking-wider">{label}</label>}
      <select
        className={`bg-[#0D0D0F] border border-[#2A2A30] rounded px-3 py-2 text-sm font-body text-[#F4F4F5] focus:border-[#7C3AED] transition-colors ${className || ''}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
