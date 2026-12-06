import { startOfDay } from 'date-fns';
import { computeTotals } from '../../services/money';
import { isModuleOn } from '../../services/modules';
import { pointsEarned } from '../../services/loyalty';
import type { AppliedPayment as AppPayment } from '../../services/money';
import type { AppSettings, Order, OrderLine, PointsRow, StockMovement } from '../../types';
import { uid, orderId } from '../../lib/id';
import { db } from '../schema';

type Draft = Pick<Order, 'lines' | 'discount' | 'voucherDiscount'>;

export function totalsFor(o: Draft, s: AppSettings) {
  return computeTotals({
    lines: o.lines, discount: o.discount, voucher: o.voucherDiscount,
    serviceRate: isModuleOn(s, 'service') ? s.tax.serviceRate : 0,
    taxRate: s.tax.rate, taxOnService: s.tax.taxOnService, rounding: s.tax.rounding,
  });
}

/** Recomputes the stored money fields from lines. */
export function withTotals<T extends Draft>(o: T, s: AppSettings) {
  const t = totalsFor(o, s);
  return { ...o, subtotal: t.subtotal, discountAmount: t.discountAmount, serviceAmount: t.serviceAmount, taxAmount: t.taxAmount, roundingAmount: t.roundingAmount, total: t.total };
}

async function nextQueueNo() {
  return (await db.orders.where('createdAt').aboveOrEqual(startOfDay(new Date()).toISOString()).count()) + 1;
}

export async function openShiftId() {
  return (await db.shifts.filter((s) => !s.closedAt).first())?.id;
}

export type OrderDraft = Omit<Order, 'queueNo' | 'createdAt' | 'updatedAt' | 'payments' | 'paymentStatus' | 'status' | 'subtotal' | 'discountAmount' | 'serviceAmount' | 'taxAmount' | 'roundingAmount' | 'total' | 'shiftId'> & { queueNo?: number; createdAt?: string; status?: Order['status'] };

/** Saves (or updates) an unpaid open bill. */
export async function saveOpenBill(d: OrderDraft, s: AppSettings): Promise<Order> {
  return db.transaction('rw', db.orders, db.shifts, async () => {
    const now = new Date().toISOString();
    const existing = await db.orders.get(d.id);
    const order: Order = {
      ...withTotals(d, s), status: existing?.status ?? 'in_progress', payments: [], paymentStatus: 'unpaid',
      queueNo: existing?.queueNo ?? (await nextQueueNo()), createdAt: existing?.createdAt ?? now, updatedAt: now,
      shiftId: existing?.shiftId ?? (await openShiftId()),
    };
    await db.orders.put(order);
    return order;
  });
}

export interface PayInput { payments: AppPayment[]; redeemPoints: number }

/** Pays an order. Order, stock, points, receivable, voucher and shift change in one transaction. */
export async function payOrder(d: OrderDraft, s: AppSettings, input: PayInput): Promise<Order> {
  return db.transaction('rw', [db.orders, db.products, db.stockMovements, db.points, db.receivables, db.vouchers, db.shifts], async () => {
    const now = new Date().toISOString();
    const existing = await db.orders.get(d.id);
    if (existing?.paymentStatus === 'paid') throw new Error('Pesanan ini sudah dibayar.');
    const kitchen = isModuleOn(s, 'kitchen');
    const order: Order = {
      ...withTotals(d, s),
      status: kitchen ? (existing?.status ?? 'in_progress') : 'completed',
      payments: input.payments.map((p) => ({ ...p, id: uid(), paidAt: now })),
      paymentStatus: 'paid', paidAt: now,
      queueNo: existing?.queueNo ?? (await nextQueueNo()), createdAt: existing?.createdAt ?? now, updatedAt: now,
      shiftId: (await openShiftId()) ?? existing?.shiftId,
    };
    await db.orders.put(order);
    await applyStock(order.lines, -1, 'sale', order.cashierId, `#${order.id}`, isModuleOn(s, 'stock'));
    if (order.customerId && isModuleOn(s, 'members')) {
      const rows: PointsRow[] = [];
      if (input.redeemPoints > 0) rows.push({ id: uid(), customerId: order.customerId, delta: -input.redeemPoints, reason: 'redeem', orderId: order.id, createdAt: now });
      const earnBase = order.total - order.payments.filter((p) => p.method === 'points').reduce((a, p) => a + p.amount, 0);
      const earn = pointsEarned(earnBase, s.loyalty.spendPerPoint);
      if (earn > 0) rows.push({ id: uid(), customerId: order.customerId, delta: earn, reason: 'earn', orderId: order.id, createdAt: now });
      await db.points.bulkAdd(rows);
    }
    const kasbon = order.payments.find((p) => p.method === 'kasbon');
    if (kasbon) {
      if (!order.customerId) throw new Error('Kasbon butuh pelanggan.');
      await db.receivables.add({ id: uid(), orderId: order.id, customerId: order.customerId, amount: kasbon.amount, createdAt: now });
    }
    if (order.voucherCode) {
      const v = await db.vouchers.where('code').equals(order.voucherCode).first();
      if (v) await db.vouchers.update(v.id, { usedCount: v.usedCount + 1 });
    }
    return order;
  });
}

