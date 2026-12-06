import { describe, expect, it } from 'vitest';
import { applyPayments, computeTotals, formatQty, formatRp, lineGross, parseQty, parseRp, quickCash } from './money';

const L = (unitPrice: number, quantity = 1, extra: object = {}) => ({ unitPrice, quantity, options: [], ...extra });

describe('rupiah', () => {
  it('formats', () => {
    expect(formatRp(16500)).toBe('Rp16.500');
    expect(formatRp(1250000)).toBe('Rp1.250.000');
    expect(formatRp(0)).toBe('Rp0');
    expect(formatRp(-5000)).toBe('-Rp5.000');
  });
  it('parses', () => {
    expect(parseRp('Rp1.250.000')).toBe(1250000);
    expect(parseRp('16500')).toBe(16500);
    expect(parseRp('')).toBe(0);
  });
  it('quantities', () => {
    expect(formatQty(2.5, 'kg')).toBe('2,5 kg');
    expect(parseQty('2,5')).toBe(2.5);
    expect(parseQty('0,3333')).toBe(0.333);
    expect(parseQty('abc')).toBeNaN();
  });
});

describe('totals', () => {
  it('reference example: 111.000 + 10% tax = 122.100', () => {
    const t = computeTotals({ lines: [L(111000)], taxRate: 10 });
    expect(t.taxAmount).toBe(11100);
    expect(t.total).toBe(122100);
  });
  it('line discount, order discount, voucher, service, tax, rounding', () => {
    const t = computeTotals({
      lines: [L(20000, 2, { discount: { type: 'percent', value: 10 } }), L(15000, 1, { options: [{ groupName: 'x', optionName: 'y', priceDelta: 5000 }] })],
      discount: { type: 'amount', value: 5000 },
      voucher: { type: 'percent', value: 10 },
      serviceRate: 5, taxRate: 10, taxOnService: true, rounding: 500,
    });
    // gross 40000 + 20000 = 60000; line disc 4000 -> 56000; order 5000 -> 51000; voucher 5100 -> 45900
    expect(t.subtotal).toBe(60000);
    expect(t.discountAmount).toBe(4000 + 5000 + 5100);
    expect(t.serviceAmount).toBe(2295);
    expect(t.taxAmount).toBe(Math.round((45900 + 2295) * 0.1)); // 4820 (4819.5 rounds up)
    expect(t.total % 500).toBe(0);
    expect(t.total - t.roundingAmount).toBe(45900 + 2295 + t.taxAmount);
  });
  it('discount never exceeds base', () => {
    expect(computeTotals({ lines: [L(3000)], discount: { type: 'amount', value: 5000 } }).total).toBe(0);
  });
  it('decimal quantity stays integer money', () => {
    expect(lineGross(L(17000, 2.5))).toBe(42500);
    expect(lineGross(L(14000, 0.333))).toBe(4662);
  });
});

describe('payments', () => {
  it('split cash + qris with change', () => {
    const r = applyPayments(122100, [{ method: 'qris', value: 100000 }, { method: 'cash', value: 50000 }]);
    expect(r.covered).toBe(true);
    expect(r.change).toBe(27900);
    expect(r.payments.find((p) => p.method === 'cash')?.amount).toBe(22100);
  });
  it('not covered', () => {
    const r = applyPayments(50000, [{ method: 'cash', value: 20000 }]);
    expect(r.covered).toBe(false);
    expect(r.remaining).toBe(30000);
  });
  it('kasbon covers the rest', () => {
    const r = applyPayments(50000, [{ method: 'kasbon', value: 0 }, { method: 'cash', value: 20000 }]);
    expect(r.covered).toBe(true);
    expect(r.payments).toEqual([{ method: 'cash', amount: 20000, tendered: 20000 }, { method: 'kasbon', amount: 30000 }]);
  });
  it('quick cash', () => {
    expect(quickCash(16500)).toEqual([20000, 50000, 100000]);
  });
});
