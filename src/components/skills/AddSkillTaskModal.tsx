'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { parseDatetimeLocal, formatDatetimeLocal } from '@/utils/dateUtils';

interface AddSkillTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: {
    taskName: string;
    taskDescription: string;
    startDatetime: number;
    endDatetime: number;
    priority: 'low' | 'medium' | 'high';
    score: number;
  }) => void;
}

export function AddSkillTaskModal({ isOpen, onClose, onSubmit }: AddSkillTaskModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(formatDatetimeLocal(Date.now()));
  const [endDate, setEndDate] = useState(formatDatetimeLocal(Date.now() + 86400000));
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [score, setScore] = useState(50);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setStartDate(formatDatetimeLocal(Date.now()));
      setEndDate(formatDatetimeLocal(Date.now() + 86400000));
      setPriority('medium');
      setScore(50);
    }
  }, [isOpen]);

  const handleSubmit = () => {
    if (name.trim()) {
      onSubmit({
        taskName: name,
        taskDescription: description,
        startDatetime: parseDatetimeLocal(startDate),
        endDatetime: parseDatetimeLocal(endDate),
        priority,
        score,
      });
      setName('');
      setDescription('');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="ADD TASK">
      <div className="space-y-4 max-h-[70vh] overflow-y-auto">
        <Input label="Task Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Task title" />
        <Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Task details" rows={2} />
        <Input label="Start Date & Time" type="datetime-local" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <Input label="End Date & Time" type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        <Select label="Priority" value={priority} onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')} options={[
          { value: 'low', label: 'Low' },
          { value: 'medium', label: 'Medium' },
          { value: 'high', label: 'High' },
        ]} />
        <div>
          <label className="text-xs font-mono text-[#A1A1AA] uppercase tracking-wider">Score: {score}</label>
          <input type="range" min="0" max="100" value={score} onChange={(e) => setScore(Number(e.target.value))} className="w-full mt-1" />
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
