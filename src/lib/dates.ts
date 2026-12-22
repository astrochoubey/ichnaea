import type { Quarter } from '../types/ichnaea';

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const MONTH_SHORT = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
] as const;

export const WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export const QUARTER_META: Record<Quarter, { label: string; range: string; months: number[] }> = {
  1: { label: 'Q1', range: 'Jan – Mar', months: [1, 2, 3] },
  2: { label: 'Q2', range: 'Apr – Jun', months: [4, 5, 6] },
  3: { label: 'Q3', range: 'Jul – Sep', months: [7, 8, 9] },
  4: { label: 'Q4', range: 'Oct – Dec', months: [10, 11, 12] },
};

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function todayDateKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

export function defaultDateForYear(year: number): string {
  const now = new Date();
  if (now.getFullYear() === year) return todayDateKey();
  return `${year}-01-04`;
}

export function defaultMonthForYear(year: number): number {
  const now = new Date();
  if (now.getFullYear() === year) return now.getMonth() + 1;
  return 1;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function shiftDateKey(dateKey: string, days: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + days);
  return formatDateKey(d);
}

export function formatReadableDate(dateKey: string): string {
  if (!dateKey) return '';
  const d = parseDateKey(dateKey);
  if (Number.isNaN(d.getTime())) return dateKey;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(dateKey: string): string {
  if (!dateKey) return '';
  const d = parseDateKey(dateKey);
  if (Number.isNaN(d.getTime())) return dateKey;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function quarterFromMonth(month: number): Quarter {
  if (month <= 3) return 1;
  if (month <= 6) return 2;
  if (month <= 9) return 3;
  return 4;
}

export function isoWeekKeyFromDate(date: Date): string {
  const tmp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((tmp.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${tmp.getUTCFullYear()}-W${pad2(weekNo)}`;
}

export function weekKeyFromDateKey(dateKey: string): string {
  return isoWeekKeyFromDate(parseDateKey(dateKey));
}

export function weekStartFromKey(weekKey: string): Date {
  const match = /^(\d{4})-W(\d{2})$/.exec(weekKey);
  if (!match) return new Date();
  const year = Number(match[1]);
  const week = Number(match[2]);
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const day = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - day + 1 + (week - 1) * 7);
  return new Date(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate());
}

export function shiftWeekKey(weekKey: string, deltaWeeks: number): string {
  const start = weekStartFromKey(weekKey);
  start.setDate(start.getDate() + deltaWeeks * 7);
  return isoWeekKeyFromDate(start);
}

export function weekDateKeys(weekKey: string): string[] {
  const monday = weekStartFromKey(weekKey);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return formatDateKey(d);
  });
}

export function formatWeekRange(weekKey: string): string {
  const days = weekDateKeys(weekKey);
  const first = parseDateKey(days[0]);
  const last = parseDateKey(days[6]);
  const firstLabel = first.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const lastLabel =
    first.getMonth() === last.getMonth()
      ? String(last.getDate())
      : last.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${firstLabel} – ${lastLabel}`;
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
