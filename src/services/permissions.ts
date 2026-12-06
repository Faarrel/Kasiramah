import type { Role } from '../types';

export type Action =
  | 'viewProfit' | 'editCost' | 'editSettings' | 'deleteProduct' | 'editProduct' | 'cancelPaidOrder'
  | 'exportReport' | 'deleteCashNote' | 'editCashNote' | 'manageUsers' | 'quickAddProduct' | 'toggleFavorite' | 'backup';

const CASHIER_DENIED: Action[] = ['viewProfit', 'editCost', 'editSettings', 'deleteProduct', 'editProduct', 'cancelPaidOrder', 'exportReport', 'deleteCashNote', 'editCashNote', 'manageUsers', 'quickAddProduct', 'toggleFavorite', 'backup'];

/** The only place role checks live. */
export function can(role: Role | undefined, action: Action): boolean {
  if (!role) return false;
  if (role === 'owner') return true;
  return !CASHIER_DENIED.includes(action);
}
