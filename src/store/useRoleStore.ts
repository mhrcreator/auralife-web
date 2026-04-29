import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RoleType, RoleTask } from '@/types';
import { generateId } from '@/utils/uuid';

const DEFAULT_ROLES: Omit<RoleType, 'id' | 'createdAt'>[] = [
  {
    name: 'Agriculture',
    colorHex: '#2E7D32',
    iconEmoji: '🌾',
    isDefault: true,
  },
  {
    name: 'Content Creation',
    colorHex: '#7B1FA2',
    iconEmoji: '🎬',
    isDefault: true,
  },
  {
    name: 'Code',
    colorHex: '#0277BD',
    iconEmoji: '💻',
    isDefault: true,
  },
];

interface RoleState {
  roleTypes: RoleType[];
  roleTasks: RoleTask[];

  seedDefaultRoles: () => void;
  addRoleType: (role: Omit<RoleType, 'id' | 'createdAt'>) => void;
  updateRoleType: (id: string, updates: Partial<RoleType>) => void;
  deleteRoleType: (id: string) => void;

  addRoleTask: (task: Omit<RoleTask, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRoleTask: (id: string, updates: Partial<RoleTask>) => void;
  deleteRoleTask: (id: string) => void;
  completeRoleTask: (id: string) => void;
  toggleRoleTaskActive: (id: string) => void;
  updateElapsedSeconds: (id: string, seconds: number) => void;

  getRoleTypeById: (id: string) => RoleType | undefined;
  getTasksByRoleTypeId: (roleTypeId: string) => RoleTask[];
}

export const useRoleStore = create<RoleState>()(
  persist(
    (set, get) => ({
      roleTypes: [],
      roleTasks: [],

      seedDefaultRoles: () => {
        const state = get();
        if (state.roleTypes.length === 0) {
          set({
            roleTypes: DEFAULT_ROLES.map((role) => ({
              ...role,
              id: generateId(),
              createdAt: Date.now(),
            })),
          });
        }
      },

      addRoleType: (role) =>
        set((state) => ({
          roleTypes: [
            ...state.roleTypes,
            {
              ...role,
              id: generateId(),
              createdAt: Date.now(),
            },
          ],
        })),

      updateRoleType: (id, updates) =>
        set((state) => ({
          roleTypes: state.roleTypes.map((r) => (r.id === id ? { ...r, ...updates } : r)),
        })),

      deleteRoleType: (id) =>
        set((state) => ({
          roleTypes: state.roleTypes.filter((r) => r.id !== id),
          roleTasks: state.roleTasks.filter((t) => t.roleTypeId !== id),
        })),

      addRoleTask: (task) =>
        set((state) => ({
          roleTasks: [
            ...state.roleTasks,
            {
              ...task,
              id: generateId(),
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
          ],
        })),

      updateRoleTask: (id, updates) =>
        set((state) => ({
          roleTasks: state.roleTasks.map((t) =>
            t.id === id ? { ...t, ...updates, updatedAt: Date.now() } : t
          ),
        })),

      deleteRoleTask: (id) =>
        set((state) => ({
          roleTasks: state.roleTasks.filter((t) => t.id !== id),
        })),

      completeRoleTask: (id) =>
        set((state) => ({
          roleTasks: state.roleTasks.map((t) =>
            t.id === id
              ? { ...t, status: 'completed', completedAt: Date.now(), updatedAt: Date.now() }
              : t
          ),
        })),

      toggleRoleTaskActive: (id) =>
        set((state) => {
          const task = state.roleTasks.find((t) => t.id === id);
          if (!task) return state;
          
          const now = Date.now();
          const isCurrentlyActive = now >= task.startDatetime && now < task.endDatetime;
          
          return {
            roleTasks: state.roleTasks.map((t) =>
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
          roleTasks: state.roleTasks.map((t) =>
            t.id === id ? { ...t, elapsedSeconds: seconds, updatedAt: Date.now() } : t
          ),
        })),

      getRoleTypeById: (id) => get().roleTypes.find((r) => r.id === id),

      getTasksByRoleTypeId: (roleTypeId) =>
        get().roleTasks.filter((t) => t.roleTypeId === roleTypeId),
    }),
    {
      name: 'auralife-roles',
      onRehydrateStorage: () => (state) => {
        if (state && state.roleTypes.length === 0) {
          state.seedDefaultRoles();
        }
      },
    }
  )
);
