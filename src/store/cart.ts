import { create } from 'zustand';
import { uid, orderId } from '../lib/id';
import type { Discount, LineOption, Order, OrderLine, OrderType, Product } from '../types';

export interface CartState {
  orderId: string;
  editing?: Order;            // open bill loaded back from Pesanan
  type: OrderType;
  customerName: string; customerId?: string;
  tableId?: string; address?: string; phone?: string;
  note?: string;
  discount?: Discount;
  voucherCode?: string; voucherDiscount?: Discount;
  staffId?: string;
  lines: OrderLine[];
}

const empty = (type: OrderType = 'dine_in'): CartState => ({ orderId: orderId(), type, customerName: '', lines: [] });

const sameLine = (l: OrderLine, productId: string, options: LineOption[]) =>
  l.productId === productId && !l.note && !l.discount && JSON.stringify(l.options) === JSON.stringify(options);

interface Actions {
  add: (p: Product, options?: LineOption[], qty?: number) => void;
  setQty: (lineId: string, q: number) => void;
  remove: (lineId: string) => void;
  /** Card stepper: changes the newest line of a product. */
  setProductQty: (productId: string, q: number) => void;
  removeProduct: (productId: string) => void;
  patchLine: (lineId: string, patch: Partial<OrderLine>) => void;
  set: (patch: Partial<CartState>) => void;
  clear: () => void;
  load: (o: Order) => void;
}

/** Single source of truth for the cart; menu card and cart line both read it. */
export const useCart = create<CartState & Actions>((set, get) => ({
  ...empty(),
  add: (p, options = [], qty = 1) => set((s) => {
    const hit = s.lines.find((l) => sameLine(l, p.id, options));
    if (hit) return { lines: s.lines.map((l) => (l === hit ? { ...l, quantity: l.quantity + qty } : l)) };
    return { lines: [...s.lines, { id: uid(), productId: p.id, name: p.name, unitPrice: p.price, costPrice: p.costPrice, quantity: qty, unit: p.unit, options }] };
  }),
  setQty: (id, q) => set((s) => ({ lines: q <= 0 ? s.lines.filter((l) => l.id !== id) : s.lines.map((l) => (l.id === id ? { ...l, quantity: q } : l)) })),
  remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
  setProductQty: (pid, q) => {
    const mine = get().lines.filter((l) => l.productId === pid);
    const last = mine.at(-1);
    if (!last) return;
    const others = mine.slice(0, -1).reduce((a, l) => a + l.quantity, 0);
    get().setQty(last.id, Math.round((q - others) * 1000) / 1000);
  },
  removeProduct: (pid) => set((s) => ({ lines: s.lines.filter((l) => l.productId !== pid) })),
  patchLine: (id, patch) => set((s) => ({ lines: s.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),
  set: (patch) => set(patch),
  clear: () => set((s) => ({ ...empty(s.type), editing: undefined, discount: undefined, voucherCode: undefined, voucherDiscount: undefined, note: undefined, customerId: undefined, tableId: undefined, address: undefined, phone: undefined, staffId: undefined })),
  load: (o) => set({
    orderId: o.id, editing: o, type: o.type, customerName: o.customerName, customerId: o.customerId, tableId: o.tableId,
    address: o.address, phone: o.phone, note: o.note, discount: o.discount, voucherCode: o.voucherCode, voucherDiscount: o.voucherDiscount,
    staffId: o.staffId, lines: o.lines.map((l) => ({ ...l })),
  }),
}));

export const productQty = (lines: OrderLine[], productId: string) => lines.filter((l) => l.productId === productId).reduce((a, l) => a + l.quantity, 0);
