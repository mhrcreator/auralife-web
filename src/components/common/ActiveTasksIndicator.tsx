'use client';

import { useStopwatchStore } from '@/store/useStopwatchStore';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatDuration } from '@/utils/dateUtils';

export function ActiveTasksIndicator() {
  const [activeTasks, setActiveTasks] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    // Subscribe to store changes (single-arg listener for current typings)
    let lastSnapshot: string | null = null;
    const unsubscribe = useStopwatchStore.subscribe((state) => {
      const snap = JSON.stringify(state.activeTasks);
      if (snap !== lastSnapshot) {
        lastSnapshot = snap;
        setActiveTasks(Object.values(state.activeTasks));
      }
    });

    // Initial update
    const currentTasks = useStopwatchStore.getState().activeTasks;
    setActiveTasks(Object.values(currentTasks));

    // Also update every 500ms to catch elapsed time changes
    const interval = setInterval(() => {
      const tasks = useStopwatchStore.getState().activeTasks;
      setActiveTasks(Object.values(tasks));
    }, 500);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [isMounted]);

  if (!isMounted) {
    return null;
  }

  const tasks = activeTasks;

  if (tasks.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Dropdown Panel */}
      {isOpen ? (
        <div className="absolute bottom-0 right-0 bg-[#1A1A1F] border-2 border-[#EF4444] rounded-lg shadow-xl overflow-hidden w-80">
          {/* Header */}
          <div className="p-4 border-b-2 border-[#EF4444] bg-[#2A2A30]/70 flex items-center justify-between">
            <div>
              <p className="text-sm font-mono font-bold text-[#EF4444]">⏱ ACTIVE TASKS</p>
              <p className="text-xs text-[#A1A1AA] mt-1">{tasks.length} task{tasks.length > 1 ? 's' : ''} running</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-[#EF4444] hover:text-[#FF6B6B] font-bold text-lg"
            >
              ✕
            </button>
          </div>

          {/* Tasks List */}
          <div className="max-h-96 overflow-y-auto">
            {tasks.map((task, index) => (
              <Link
                key={task.taskId}
                href={task.skillId ? `/skills/${task.skillId}/tasks/${task.taskId}` : `/roles/${task.roleId}/tasks/${task.taskId}`}
              >
                <div
                  className={`p-4 border-b border-[#2A2A30] hover:bg-[#2A2A30] cursor-pointer transition-colors ${
                    index === tasks.length - 1 ? '' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <p className="text-sm font-mono text-[#F4F4F5] line-clamp-2 flex-1">{task.taskName}</p>
                    <span className="text-lg font-mono bg-[#EF4444]/20 text-[#EF4444] px-3 py-1 rounded whitespace-nowrap font-bold">
                      {formatDuration(task.elapsedSeconds)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#52525B]">
                    <span>{task.skillId ? '📚' : '👤'}</span>
                    <span>{task.skillId ? 'Skill Task' : 'Role Task'}</span>
                    <span>•</span>
                    <span>Click to continue</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        /* Closed Tab */
        <button
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 bg-[#EF4444] hover:bg-[#FF6B6B] text-white rounded-lg flex flex-col items-center justify-center shadow-lg font-bold transition-all border-2 border-[#EF4444] hover:border-[#FF6B6B]"
          title={`${tasks.length} active task${tasks.length > 1 ? 's' : ''}`}
        >
          <span className="text-2xl">⏱</span>
          <span className="text-xs mt-1">{tasks.length}</span>
        </button>
      )}
    </div>
  );
}
