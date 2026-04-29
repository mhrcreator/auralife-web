'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';

interface AddRoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (roadmap: { title: string; description: string; backgroundColor: string }) => void;
}

export function AddRoadmapModal({ isOpen, onClose, onSubmit }: AddRoadmapModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [bgColor, setBgColor] = useState('#1C1B1F');

  const handleSubmit = () => {
    if (title.trim()) {
      onSubmit({ title, description, backgroundColor: bgColor });
      setTitle('');
      setDescription('');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="ADD ROADMAP">
      <div className="space-y-4">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Roadmap title" />
        <Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the roadmap..." rows={3} />
        <Input label="Background Color" type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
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
