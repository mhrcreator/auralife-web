import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Skill, SkillTask, ContentBlock } from '@/types';
import { generateId } from '@/utils/uuid';

interface SkillState {
  skills: Skill[];
  skillTasks: SkillTask[];
  contentBlocks: ContentBlock[];

  addSkill: (skill: Omit<Skill, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSkill: (id: string, updates: Partial<Skill>) => void;
  deleteSkill: (id: string) => void;
  addXpToSkill: (skillId: string, xp: number) => void;

  addSkillTask: (task: Omit<SkillTask, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSkillTask: (id: string, updates: Partial<SkillTask>) => void;
  deleteSkillTask: (id: string) => void;
  completeSkillTask: (id: string) => void;
  toggleSkillTaskActive: (id: string) => void;
  updateElapsedSeconds: (id: string, seconds: number) => void;

  addContentBlock: (block: Omit<ContentBlock, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateContentBlock: (id: string, updates: Partial<ContentBlock>) => void;
  deleteContentBlock: (id: string) => void;
  reorderContentBlocks: (skillTaskId: string, orderedIds: string[]) => void;

  getSkillById: (id: string) => Skill | undefined;
  getTasksBySkillId: (skillId: string) => SkillTask[];
  getContentBlocksByTaskId: (taskId: string) => ContentBlock[];
}

export const useSkillStore = create<SkillState>()(
  persist(
    (set, get) => ({
      skills: [],
      skillTasks: [],
      contentBlocks: [],

      addSkill: (skill) =>
        set((state) => ({
          skills: [
            ...state.skills,
            {
              ...skill,
              id: generateId(),
              level: 1,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
          ],
        })),

      updateSkill: (id, updates) =>
        set((state) => ({
          skills: state.skills.map((s) =>
            s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s
          ),
        })),

      deleteSkill: (id) =>
        set((state) => ({
          skills: state.skills.filter((s) => s.id !== id),
          skillTasks: state.skillTasks.filter((t) => t.skillId !== id),
          contentBlocks: state.contentBlocks.filter(
            (b) => !state.skillTasks.some((t) => t.id === b.skillTaskId && t.skillId === id)
          ),
        })),

      addXpToSkill: (skillId, xp) =>
        set((state) => ({
          skills: state.skills.map((s) => {
            if (s.id === skillId) {
              const newXp = s.xp + xp;
              return {
                ...s,
                xp: newXp,
                level: Math.min(Math.floor(newXp / 100) + 1, 99),
                updatedAt: Date.now(),
              };
            }
            return s;
          }),
        })),

      addSkillTask: (task) =>
        set((state) => ({
          skillTasks: [
            ...state.skillTasks,
            {
              ...task,
              id: generateId(),
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
          ],
        })),

      updateSkillTask: (id, updates) =>
        set((state) => ({
          skillTasks: state.skillTasks.map((t) =>
            t.id === id ? { ...t, ...updates, updatedAt: Date.now() } : t
          ),
        })),

      deleteSkillTask: (id) =>
        set((state) => ({
          skillTasks: state.skillTasks.filter((t) => t.id !== id),
          contentBlocks: state.contentBlocks.filter((b) => b.skillTaskId !== id),
        })),

      completeSkillTask: (id) =>
        set((state) => {
          const task = state.skillTasks.find((t) => t.id === id);
          if (!task) return state;
          
          // Don't add XP if already completed
          if (task.status === 'completed') return state;
          
          return {
            skillTasks: state.skillTasks.map((t) =>
              t.id === id
                ? { ...t, status: 'completed', completedAt: Date.now(), updatedAt: Date.now() }
                : t
            ),
            skills: state.skills.map((s) => {
              if (s.id === task.skillId) {
                const newXp = s.xp + 10;
                return {
                  ...s,
                  xp: newXp,
                  level: Math.min(Math.floor(newXp / 100) + 1, 99),
                  updatedAt: Date.now(),
                };
              }
              return s;
            }),
          };
        }),

      toggleSkillTaskActive: (id) =>
        set((state) => {
          const task = state.skillTasks.find((t) => t.id === id);
          if (!task) return state;
          
          const now = Date.now();
          const isCurrentlyActive = now >= task.startDatetime && now < task.endDatetime;
          
          return {
            skillTasks: state.skillTasks.map((t) =>
              t.id === id
                ? {
                    ...t,
                    startDatetime: isCurrentlyActive 
                      ? now + 24 * 60 * 60 * 1000  // Move to future if currently active
                      : now,  // Set to now if currently pending
                    updatedAt: Date.now(),
                  }
                : t
            ),
          };
        }),

      updateElapsedSeconds: (id, seconds) =>
        set((state) => ({
          skillTasks: state.skillTasks.map((t) =>
            t.id === id ? { ...t, elapsedSeconds: seconds, updatedAt: Date.now() } : t
          ),
        })),

      addContentBlock: (block) =>
        set((state) => ({
          contentBlocks: [
            ...state.contentBlocks,
            {
              ...block,
              id: generateId(),
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
          ],
        })),

      updateContentBlock: (id, updates) =>
        set((state) => ({
          contentBlocks: state.contentBlocks.map((b) =>
            b.id === id ? { ...b, ...updates, updatedAt: Date.now() } : b
          ),
        })),

      deleteContentBlock: (id) =>
        set((state) => ({
          contentBlocks: state.contentBlocks.filter((b) => b.id !== id),
        })),

      reorderContentBlocks: (skillTaskId, orderedIds) =>
        set((state) => ({
          contentBlocks: state.contentBlocks.map((b) => {
            if (b.skillTaskId === skillTaskId) {
              const newIndex = orderedIds.indexOf(b.id);
              return { ...b, orderIndex: newIndex };
            }
            return b;
          }),
        })),

      getSkillById: (id) => get().skills.find((s) => s.id === id),

      getTasksBySkillId: (skillId) => get().skillTasks.filter((t) => t.skillId === skillId),

      getContentBlocksByTaskId: (taskId) =>
        get()
          .contentBlocks.filter((b) => b.skillTaskId === taskId)
          .sort((a, b) => a.orderIndex - b.orderIndex),
    }),
    { name: 'auralife-skills' }
  )
);
