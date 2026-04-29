'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { EmojiPicker } from '@/components/ui/EmojiPicker';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { Button } from '@/components/ui/Button';

interface AddRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (role: { name: string; iconEmoji: string; colorHex: string }) => void;
}

export function AddRoleModal({ isOpen, onClose, onSubmit }: AddRoleModalProps) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [color, setColor] = useState('#7C3AED');

  const handleSubmit = () => {
    if (name.trim()) {
      onSubmit({ name, iconEmoji: emoji, colorHex: color });
      setName('');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="ADD ROLE">
      <div className="space-y-4">
        <Input label="Role Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="E.g. Content Creator" />
        <div>
          <label className="text-xs font-mono text-[#A1A1AA] uppercase tracking-wider">Icon</label>
          <EmojiPicker value={emoji} onChange={setEmoji} />
        </div>
        <div>
          <label className="text-xs font-mono text-[#A1A1AA] uppercase tracking-wider">Color</label>
          <ColorPicker value={color} onChange={setColor} />
        </div>
        <div className="flex gap-2 pt-2 border-t border-[#2A2A30]">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            CANCEL
          </Button>
          <Button variant="primary" onClick={handleSubmit} className="flex-1">
            CREATE
          </Button>
        </div>
      </div>
    </Modal>
  );
}
