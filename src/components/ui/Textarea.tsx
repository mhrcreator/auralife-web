'use client';

import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export function Textarea({ label, className, ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs font-mono text-[#A1A1AA] uppercase tracking-wider">{label}</label>}
      <textarea
        className={`bg-[#0D0D0F] border border-[#2A2A30] rounded px-3 py-2 text-sm font-body text-[#F4F4F5] placeholder-[#52525B] focus:border-[#7C3AED] transition-colors resize-none ${className || ''}`}
        {...props}
      />
    </div>
  );
}
