import { describe, expect, it, vi } from 'vitest';
import { uid } from '../lib/id';
import { fitUnder } from '../lib/image';
import { normalizeWa } from './whatsapp';
import { can } from './permissions';
import { expectedCash } from './shift';
import { enabledTypes, PRESETS, presetBusiness, setModule } from './modules';
import type { Order } from '../types';

describe('uid', () => {
  it('works without crypto.randomUUID (plain http)', () => {
    const c = globalThis.crypto;
    vi.stubGlobal('crypto', { getRandomValues: c.getRandomValues.bind(c) });
    try {
      const a = uid();
      expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
      expect(uid()).not.toBe(a);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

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

describe('shift', () => {
  it('expected cash', () => {
    const o = (amount: number, status = 'completed') => ({ status, payments: [{ method: 'cash', amount }, { method: 'qris', amount: 999 }] }) as unknown as Order;
    const v = expectedCash(100000, [o(50000), o(20000, 'canceled')], [
      { id: '', type: 'out', date: '', category: '', amount: 15000, method: 'cash', userId: '' },
      { id: '', type: 'in', date: '', category: '', amount: 5000, method: 'transfer', userId: '' },
    ]);
    expect(v).toBe(100000 + 50000 - 15000);
  });
});

describe('presets', () => {
  it('each preset sets modules and noun', () => {
    expect(presetBusiness('cafe')).toMatchObject({ itemNoun: 'Menu', modules: { tables: true, kitchen: true, service: true, barcode: false } });
    expect(presetBusiness('warung')).toMatchObject({ itemNoun: 'Menu', modules: { tables: false, openBill: false, kitchen: true, weight: true } });
    expect(presetBusiness('toko')).toMatchObject({ itemNoun: 'Produk', modules: { openBill: false, orderTypes: false, barcode: true, weight: true, stock: true } });
    expect(presetBusiness('jasa')).toMatchObject({ itemNoun: 'Layanan', modules: { stock: false, staff: true, openBill: false } });
    const c = presetBusiness('custom').modules;
    expect(Object.entries(c).filter(([, v]) => v).map(([k]) => k).sort()).toEqual(['options']);
    expect(Object.keys(PRESETS)).toHaveLength(5);
  });
  it('order types: module off is take away only, fewer than two picked means all', () => {
    const b = presetBusiness('cafe');
    expect(enabledTypes(b)).toEqual(['dine_in', 'take_away', 'delivery']);
    expect(enabledTypes({ ...b, orderTypes: ['delivery', 'dine_in'] })).toEqual(['dine_in', 'delivery']);
    expect(enabledTypes({ ...b, orderTypes: ['delivery'] })).toEqual(['dine_in', 'take_away', 'delivery']);
    expect(enabledTypes(presetBusiness('toko'))).toEqual(['take_away']);
  });
  it('pay first by default: no preset turns on open bill', () => {
    expect(Object.values(PRESETS).some((p) => p.modules.openBill)).toBe(false);
  });
  it('tables pulls in orderTypes, not openBill', () => {
    const m = setModule(presetBusiness('toko').modules, 'tables', true);
    expect(m).toMatchObject({ tables: true, orderTypes: true, openBill: false });
  });
});

describe('fitUnder', () => {
  // Fake encoder: size grows with side and quality.
  const enc = async (side: number, q: number) => new Blob([new Uint8Array(Math.round(side * side * q))]);
  it('lowers quality before shrinking', async () => {
    expect((await fitUnder(enc, 480, 480 * 480 * 0.6)).size).toBe(Math.round(480 * 480 * 0.55));
  });
  it('shrinks the side when quality alone is not enough', async () => {
    expect((await fitUnder(enc, 480, 100_000)).size).toBeLessThanOrEqual(100_000);
  });
  it('returns the smallest try when nothing fits', async () => {
    expect((await fitUnder(enc, 480, 1)).size).toBe(Math.round(152 * 152 * 0.55));
  });
});