/** sign -1 removes stock (sale), +1 returns it (cancel). */
async function applyStock(lines: OrderLine[], sign: 1 | -1, type: StockMovement['type'], userId: string, note: string, stockOn: boolean) {
  for (const l of lines) {
    const p = await db.products.get(l.productId);
    if (!p) continue;
    const patch: Partial<typeof p> = { soldCount: Math.max(0, (p.soldCount ?? 0) - sign * l.quantity) };
    if (stockOn && p.trackStock) {
      patch.stock = Math.round((p.stock + sign * l.quantity) * 1000) / 1000;
      await db.stockMovements.add({ id: uid(), productId: p.id, type, qty: sign * l.quantity, note, userId, createdAt: new Date().toISOString() });
    }
    await db.products.update(p.id, patch);
  }
}

export async function cancelOrder(o: Order, reason: string, userId: string, s: AppSettings) {
  await db.transaction('rw', [db.orders, db.products, db.stockMovements, db.points, db.receivables], async () => {
    const now = new Date().toISOString();
    await db.orders.update(o.id, { status: 'canceled', cancelReason: reason, updatedAt: now });
    if (o.paymentStatus !== 'paid' || o.status === 'canceled') return;
    await applyStock(o.lines, 1, 'cancel', userId, `Batal #${o.id}`, isModuleOn(s, 'stock'));
    const pts = await db.points.where('orderId').equals(o.id).toArray();
    const net = pts.reduce((a, r) => a + r.delta, 0);
    if (net && o.customerId) await db.points.add({ id: uid(), customerId: o.customerId, delta: -net, reason: 'adjust', orderId: o.id, createdAt: now });
    await db.receivables.where('orderId').equals(o.id).modify({ canceled: true });
  });
}

export const setOrderStatus = (id: string, status: Order['status']) => db.orders.update(id, { status, updatedAt: new Date().toISOString() });

export async function moveTable(o: Order, tableId: string) {
  await db.orders.update(o.id, { tableId, updatedAt: new Date().toISOString() });
}

/** Moves all lines of `source` into `target` and removes the empty source bill. */
export async function mergeOrders(target: Order, source: Order, s: AppSettings) {
  await db.transaction('rw', db.orders, async () => {
    await db.orders.put({ ...target, ...withTotals({ ...target, lines: [...target.lines, ...source.lines] }, s), updatedAt: new Date().toISOString() });
    await db.orders.delete(source.id);
  });
}

/** Moves the given quantities per line into a new open bill. Returns the new order. */
export async function splitOrder(o: Order, moves: Record<string, number>, s: AppSettings): Promise<Order> {
  return db.transaction('rw', db.orders, async () => {
    const now = new Date().toISOString();
    const keep: OrderLine[] = [];
    const moved: OrderLine[] = [];
    for (const l of o.lines) {
      const q = Math.min(moves[l.id] ?? 0, l.quantity);
      if (q > 0) moved.push({ ...l, id: uid(), quantity: q });
      if (l.quantity - q > 0) keep.push({ ...l, quantity: Math.round((l.quantity - q) * 1000) / 1000 });
    }
    if (!moved.length || !keep.length) throw new Error('Pilih sebagian item untuk dipisah.');
    await db.orders.put({ ...o, ...withTotals({ ...o, lines: keep }, s), updatedAt: now });
    const n: Order = { ...o, ...withTotals({ ...o, lines: moved, discount: undefined, voucherDiscount: undefined, voucherCode: undefined }, s), id: orderId(), payments: [], paymentStatus: 'unpaid', queueNo: await nextQueueNo(), createdAt: now, updatedAt: now };
    await db.orders.add(n);
    return n;
  });
}
