import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/schema';
import { receivableRows } from '../../services/receivable';

/** Everything the three tabs need for one period. */
export function useReportData(from: Date, to: Date) {
  const f = from.toISOString(), t = to.toISOString();
  return useLiveQuery(async () => {
    const [orders, notes, products, recs, pays, users, staff, categories, shifts] = await Promise.all([
      db.orders.where('paidAt').between(f, t, true, false).toArray(),
      db.cashNotes.where('date').between(f, t, true, false).toArray(),
      db.products.toArray(), db.receivables.toArray(), db.receivablePayments.toArray(),
      db.users.toArray(), db.staff.toArray(), db.categories.toArray(),
      db.shifts.where('openedAt').between(f, t, true, false).toArray(),
    ]);
    orders.sort((a, b) => (b.paidAt ?? '').localeCompare(a.paidAt ?? ''));
    notes.sort((a, b) => b.date.localeCompare(a.date));
    return { orders, notes, products, receivables: receivableRows(recs, pays), users, staff, categories, shifts: shifts.filter((s) => s.closedAt) };
  }, [f, t]);
}
export type ReportData = NonNullable<ReturnType<typeof useReportData>>;
