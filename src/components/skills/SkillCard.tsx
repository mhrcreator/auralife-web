'use client';

import { Skill } from '@/types';
import { computeLevel } from '@/utils/skillUtils';
import { XPProgressBar } from '@/components/ui/XPProgressBar';
import { WindowPanel } from '@/components/ui/WindowPanel';
import Link from 'next/link';

interface SkillCardProps {
  skill: Skill;
  onEdit?: (skillId: string) => void;
  onDelete?: (skillId: string) => void;
}

export function SkillCard({ skill, onEdit, onDelete }: SkillCardProps) {
  const level = computeLevel(skill.xp);

  return (
    <Link href={`/skills/${skill.id}`}>
      <WindowPanel className="cursor-pointer hover:border-[#7C3AED]/50 transition-colors h-full">
        <div className="flex flex-col justify-between space-y-3 md:space-y-4 h-full min-w-0">
          <div className="text-3xl sm:text-4xl text-center">{skill.iconEmoji}</div>
          <div>
            <h3 className="font-mono font-semibold text-[#F4F4F5] truncate">{skill.name}</h3>
            <p className="text-xs text-[#A1A1AA] line-clamp-2 truncate">{skill.description}</p>
          </div>
          <div className="flex items-center justify-between">
            <div
              className="px-2 py-1 rounded text-xs font-mono font-bold"
              style={{ backgroundColor: skill.colorHex + '20', color: skill.colorHex }}
            >
              LV.{level}
            </div>
            <span className="text-xs font-mono text-[#52525B]">X TASKS</span>
          </div>
          <XPProgressBar current={skill.xp} max={100} colorHex={skill.colorHex} />
          {(onEdit || onDelete) && (
            <div className="flex gap-1 pt-2 border-t border-[#2A2A30]" onClick={(e) => e.preventDefault()}>
              {onEdit && (
                <button
                  onClick={() => onEdit(skill.id)}
                  className="px-2 py-1 bg-[#1A1A1F] hover:bg-[#2A2A30] rounded text-xs text-[#A1A1AA]"
                >
                  ✎ EDIT
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(skill.id)}
                  className="px-2 py-1 bg-[#1A1A1F] hover:bg-[#EF4444]/20 rounded text-xs text-[#EF4444]"
                >
                  ✕ DELETE
                </button>
              )}
            </div>
          )}
        </div>
      </WindowPanel>
    </Link>
  );
}
