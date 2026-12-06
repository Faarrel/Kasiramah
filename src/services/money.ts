import type { Discount, OrderLine, PayMethod } from '../types';

const nf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const qf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 3 });

/** 16500 -> "Rp16.500", -5000 -> "-Rp5.000" */
export function formatRp(n: number): string {
  const v = Math.round(n);
  return (v < 0 ? '-Rp' : 'Rp') + nf.format(Math.abs(v));
}

/** "Rp1.250.000" -> 1250000. Ignores everything but digits and a leading minus. */
export function parseRp(s: string): number {
  const digits = s.replace(/[^\d]/g, '');
  if (!digits) return 0;
  return (s.trim().startsWith('-') ? -1 : 1) * parseInt(digits, 10);
}

/** 2.5 -> "2,5", with optional unit -> "2,5 kg" */
export function formatQty(q: number, unit?: string): string {
  return qf.format(q) + (unit ? ` ${unit}` : '');
}

/** "2,5" -> 2.5 (max 3 decimals). Returns NaN when invalid. */
export function parseQty(s: string): number {
  const v = Number(s.trim().replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : NaN;
}

export function discountValue(base: number, d?: Discount): number {
  if (!d || base <= 0) return 0;
  const v = d.type === 'percent' ? Math.round((base * d.value) / 100) : d.value;
  return Math.max(0, Math.min(v, base));
}

export const unitPriceWithOptions = (l: Pick<OrderLine, 'unitPrice' | 'options'>) =>
  l.unitPrice + l.options.reduce((s, o) => s + o.priceDelta, 0);

export const lineGross = (l: Pick<OrderLine, 'unitPrice' | 'options' | 'quantity'>) =>
  Math.round(unitPriceWithOptions(l) * l.quantity);

export const lineNet = (l: Pick<OrderLine, 'unitPrice' | 'options' | 'quantity' | 'discount'>) => {
  const g = lineGross(l);
  return g - discountValue(g, l.discount);
};

export interface TotalsInput {
  lines: Pick<OrderLine, 'unitPrice' | 'options' | 'quantity' | 'discount'>[];
  discount?: Discount;
  voucher?: Discount;
  serviceRate?: number;
  taxRate?: number;
  taxOnService?: boolean;
  rounding?: 0 | 100 | 500;
}

export interface Totals {
  subtotal: number; lineDiscount: number; orderDiscount: number; discountAmount: number;
  serviceAmount: number; taxAmount: number; roundingAmount: number; total: number;
}

/** Order: line prices, line discounts, order discount, voucher, service, tax, rounding. */
export function computeTotals(i: TotalsInput): Totals {
  const subtotal = i.lines.reduce((s, l) => s + lineGross(l), 0);
  const afterLines = i.lines.reduce((s, l) => s + lineNet(l), 0);
  const lineDiscount = subtotal - afterLines;
  const od = discountValue(afterLines, i.discount);
  const vd = discountValue(afterLines - od, i.voucher);
  const orderDiscount = od + vd;
  const base = afterLines - orderDiscount;
  const serviceAmount = Math.round((base * (i.serviceRate ?? 0)) / 100);
  const taxAmount = Math.round(((base + (i.taxOnService ? serviceAmount : 0)) * (i.taxRate ?? 0)) / 100);
  const raw = base + serviceAmount + taxAmount;
  const total = i.rounding ? Math.round(raw / i.rounding) * i.rounding : raw;
  return { subtotal, lineDiscount, orderDiscount, discountAmount: lineDiscount + orderDiscount, serviceAmount, taxAmount, roundingAmount: total - raw, total };
}

export interface PayEntry { method: PayMethod; value: number }
export interface AppliedPayment { method: PayMethod; amount: number; tendered?: number }

/**
 * Applies entries to the total in order; kasbon always last and covers whatever is left.
 * Cash may exceed what is owed; the excess is change.
 */
export function applyPayments(total: number, entries: PayEntry[]) {
  const ordered = [...entries.filter((e) => e.method !== 'kasbon'), ...entries.filter((e) => e.method === 'kasbon')];
  let remaining = total;
  let change = 0;
  const payments: AppliedPayment[] = [];
  for (const e of ordered) {
    if (e.method === 'kasbon') {
      if (remaining > 0) payments.push({ method: 'kasbon', amount: remaining });
      remaining = 0;
      continue;
    }
    const amount = Math.max(0, Math.min(e.value, remaining));
    if (e.method === 'cash') {
      change += Math.max(0, e.value - amount);
      if (e.value > 0) payments.push({ method: 'cash', amount, tendered: e.value });
    } else if (amount > 0) payments.push({ method: e.method, amount });
    remaining -= amount;
  }
  const paid = total - remaining;
  return { payments, paid, remaining, change, covered: remaining === 0 };
}

/** Next three round cash amounts above the total, e.g. 16.500 -> 20.000, 50.000, 100.000. */
export function quickCash(total: number): number[] {
  const out = new Set<number>();
  for (const d of [5000, 10000, 20000, 50000, 100000]) {
    const v = Math.ceil(total / d) * d;
    if (v > total) out.add(v);
  }
  return [...out].sort((a, b) => a - b).slice(0, 3);
}
