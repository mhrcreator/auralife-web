import { create } from 'zustand';

interface UIState {
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  currentTime: string;
  activeStopwatches: Record<string, number>;

  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  closeMobileSidebar: () => void;
  setCurrentTime: (time: string) => void;
  startStopwatch: (taskId: string) => void;
  stopStopwatch: (taskId: string) => void;
  isRunning: (taskId: string) => boolean;
}

export const useUIStore = create<UIState>((set, get) => ({
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  currentTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
  activeStopwatches: {},

  toggleSidebar: () =>
    set((state) => ({
      sidebarCollapsed: !state.sidebarCollapsed,
    })),

  toggleMobileSidebar: () =>
    set((state) => ({
      mobileSidebarOpen: !state.mobileSidebarOpen,
    })),

  closeMobileSidebar: () => set({ mobileSidebarOpen: false }),

  setCurrentTime: (time) =>
    set({
      currentTime: time,
    }),

  startStopwatch: (taskId) =>
    set((state) => ({
      activeStopwatches: {
        ...state.activeStopwatches,
        [taskId]: Date.now(),
      },
    })),

  stopStopwatch: (taskId) =>
    set((state) => {
      const newStopwatches = { ...state.activeStopwatches };
      delete newStopwatches[taskId];
      return {
        activeStopwatches: newStopwatches,
      };
    }),

  isRunning: (taskId) => {
    return taskId in get().activeStopwatches;
  },
}));
