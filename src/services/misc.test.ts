import { describe, expect, it } from 'vitest';
import { normalizeWa } from './whatsapp';
import { can } from './permissions';
import { pointsBalance, pointsEarned, maxRedeemable } from './loyalty';
import { receivableRows } from './receivable';
import { expectedCash } from './shift';
import { PRESETS, presetBusiness, setModule } from './modules';
import type { Order } from '../types';

describe('whatsapp', () => {
  it.each([['08123456789', '628123456789'], ['8123456789', '628123456789'], ['+62 812-3456-789', '628123456789'], ['628123456789', '628123456789']])('%s', (a, b) => expect(normalizeWa(a)).toBe(b));
});

describe('permissions', () => {
  it('owner can everything, cashier limited', () => {
    expect(can('owner', 'viewProfit')).toBe(true);
    expect(can('cashier', 'viewProfit')).toBe(false);
    expect(can('cashier', 'exportReport')).toBe(false);
    expect(can('cashier', 'cancelPaidOrder')).toBe(false);
    expect(can(undefined, 'viewProfit')).toBe(false);
  });
});

describe('loyalty', () => {
  it('earn and redeem', () => {
    expect(pointsEarned(125000, 10000)).toBe(12);
    expect(pointsBalance([{ delta: 12 }, { delta: -5 }, { delta: 3 }])).toBe(10);
    expect(maxRedeemable(50, 1500, 100, 10)).toBe(15);
    expect(maxRedeemable(5, 100000, 100, 10)).toBe(0);
  });
});

describe('receivables', () => {
  it('remaining after partial settlements', () => {
    const rows = receivableRows([{ id: 'r', orderId: 'o', customerId: 'c', amount: 100000, createdAt: '' }], [
      { id: '1', receivableId: 'r', amount: 30000, method: 'cash', paidAt: '', userId: 'u' },
      { id: '2', receivableId: 'r', amount: 20000, method: 'qris', paidAt: '', userId: 'u' },
    ]);
    expect(rows[0]).toMatchObject({ paid: 50000, remaining: 50000, status: 'Belum Lunas' });
    const done = receivableRows([{ id: 'r', orderId: 'o', customerId: 'c', amount: 100, createdAt: '' }], [{ id: '1', receivableId: 'r', amount: 100, method: 'cash', paidAt: '', userId: 'u' }]);
    expect(done[0].status).toBe('Lunas');
  });
});

describe('shift', () => {
  it('expected cash', () => {
    const o = (amount: number, status = 'completed') => ({ status, payments: [{ method: 'cash', amount }, { method: 'qris', amount: 999 }] }) as unknown as Order;
    const v = expectedCash(100000, [o(50000), o(20000, 'canceled')], [{ id: '', receivableId: '', amount: 10000, method: 'cash', paidAt: '', userId: '' }], [
      { id: '', type: 'out', date: '', category: '', amount: 15000, method: 'cash', userId: '' },
      { id: '', type: 'in', date: '', category: '', amount: 5000, method: 'transfer', userId: '' },
    ]);
    expect(v).toBe(100000 + 50000 + 10000 - 15000);
  });
});

describe('presets', () => {
  it('each preset sets modules and noun', () => {
    expect(presetBusiness('cafe')).toMatchObject({ itemNoun: 'Menu', modules: { tables: true, kitchen: true, service: true, barcode: false } });
    expect(presetBusiness('warung')).toMatchObject({ itemNoun: 'Menu', modules: { tables: false, openBill: true, weight: true } });
    expect(presetBusiness('toko')).toMatchObject({ itemNoun: 'Produk', modules: { openBill: false, orderTypes: false, barcode: true, weight: true, stock: true } });
    expect(presetBusiness('jasa')).toMatchObject({ itemNoun: 'Layanan', modules: { stock: false, staff: true, openBill: true } });
    const c = presetBusiness('custom').modules;
    expect(Object.entries(c).filter(([, v]) => v).map(([k]) => k).sort()).toEqual(['kasbon', 'members', 'options']);
    expect(Object.keys(PRESETS)).toHaveLength(5);
  });
  it('tables pulls in orderTypes and openBill', () => {
    const m = setModule(presetBusiness('toko').modules, 'tables', true);
    expect(m).toMatchObject({ tables: true, orderTypes: true, openBill: true });
  });
});
