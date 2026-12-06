import { describe, expect, it } from 'vitest';
import { average, netProfit, summarize } from './report';
import type { Order } from '../types';

describe('report formulas', () => {
  it('fixture from the reference screenshot', () => {
    expect(netProfit({ sales: 6535870, tax: 594170, cogs: 1863500, expense: 80000, income: 0 })).toBe(3998200);
    expect(average(6535870, 57)).toBe(114664);
  });
  it('summarize skips canceled and unpaid, counts kasbon', () => {
    const base = { queueNo: 1, type: 'take_away', customerName: '', subtotal: 0, discountAmount: 0, serviceAmount: 0, roundingAmount: 0, cashierId: 'u', createdAt: '', updatedAt: '' } as const;
    const line = (cost: number, qty: number) => ({ id: 'l', productId: 'p', name: 'x', unitPrice: 0, costPrice: cost, quantity: qty, options: [] });
    const orders = [
      { ...base, id: 'A', status: 'completed', paymentStatus: 'paid', total: 110000, taxAmount: 10000, lines: [line(20000, 2)], payments: [{ id: '1', method: 'kasbon', amount: 110000, paidAt: '' }] },
      { ...base, id: 'B', status: 'canceled', paymentStatus: 'paid', total: 50000, taxAmount: 0, lines: [line(1000, 1)], payments: [] },
      { ...base, id: 'C', status: 'in_progress', paymentStatus: 'unpaid', total: 70000, taxAmount: 0, lines: [line(1000, 1)], payments: [] },
    ] as Order[];
    const s = summarize(orders, [{ id: 'n', type: 'out', date: '', category: 'x', amount: 5000, method: 'cash', userId: 'u' }], [], [110000, 0]);
    expect(s).toMatchObject({ sales: 110000, tax: 10000, trx: 1, cogs: 40000, expense: 5000, receivable: 110000, receivableCount: 1, profit: 55000 });
  });
});
