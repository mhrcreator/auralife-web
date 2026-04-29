'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { EmojiPicker } from '@/components/ui/EmojiPicker';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { Button } from '@/components/ui/Button';

interface AddSkillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (skill: { name: string; description: string; iconEmoji: string; colorHex: string; xp: number }) => void;
}

export function AddSkillModal({ isOpen, onClose, onSubmit }: AddSkillModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [emoji, setEmoji] = useState('⚡');
  const [color, setColor] = useState('#7C3AED');

  const handleSubmit = () => {
    if (name.trim()) {
      onSubmit({ name, description, iconEmoji: emoji, colorHex: color, xp: 0 });
      setName('');
      setDescription('');
      setEmoji('⚡');
      setColor('#7C3AED');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="ADD SKILL" showCloseButton={false}>
      <div className="space-y-4">
        <Input label="Skill Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="E.g. Python" />
        <Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this skill about?" rows={3} />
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
