import type { CashNote, Order, PayMethod, Product } from '../types';
import { lineNet } from './money';

/** Orders that count as sales: paid and not canceled. Kasbon counts at sale time. */
export const isSale = (o: Order) => o.paymentStatus === 'paid' && o.status !== 'canceled';
export const saleDate = (o: Order) => o.paidAt ?? o.createdAt;

export interface NetProfitInput { sales: number; tax: number; cogs: number; expense: number; income: number }
/** (Penjualan - Total Pajak) - Modal Terjual - Pengeluaran + Pemasukan */
export const netProfit = (i: NetProfitInput) => i.sales - i.tax - i.cogs - i.expense + i.income;
export const average = (sales: number, count: number) => (count ? Math.round(sales / count) : 0);

export interface Summary {
  sales: number; tax: number; trx: number; avg: number; expense: number; income: number;
  stockValue: number; cogs: number; receivable: number; receivableCount: number; profit: number;
}

export function summarize(orders: Order[], notes: CashNote[], products: Product[], receivableRemaining: number[]): Summary {
  const sold = orders.filter(isSale);
  const sales = sold.reduce((s, o) => s + o.total, 0);
  const tax = sold.reduce((s, o) => s + o.taxAmount, 0);
  const cogs = Math.round(sold.flatMap((o) => o.lines).reduce((s, l) => s + (l.costPrice ?? 0) * l.quantity, 0));
  const expense = notes.filter((n) => n.type === 'out').reduce((s, n) => s + n.amount, 0);
  const income = notes.filter((n) => n.type === 'in').reduce((s, n) => s + n.amount, 0);
  const stockValue = Math.round(products.filter((p) => p.trackStock).reduce((s, p) => s + (p.costPrice ?? 0) * Math.max(0, p.stock), 0));
  const open = receivableRemaining.filter((r) => r > 0);
  return {
    sales, tax, trx: sold.length, avg: average(sales, sold.length), expense, income, stockValue, cogs,
    receivable: open.reduce((s, r) => s + r, 0), receivableCount: open.length,
    profit: netProfit({ sales, tax, cogs, expense, income }),
  };
}

export function paymentRecap(orders: Order[]) {
  const out: Partial<Record<PayMethod, number>> = {};
  for (const p of orders.filter(isSale).flatMap((o) => o.payments)) out[p.method] = (out[p.method] ?? 0) + p.amount;
  return out;
}

/** Label of an order's payment: one method or "Campuran". */
export function paymentLabel(o: Order): PayMethod | 'mixed' | 'unpaid' {
  const ms = [...new Set(o.payments.map((p) => p.method))];
  return ms.length === 0 ? 'unpaid' : ms.length === 1 ? ms[0] : 'mixed';
}

export function topProducts(orders: Order[], products: Product[], limit = 10) {
  const map = new Map<string, { name: string; qty: number; revenue: number; categoryId?: string }>();
  for (const l of orders.filter(isSale).flatMap((o) => o.lines)) {
    const r = map.get(l.productId) ?? { name: l.name, qty: 0, revenue: 0, categoryId: products.find((p) => p.id === l.productId)?.categoryId };
    r.qty += l.quantity;
    r.revenue += lineNet(l);
    map.set(l.productId, r);
  }
  const all = [...map.values()];
  const byCategory = new Map<string, number>();
  for (const r of all) byCategory.set(r.categoryId ?? '', (byCategory.get(r.categoryId ?? '') ?? 0) + r.revenue);
  return { top: all.sort((a, b) => b.qty - a.qty || b.revenue - a.revenue).slice(0, limit), byCategory };
}

export function perStaff(orders: Order[]) {
  const map = new Map<string, { count: number; revenue: number }>();
  for (const o of orders.filter(isSale)) {
    if (!o.staffId) continue;
    const r = map.get(o.staffId) ?? { count: 0, revenue: 0 };
    r.count++; r.revenue += o.total;
    map.set(o.staffId, r);
  }
  return map;
}

/** Bars: per hour for one day, per day up to 31 days, per month beyond. */
export function salesChart(orders: Order[], from: Date, to: Date) {
  const days = Math.round((to.getTime() - from.getTime()) / 86400000);
  const mode = days <= 1 ? 'hour' : days <= 31 ? 'day' : 'month';
  const keyOf = (d: Date) => (mode === 'hour' ? d.getHours() : mode === 'day' ? Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - from.getTime()) / 86400000) : (d.getFullYear() - from.getFullYear()) * 12 + d.getMonth() - from.getMonth());
  const count = mode === 'hour' ? 24 : mode === 'day' ? Math.max(1, days) : keyOf(to) + 1;
  const bars = Array.from({ length: count }, (_, i) => {
    const d = mode === 'hour' ? i : mode === 'day' ? new Date(from.getTime() + i * 86400000) : new Date(from.getFullYear(), from.getMonth() + i, 1);
    return { key: i, date: d, value: 0 };
  });
  for (const o of orders.filter(isSale)) {
    const b = bars[keyOf(new Date(saleDate(o)))];
    if (b) b.value += o.total;
  }
  return { mode, bars } as const;
}
