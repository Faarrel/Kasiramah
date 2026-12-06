import type { Receivable, ReceivablePayment } from '../types';

export const receivableRemaining = (r: Pick<Receivable, 'amount'>, pays: Pick<ReceivablePayment, 'amount'>[]) =>
  Math.max(0, r.amount - pays.reduce((s, p) => s + p.amount, 0));

export function receivableRows(recs: Receivable[], pays: ReceivablePayment[]) {
  return recs.filter((r) => !r.canceled).map((r) => {
    const mine = pays.filter((p) => p.receivableId === r.id);
    const paid = mine.reduce((s, p) => s + p.amount, 0);
    const remaining = receivableRemaining(r, mine);
    return { ...r, paid, remaining, status: remaining === 0 ? ('Lunas' as const) : ('Belum Lunas' as const) };
  });
}

export const customerKasbonBalance = (customerId: string, recs: Receivable[], pays: ReceivablePayment[]) =>
  receivableRows(recs.filter((r) => r.customerId === customerId), pays).reduce((s, r) => s + r.remaining, 0);
