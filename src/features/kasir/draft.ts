import type { OrderDraft } from '../../db/repositories/orders';
import type { CartState } from '../../store/cart';
import { enabledTypes } from '../../services/modules';
import type { AppSettings, User } from '../../types';

/** Builds the order draft from the cart, dropping fields of modules that are off. */
export function cartToDraft(c: CartState, user: User, s: AppSettings): OrderDraft {
  const m = s.business.modules;
  const types = enabledTypes(s.business);
  const type = types.includes(c.type) ? c.type : types[0];
  return {
    id: c.orderId, type, customerName: c.customerName.trim(), customerId: c.customerId,
    tableId: m.tables && type === 'dine_in' ? c.tableId : undefined,
    address: type === 'delivery' ? c.address : undefined, phone: c.phone,
    lines: c.lines, note: c.note, discounts: c.discounts,
    staffId: m.staff ? c.staffId : undefined,
    cashierId: c.editing?.cashierId ?? user.id, cashierName: c.editing?.cashierName ?? user.name,
    queueNo: c.editing?.queueNo, createdAt: c.editing?.createdAt, status: c.editing?.status,
  };
}
