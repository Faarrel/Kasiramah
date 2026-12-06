import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/schema';
import { receivableRows } from '../../services/receivable';

/** All non-canceled receivables with paid, remaining and status derived. */
export function useReceivables(customerId?: string) {
  return useLiveQuery(async () => {
    const [recs, pays, customers] = await Promise.all([
      customerId ? db.receivables.where('customerId').equals(customerId).toArray() : db.receivables.toArray(),
      db.receivablePayments.toArray(), db.customers.toArray(),
    ]);
    return receivableRows(recs, pays).map((r) => ({ ...r, customerName: customers.find((c) => c.id === r.customerId)?.name ?? '-' }))
      .sort((a, b) => Number(a.remaining === 0) - Number(b.remaining === 0) || b.createdAt.localeCompare(a.createdAt));
  }, [customerId]);
}
export type ReceivableRow = NonNullable<ReturnType<typeof useReceivables>>[number];
