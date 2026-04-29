'use client';

import { WindowPanel } from '@/components/ui/WindowPanel';

interface EmptyStateProps {
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ message, action }: EmptyStateProps) {
  return (
    <WindowPanel className="text-center py-12">
      <div className="space-y-4">
        <p className="text-sm font-mono text-[#52525B]">&gt; {message}</p>
        {action && (
          <button
            onClick={action.onClick}
            className="px-4 py-2 bg-[#7C3AED] hover:bg-[#9D6FEE] text-white text-xs font-mono uppercase rounded transition-colors"
          >
            + {action.label}
          </button>
        )}
      </div>
    </WindowPanel>
  );
}
