'use client';

import { useState, useEffect } from 'react';
import { useSkillStore } from '@/store/useSkillStore';
import { Button } from '@/components/ui/Button';
import { SkillCard } from '@/components/skills/SkillCard';
import { AddSkillModal } from '@/components/skills/AddSkillModal';
import { EmptyState } from '@/components/common/EmptyState';
import { generateId } from '@/utils/uuid';

export default function SkillsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const skills = useSkillStore((s) => s.skills);
  const { addSkill, deleteSkill } = useSkillStore();

  const handleAddSkill = (skillData: any) => {
    addSkill({ ...skillData, level: 1 });
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 md:px-0 space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-lg sm:text-2xl md:text-3xl font-mono uppercase tracking-widest">[ SKILL MODULES ]</h1>
        <Button
          variant="primary"
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-lg text-sm md:text-base shadow-md min-w-[120px]"
        >
          + NEW SKILL
        </Button>
      </div>

      {skills.length === 0 ? (
        <EmptyState message="NO SKILLS INITIALIZED" action={{ label: 'NEW SKILL', onClick: () => setIsModalOpen(true) }} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {skills.map((skill) => (
            <div key={skill.id} className="min-h-[18rem] sm:min-h-[18rem] md:min-h-[16rem] flex-none min-w-0">
              <SkillCard skill={skill} onDelete={() => deleteSkill(skill.id)} />
            </div>
          ))}
        </div>
      )}

      <AddSkillModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleAddSkill} />
    </div>
  );
}
