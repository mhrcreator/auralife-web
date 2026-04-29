import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateId } from '@/utils/uuid';

export interface CanvasStroke {
  id: string;
  roleId: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
}

export interface CanvasNote {
  id: string;
  roleId: string;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface RoleCanvasState {
  strokes: CanvasStroke[];
  notes: CanvasNote[];

  addStroke: (stroke: Omit<CanvasStroke, 'id'>) => void;
  clearStrokes: (roleId: string) => void;

  addNote: (note: Omit<CanvasNote, 'id'>) => void;
  updateNote: (id: string, updates: Partial<CanvasNote>) => void;
  deleteNote: (id: string) => void;

  getStrokesByRoleId: (roleId: string) => CanvasStroke[];
  getNotesByRoleId: (roleId: string) => CanvasNote[];
}

export const useRoleCanvasStore = create<RoleCanvasState>()(
  persist(
    (set, get) => ({
      strokes: [],
      notes: [],

      addStroke: (stroke) =>
        set((state) => ({
          strokes: [...state.strokes, { ...stroke, id: generateId() }],
        })),

      clearStrokes: (roleId) =>
        set((state) => ({
          strokes: state.strokes.filter((s) => s.roleId !== roleId),
        })),

      addNote: (note) =>
        set((state) => ({
          notes: [...state.notes, { ...note, id: generateId() }],
        })),

      updateNote: (id, updates) =>
        set((state) => ({
          notes: state.notes.map((n) => (n.id === id ? { ...n, ...updates } : n)),
        })),

      deleteNote: (id) =>
        set((state) => ({
          notes: state.notes.filter((n) => n.id !== id),
        })),

      getStrokesByRoleId: (roleId) => get().strokes.filter((s) => s.roleId === roleId),
      getNotesByRoleId: (roleId) => get().notes.filter((n) => n.roleId === roleId),
    }),
    { name: 'auralife-role-canvas' }
  )
);
