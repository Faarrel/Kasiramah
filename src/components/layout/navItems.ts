import { BarChart3, ClipboardList, Home, LayoutGrid, Package, Settings, Users, type LucideIcon } from 'lucide-react';
import type { Modules } from '../../types';
import type { Terms } from '../../services/terms';

export interface NavItem { to: string; label: string; icon: LucideIcon }

/** Sidebar groups, split by dividers: selling first, then managing. */
export function navGroups(m: Modules | undefined, t: Terms): NavItem[][] {
  return [
    [
      { to: '/', label: 'Beranda', icon: Home },
      { to: '/kasir', label: 'Kasir', icon: LayoutGrid },
      ...(m?.openBill || m?.kitchen ? [{ to: '/pesanan', label: 'Pesanan', icon: ClipboardList }] : []),
    ],
    [
      { to: '/produk', label: t.item, icon: Package },
      { to: '/pelanggan', label: 'Pelanggan', icon: Users },
      { to: '/laporan', label: 'Laporan', icon: BarChart3 },
    ],
  ];
}

/** Phone portrait. Produk and Pelanggan are reached from Pengaturan, Kelola. */
export function bottomItems(m: Modules | undefined): NavItem[] {
  return [
    { to: '/', label: 'Beranda', icon: Home },
    { to: '/kasir', label: 'Kasir', icon: LayoutGrid },
    ...(m?.openBill || m?.kitchen ? [{ to: '/pesanan', label: 'Pesanan', icon: ClipboardList }] : []),
    { to: '/laporan', label: 'Laporan', icon: BarChart3 },
    { to: '/pengaturan', label: 'Pengaturan', icon: Settings },
  ];
}
