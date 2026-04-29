import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Roadmap, RoadmapNode, RoadmapConnection, DrawStroke } from '@/types';
import { generateId } from '@/utils/uuid';

interface RoadmapState {
  roadmaps: Roadmap[];
  roadmapNodes: RoadmapNode[];
  roadmapConnections: RoadmapConnection[];
  drawStrokes: DrawStroke[];

  addRoadmap: (r: Omit<Roadmap, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRoadmap: (id: string, updates: Partial<Roadmap>) => void;
  deleteRoadmap: (id: string) => void;

  addNode: (node: Omit<RoadmapNode, 'id'>) => void;
  updateNode: (id: string, updates: Partial<RoadmapNode>) => void;
  deleteNode: (id: string) => void;
  deleteNodes: (ids: string[]) => void;
  moveNode: (id: string, x: number, y: number) => void;

  addConnection: (conn: Omit<RoadmapConnection, 'id'>) => void;
  updateConnection: (id: string, updates: Partial<RoadmapConnection>) => void;
  deleteConnection: (id: string) => void;
  deleteConnections: (ids: string[]) => void;

  addDrawStroke: (stroke: Omit<DrawStroke, 'id'>) => void;
  deleteDrawStroke: (id: string) => void;
  getDrawStrokesByRoadmapId: (roadmapId: string) => DrawStroke[];

  getRoadmapById: (id: string) => Roadmap | undefined;
  getNodesByRoadmapId: (roadmapId: string) => RoadmapNode[];
  getConnectionsByRoadmapId: (roadmapId: string) => RoadmapConnection[];
}

export const useRoadmapStore = create<RoadmapState>()(
  persist(
    (set, get) => ({
      roadmaps: [], roadmapNodes: [], roadmapConnections: [], drawStrokes: [],

      addRoadmap: (roadmap) => set((s) => ({
        roadmaps: [...s.roadmaps, { ...roadmap, id: generateId(), createdAt: Date.now(), updatedAt: Date.now() }],
      })),
      updateRoadmap: (id, updates) => set((s) => ({
        roadmaps: s.roadmaps.map((r) => r.id === id ? { ...r, ...updates, updatedAt: Date.now() } : r),
      })),
      deleteRoadmap: (id) => set((s) => ({
        roadmaps: s.roadmaps.filter((r) => r.id !== id),
        roadmapNodes: s.roadmapNodes.filter((n) => n.roadmapId !== id),
        roadmapConnections: s.roadmapConnections.filter((c) => c.roadmapId !== id),
        drawStrokes: s.drawStrokes.filter((d) => d.roadmapId !== id),
      })),

      addNode: (node) => set((s) => ({
        roadmapNodes: [...s.roadmapNodes, { ...node, id: generateId() }],
      })),
      updateNode: (id, updates) => set((s) => ({
        roadmapNodes: s.roadmapNodes.map((n) => n.id === id ? { ...n, ...updates } : n),
      })),
      deleteNode: (id) => set((s) => ({
        roadmapNodes: s.roadmapNodes.filter((n) => n.id !== id),
        roadmapConnections: s.roadmapConnections.filter((c) => c.fromNodeId !== id && c.toNodeId !== id),
      })),
      deleteNodes: (ids) => set((s) => ({
        roadmapNodes: s.roadmapNodes.filter((n) => !ids.includes(n.id)),
        roadmapConnections: s.roadmapConnections.filter((c) => !ids.includes(c.fromNodeId) && !ids.includes(c.toNodeId)),
      })),
      moveNode: (id, x, y) => set((s) => ({
        roadmapNodes: s.roadmapNodes.map((n) => n.id === id ? { ...n, x, y } : n),
      })),

      addConnection: (conn) => set((s) => ({
        roadmapConnections: [...s.roadmapConnections, { ...conn, id: generateId() }],
      })),
      updateConnection: (id, updates) => set((s) => ({
        roadmapConnections: s.roadmapConnections.map((c) => c.id === id ? { ...c, ...updates } : c),
      })),
      deleteConnection: (id) => set((s) => ({
        roadmapConnections: s.roadmapConnections.filter((c) => c.id !== id),
      })),
      deleteConnections: (ids) => set((s) => ({
        roadmapConnections: s.roadmapConnections.filter((c) => !ids.includes(c.id)),
      })),

      addDrawStroke: (stroke) => set((s) => ({
        drawStrokes: [...s.drawStrokes, { ...stroke, id: generateId() }],
      })),
      deleteDrawStroke: (id) => set((s) => ({
        drawStrokes: s.drawStrokes.filter((d) => d.id !== id),
      })),
      getDrawStrokesByRoadmapId: (roadmapId) => get().drawStrokes.filter((d) => d.roadmapId === roadmapId),
      getRoadmapById: (id) => get().roadmaps.find((r) => r.id === id),
      getNodesByRoadmapId: (roadmapId) => get().roadmapNodes.filter((n) => n.roadmapId === roadmapId),
      getConnectionsByRoadmapId: (roadmapId) => get().roadmapConnections.filter((c) => c.roadmapId === roadmapId),
    }),
    { name: 'auralife-roadmaps' }
  )
);
