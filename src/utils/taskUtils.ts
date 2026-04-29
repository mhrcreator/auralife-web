import { SkillTask, RoleTask } from '@/types';
import { startOfDay } from './dateUtils';

export function effectiveStatus(
  task: SkillTask | RoleTask
): 'pending' | 'active' | 'completed' | 'overdue' {
  if (task.status === 'completed') return 'completed';

  const now = Date.now();
  if (now >= task.endDatetime) return 'overdue';
  if (now >= task.startDatetime) return 'active';
  return 'pending';
}

export function computeStreak(tasks: Array<{ completedAt: number | null }>): number {
  if (tasks.length === 0) return 0;

  const completedTasks = tasks.filter((t) => t.completedAt !== null);
  if (completedTasks.length === 0) return 0;

  const completedDays = new Set<number>();
  completedTasks.forEach((task) => {
    if (task.completedAt) {
      const day = startOfDay(task.completedAt);
      completedDays.add(day);
    }
  });

  const sortedDays = Array.from(completedDays).sort((a, b) => b - a);

  let streak = 1;
  const now = Date.now();
  const todayStart = startOfDay(now);

  if (sortedDays[0] < todayStart) {
    // Last completion was before today, so streak is broken
    return 0;
  }

  if (sortedDays[0] !== todayStart) {
    return 0;
  }

  for (let i = 1; i < sortedDays.length; i++) {
    const expected = sortedDays[i - 1] - 24 * 60 * 60 * 1000;
    if (sortedDays[i] === expected) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function isOverdue(task: SkillTask | RoleTask): boolean {
  return Date.now() > task.endDatetime && task.status !== 'completed';
}

export function isActive(task: SkillTask | RoleTask): boolean {
  const now = Date.now();
  return now >= task.startDatetime && now < task.endDatetime && task.status !== 'completed';
}

export function isPending(task: SkillTask | RoleTask): boolean {
  return Date.now() < task.startDatetime && task.status !== 'completed';
}
