import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WorkLog {
  id: string;
  duration: number; // seconds
  timestamp: number;
  note?: string; // work description/note
}

interface ActiveTask {
  taskId: string;
  skillId?: string;
  roleId?: string;
  taskName: string;
  elapsedSeconds: number;
  startedAt: number; // timestamp when stopwatch was started
  workLogs: WorkLog[];
}

interface StopwatchState {
  activeTasks: Record<string, ActiveTask>;
  
  startTask: (taskId: string, skillId: string | undefined, roleId: string | undefined, taskName: string, currentElapsedSeconds: number) => void;
  stopTask: (taskId: string, finalElapsedSeconds: number) => void;
  updateTaskElapsed: (taskId: string, elapsed: number) => void;
  addWorkLog: (taskId: string, currentElapsed: number, note?: string) => void;
  updateWorkLogNote: (taskId: string, workLogId: string, note: string) => void;
  clearWorkLogs: (taskId: string) => void;
  getActiveTasks: () => ActiveTask[];
  isTaskRunning: (taskId: string) => boolean;
  getTaskById: (taskId: string) => ActiveTask | undefined;
  getWorkLogs: (taskId: string) => WorkLog[];
  clearAll: () => void;
}

export const useStopwatchStore = create<StopwatchState>()(
  persist(
    (set, get) => ({
      activeTasks: {},

      startTask: (taskId, skillId, roleId, taskName, currentElapsedSeconds) =>
        set((state) => ({
          activeTasks: {
            ...state.activeTasks,
            [taskId]: {
              taskId,
              skillId,
              roleId,
              taskName,
              elapsedSeconds: currentElapsedSeconds,
              startedAt: Date.now(),
              workLogs: state.activeTasks[taskId]?.workLogs || [],
            },
          },
        })),

      stopTask: (taskId, finalElapsedSeconds) =>
        set((state) => {
          const newTasks = { ...state.activeTasks };
          delete newTasks[taskId];
          return { activeTasks: newTasks };
        }),

      updateTaskElapsed: (taskId, elapsed) =>
        set((state) => ({
          activeTasks: {
            ...state.activeTasks,
            [taskId]: {
              ...state.activeTasks[taskId],
              elapsedSeconds: elapsed,
            },
          },
        })),

      addWorkLog: (taskId, currentElapsed, note = '') =>
        set((state) => {
          const task = state.activeTasks[taskId];
          if (!task) return state;

          const workLogs = task.workLogs || [];
          const previousLogTime = workLogs.length > 0 
            ? workLogs[workLogs.length - 1].duration 
            : 0;

          return {
            activeTasks: {
              ...state.activeTasks,
              [taskId]: {
                ...task,
                workLogs: [
                  ...workLogs,
                  {
                    id: `${taskId}-log-${Date.now()}`,
                    duration: currentElapsed,
                    timestamp: Date.now(),
                    note: note,
                  },
                ],
              },
            },
          };
        }),

      updateWorkLogNote: (taskId, workLogId, note) =>
        set((state) => {
          const task = state.activeTasks[taskId];
          if (!task) return state;

          return {
            activeTasks: {
              ...state.activeTasks,
              [taskId]: {
                ...task,
                workLogs: task.workLogs.map((log) =>
                  log.id === workLogId ? { ...log, note } : log
                ),
              },
            },
          };
        }),

      clearWorkLogs: (taskId) =>
        set((state) => ({
          activeTasks: {
            ...state.activeTasks,
            [taskId]: {
              ...state.activeTasks[taskId],
              workLogs: [],
            },
          },
        })),

      getActiveTasks: () => {
        const state = get();
        return Object.values(state.activeTasks);
      },

      isTaskRunning: (taskId) => {
        return taskId in get().activeTasks;
      },

      getTaskById: (taskId) => {
        return get().activeTasks[taskId];
      },

      getWorkLogs: (taskId) => {
        const task = get().activeTasks[taskId];
        return task?.workLogs || [];
      },

      clearAll: () => set({ activeTasks: {} }),
    }),
    {
      name: 'stopwatch-store',
    }
  )
);
