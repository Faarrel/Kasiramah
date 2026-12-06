import { describe, expect, it } from 'vitest';
import { setup } from '../../test/render';
import { db } from '../schema';
import { cancelOrder, payOrder, saveOpenBill, splitOrder, type OrderDraft } from './orders';

const draft = (extra: Partial<OrderDraft> = {}): OrderDraft => ({
  id: 'ABCD1234', type: 'take_away', customerName: 'Budi', customerId: 'cu1', cashierId: 'u1',
  lines: [{ id: 'l1', productId: 'p2', name: 'Nasi Goreng', unitPrice: 32000, costPrice: 13000, quantity: 3, options: [] }], ...extra,
});

describe('order transactions', () => {
  it('pay reduces stock, writes points and receivable; cancel restores', async () => {
    const s = await setup({ tax: 10 });
    await db.customers.add({ id: 'cu1', name: 'Budi', isMember: true });
    const o = await payOrder(draft(), s, { payments: [{ method: 'cash', amount: 50000, tendered: 50000 }, { method: 'kasbon', amount: 55600 }], redeemPoints: 0 });
    expect(o.total).toBe(105600);
    expect((await db.products.get('p2'))!.stock).toBe(7);
    expect(await db.stockMovements.where('productId').equals('p2').count()).toBe(1);
    expect((await db.receivables.toArray())[0]).toMatchObject({ amount: 55600, customerId: 'cu1' });
    expect((await db.points.toArray())[0].delta).toBe(10); // floor(105.600 / 10.000)
    await expect(payOrder(draft(), s, { payments: [], redeemPoints: 0 })).rejects.toThrow('sudah dibayar');

    await cancelOrder((await db.orders.get(o.id))!, 'Salah input', 'u1', s);
    expect((await db.products.get('p2'))!.stock).toBe(10);
    expect((await db.orders.get(o.id))!.status).toBe('canceled');
    expect((await db.receivables.toArray())[0].canceled).toBe(true);
    expect((await db.points.toArray()).reduce((a, r) => a + r.delta, 0)).toBe(0);
  });

  it('open bill does not touch stock; split moves quantities', async () => {
    const s = await setup();
    const o = await saveOpenBill(draft(), s);
    expect(o.paymentStatus).toBe('unpaid');
    expect((await db.products.get('p2'))!.stock).toBe(10);
    const n = await splitOrder(o, { l1: 1 }, s);
    expect((await db.orders.get(o.id))!.lines[0].quantity).toBe(2);
    expect(n.lines[0].quantity).toBe(1);
    expect(n.total + (await db.orders.get(o.id))!.total).toBe(96000);
  });
});
