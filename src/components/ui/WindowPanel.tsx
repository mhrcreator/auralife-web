'use client';

import React from 'react';

interface WindowPanelProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}

export function WindowPanel({ title, children, className, actions }: WindowPanelProps) {
  return (
    <div className={`bg-[#131316] border border-[#2A2A30] rounded-lg overflow-hidden ${className || ''} flex flex-col min-w-0`}>
      {title && (
        <div className="h-8 bg-[#0D0D0F] border-b border-[#2A2A30] px-3 flex items-center gap-2 justify-between">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <div className="w-2 h-2 rounded-full bg-[#EF4444]" />
              <div className="w-2 h-2 rounded-full bg-[#EAB308]" />
              <div className="w-2 h-2 rounded-full bg-[#22C55E]" />
            </div>
            <span className="text-xs font-mono text-[#52525B] uppercase tracking-widest">{title}</span>
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">{children}</div>
    </div>
  );
}
