import { addDays, startOfDay, startOfMonth } from 'date-fns';

export type PeriodKey = 'today' | 'yesterday' | '7d' | '30d' | 'month' | 'custom';
export const PERIOD_LABEL: Record<PeriodKey, string> = { today: 'Hari Ini', yesterday: 'Kemarin', '7d': '7 Hari', '30d': '30 Hari', month: 'Bulan Ini', custom: 'Custom' };

/** [from, to) for a period. Custom dates are yyyy-mm-dd, inclusive. */
export function periodRange(k: PeriodKey, custom: { from: string; to: string }, now = new Date()): { from: Date; to: Date } {
  const today = startOfDay(now);
  switch (k) {
    case 'today': return { from: today, to: addDays(today, 1) };
    case 'yesterday': return { from: addDays(today, -1), to: today };
    case '7d': return { from: addDays(today, -6), to: addDays(today, 1) };
    case '30d': return { from: addDays(today, -29), to: addDays(today, 1) };
    case 'month': return { from: startOfMonth(today), to: addDays(today, 1) };
    case 'custom': {
      const from = custom.from ? startOfDay(new Date(custom.from + 'T00:00')) : today;
      const to = custom.to ? addDays(startOfDay(new Date(custom.to + 'T00:00')), 1) : addDays(today, 1);
      return { from, to: to > from ? to : addDays(from, 1) };
    }
  }
}
