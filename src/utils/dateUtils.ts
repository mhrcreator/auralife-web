import { format, formatDistance, differenceInDays, startOfDay as fnsStartOfDay } from 'date-fns';

export function formatDatetime(ms: number): string {
  return format(new Date(ms), 'dd MMM yyyy HH:mm');
}

export function formatRelativeTime(ms: number): string {
  return formatDistance(new Date(ms), new Date(), { addSuffix: true });
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function startOfDay(ms: number): number {
  return fnsStartOfDay(new Date(ms)).getTime();
}

export function formatDatetimeLocal(ms: number): string {
  const date = new Date(ms);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function parseDatetimeLocal(str: string): number {
  return new Date(str).getTime();
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

export function formatDate(ms: number): string {
  return format(new Date(ms), 'EEE dd MMM yyyy').toUpperCase();
}

export function getWeekdayLabel(ms: number): string {
  return format(new Date(ms), 'EEE').toUpperCase();
}

export function getDaysSince(ms: number): number {
  return differenceInDays(new Date(), new Date(ms));
}
