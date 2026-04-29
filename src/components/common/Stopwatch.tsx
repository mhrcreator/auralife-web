'use client';

import { useEffect, useState } from 'react';
import { useStopwatchStore } from '@/store/useStopwatchStore';
import { formatDuration } from '@/utils/dateUtils';
import { Button } from '@/components/ui/Button';

interface StopwatchProps {
  taskId: string;
  skillId?: string;
  roleId?: string;
  taskName: string;
  initialSeconds: number;
  onTaskUpdate?: (seconds: number) => void;
}

export function Stopwatch({ taskId, skillId, roleId, taskName, initialSeconds, onTaskUpdate }: StopwatchProps) {
  const [elapsed, setElapsed] = useState(initialSeconds);
  const [workLogs, setWorkLogs] = useState<any[]>([]);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const { startTask, stopTask, isTaskRunning, getTaskById, addWorkLog, clearWorkLogs, getWorkLogs, updateWorkLogNote } = useStopwatchStore();
  const running = isTaskRunning(taskId);

  // Load elapsed from store on mount
  useEffect(() => {
    const storedTask = getTaskById(taskId);
    if (storedTask) {
      const timeSinceStart = Math.floor((Date.now() - storedTask.startedAt) / 1000);
      const actualElapsed = storedTask.elapsedSeconds + timeSinceStart;
      setElapsed(actualElapsed);
      setWorkLogs(storedTask.workLogs || []);
    }
  }, [taskId, getTaskById]);

  // Handle timer updates
  useEffect(() => {
    if (!running) return;

    const startTime = Date.now();
    const startElapsed = elapsed;

    const interval = setInterval(() => {
      const newElapsed = startElapsed + Math.floor((Date.now() - startTime) / 1000);
      setElapsed(newElapsed);
    }, 100);

    return () => clearInterval(interval);
  }, [running, elapsed]);

  const handleStart = () => {
    startTask(taskId, skillId, roleId, taskName, elapsed);
  };

  const handleStop = () => {
    stopTask(taskId, elapsed);
    onTaskUpdate?.(elapsed);
  };

  const handleLap = () => {
    if (!running) return; // Only allow lap when running
    
    const lapNumber = workLogs.length + 1;
    const lapName = `Lap ${lapNumber}`;
    const logId = `${taskId}-log-${Date.now()}`;
    
    // Add the work log to store
    addWorkLog(taskId, elapsed, lapName);
    
    // Optimistically update local state with the new lap
    const newLog = {
      id: logId,
      duration: elapsed,
      timestamp: Date.now(),
      note: lapName,
    };
    
    const updatedLogs = [...workLogs, newLog];
    setWorkLogs(updatedLogs);
    
    // Auto-focus the newly created lap for editing
    setEditingLogId(logId);
    setEditingName(lapName);
  };

  const handleSaveName = (logId: string) => {
    updateWorkLogNote(taskId, logId, editingName);
    setWorkLogs(getWorkLogs(taskId));
    setEditingLogId(null);
    setEditingName('');
  };

  const handleClearWorkLogs = () => {
    clearWorkLogs(taskId);
    setWorkLogs([]);
  };

  const handleEditName = (logId: string, currentName: string) => {
    setEditingLogId(logId);
    setEditingName(currentName || '');
  };

  const getLogDuration = (logIndex: number) => {
    if (logIndex === 0) {
      return workLogs[0].duration;
    }
    return workLogs[logIndex].duration - workLogs[logIndex - 1].duration;
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-4xl font-mono text-[#7C3AED] tracking-wider">{formatDuration(elapsed)}</div>
      
      {/* Control Buttons */}
      <div className="flex gap-2">
        {!running ? (
          <Button variant="primary" onClick={handleStart}>
            ▶ START
          </Button>
        ) : (
          <>
            <Button variant="danger" onClick={handleStop}>
              ⏹ STOP
            </Button>
            <Button variant="secondary" onClick={handleLap}>
              🏁 LAP
            </Button>
          </>
        )}
      </div>

      {/* Work Logs Section */}
      {workLogs.length > 0 && (
        <div className="w-full space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono font-bold text-[#A1A1AA]">WORK LOG</h3>
            <button
              onClick={handleClearWorkLogs}
              className="text-xs font-mono text-[#EF4444] hover:text-[#FF6B6B] transition-colors"
            >
              🗑️ CLEAR
            </button>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {workLogs.map((log, index) => (
              <div
                key={log.id}
                className="p-3 bg-[#2A2A30] rounded border-l-2 border-l-[#7C3AED] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#52525B]">
                    +{formatDuration(getLogDuration(index))}
                  </span>
                  <span className="text-xs font-mono text-[#7C3AED] font-bold">
                    {formatDuration(log.duration)}
                  </span>
                </div>
                {editingLogId === log.id ? (
                  <div className="space-y-1">
                    <input
                      autoFocus
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onFocus={(e) => e.currentTarget.select()}
                      onBlur={() => handleSaveName(log.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveName(log.id);
                        if (e.key === 'Escape') {
                          setEditingLogId(null);
                          setEditingName('');
                        }
                      }}
                      className="w-full bg-[#1A1A1F] border border-[#7C3AED] rounded px-2 py-1 text-xs font-mono text-[#F4F4F5] focus:outline-none"
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => handleEditName(log.id, log.note)}
                    className="w-full text-left text-xs text-[#A1A1AA] hover:text-[#7C3AED] transition-colors cursor-pointer font-mono"
                  >
                    {log.note ? (
                      <span>{log.note}</span>
                    ) : (
                      <span className="text-[#52525B]">Click to edit name...</span>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
