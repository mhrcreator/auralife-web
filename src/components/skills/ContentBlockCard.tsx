'use client';

import { ContentBlock } from '@/types';
import { WindowPanel } from '@/components/ui/WindowPanel';

interface ContentBlockCardProps {
  block: ContentBlock;
  onEdit?: (blockId: string) => void;
  onDelete?: (blockId: string) => void;
}

export function ContentBlockCard({ block, onEdit, onDelete }: ContentBlockCardProps) {
  return (
    <WindowPanel title={`[ ${block.type.toUpperCase()} ]`} actions={
      <div className="flex gap-1">
        {onEdit && <button onClick={() => onEdit(block.id)} className="text-xs text-[#7C3AED]">✎</button>}
        {onDelete && <button onClick={() => onDelete(block.id)} className="text-xs text-[#EF4444]">✕</button>}
      </div>
    }>
      <div className="space-y-2">
        {block.type === 'text' && (
          <p className="text-sm text-[#A1A1AA] whitespace-pre-wrap">{block.textContent}</p>
        )}
        {block.type === 'todo' && (
          <ul className="space-y-1">
            {block.todoEntries?.map((entry) => (
              <li key={entry.id} className="text-sm flex items-center gap-2">
                <input type="checkbox" checked={entry.checked} disabled className="w-4 h-4" />
                <span className={entry.checked ? 'line-through text-[#52525B]' : 'text-[#A1A1AA]'}>{entry.text}</span>
              </li>
            ))}
          </ul>
        )}
        {block.type === 'media' && block.mediaUri && (
          <div className="rounded overflow-hidden bg-[#0D0D0F]">
            {block.mediaType === 'image' && <img src={block.mediaUri} alt="media" className="w-full h-auto" />}
            {block.mediaType === 'video' && <video src={block.mediaUri} controls className="w-full" />}
            {block.mediaType === 'audio' && <audio src={block.mediaUri} controls className="w-full" />}
          </div>
        )}
      </div>
    </WindowPanel>
  );
}
