import { differenceInMinutes, isYesterday } from 'date-fns';
import { fmtDateTime } from '../services/receipt';

/** "Baru saja", "6 mnt lalu", "2 jam lalu", "Kemarin", or an absolute date. */
export function relTime(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const m = differenceInMinutes(now, d);
  if (m < 1) return 'Baru saja';
  if (m < 60) return `${m} mnt lalu`;
  if (m < 24 * 60 && d.getDate() === now.getDate()) return `${Math.floor(m / 60)} jam lalu`;
  if (isYesterday(d)) return 'Kemarin';
  return fmtDateTime(iso);
}
