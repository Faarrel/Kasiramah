import type { CashNote, Order, ReceivablePayment } from '../types';

/** opening + cash applied in shift + cash receivable payments + cash notes in - cash notes out */
export function expectedCash(opening: number, orders: Order[], recPays: ReceivablePayment[], notes: CashNote[]) {
  const sales = orders.filter((o) => o.status !== 'canceled')
    .flatMap((o) => o.payments).filter((p) => p.method === 'cash').reduce((s, p) => s + p.amount, 0);
  const rec = recPays.filter((p) => p.method === 'cash').reduce((s, p) => s + p.amount, 0);
  const cashNotes = notes.filter((n) => n.method === 'cash').reduce((s, n) => s + (n.type === 'in' ? n.amount : -n.amount), 0);
  return opening + sales + rec + cashNotes;
}
