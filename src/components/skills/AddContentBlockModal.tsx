'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';

interface AddContentBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (block: { type: 'text' | 'todo' | 'media'; content?: string; mediaUri?: string; mediaType?: 'image' | 'audio' | 'video' }) => void;
}

export function AddContentBlockModal({ isOpen, onClose, onSubmit }: AddContentBlockModalProps) {
  const [blockType, setBlockType] = useState<'text' | 'todo' | 'media'>('text');
  const [textContent, setTextContent] = useState('');

  const handleSubmit = () => {
    if (blockType === 'text' && textContent.trim()) {
      onSubmit({ type: 'text', content: textContent });
      setTextContent('');
      onClose();
    } else if (blockType === 'todo') {
      onSubmit({ type: 'todo' });
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="ADD BLOCK">
      <div className="space-y-4">
        <Select label="Block Type" value={blockType} onChange={(e) => setBlockType(e.target.value as 'text' | 'todo' | 'media')} options={[
          { value: 'text', label: 'Text' },
          { value: 'todo', label: 'Todo List' },
          { value: 'media', label: 'Media' },
        ]} />
        {blockType === 'text' && (
          <Textarea label="Content" value={textContent} onChange={(e) => setTextContent(e.target.value)} placeholder="Add text content..." rows={4} />
        )}
        <div className="flex gap-2 pt-2 border-t border-[#2A2A30]">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            CANCEL
          </Button>
          <Button variant="primary" onClick={handleSubmit} className="flex-1">
            ADD
          </Button>
        </div>
      </div>
    </Modal>
  );
}
