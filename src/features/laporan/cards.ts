import { ArrowDownLeft, ArrowUpRight, Banknote, Boxes, CircleDollarSign, HandCoins, Landmark, PiggyBank, Receipt, ShoppingBag, type LucideIcon } from 'lucide-react';
import { formatRp } from '../../services/money';
import type { Summary } from '../../services/report';

export interface Card { key: string; label: string; tip: string; value: string; sub?: string; icon: LucideIcon }

/** The ten summary cards, minus the ones hidden by role or module. */
export function summaryCards(s: Summary, show: { profit: boolean; stock: boolean; kasbon: boolean }): Card[] {
  const all: (Card & { need?: 'profit' | 'stock' | 'kasbon' })[] = [
    { key: 'sales', label: 'Penjualan', tip: 'Total pesanan lunas di periode ini, termasuk pajak dan service. Kasbon dihitung saat penjualan.', value: formatRp(s.sales), icon: ShoppingBag },
    { key: 'tax', label: 'Total Pajak', tip: 'Jumlah pajak dari pesanan.', value: formatRp(s.tax), icon: Landmark },
    { key: 'trx', label: 'Transaksi', tip: 'Jumlah pesanan yang tidak dibatalkan.', value: String(s.trx), icon: Receipt },
    { key: 'avg', label: 'Rata-rata/Trx', tip: 'Penjualan dibagi jumlah transaksi.', value: formatRp(s.avg), icon: CircleDollarSign },
    { key: 'expense', label: 'Pengeluaran', tip: 'Catatan kas keluar.', value: formatRp(s.expense), icon: ArrowUpRight },
    { key: 'income', label: 'Pemasukan', tip: 'Catatan kas masuk di luar penjualan.', value: formatRp(s.income), icon: ArrowDownLeft },
    { key: 'stockValue', label: 'Total Modal', tip: 'Nilai stok saat ini dengan harga modal. Tidak tergantung periode.', value: formatRp(s.stockValue), icon: Boxes, need: 'stock' },
    { key: 'cogs', label: 'Modal Terjual', tip: 'Harga modal saat terjual dikali jumlah.', value: formatRp(s.cogs), icon: Banknote, need: 'profit' },
    { key: 'receivable', label: 'Piutang Kasbon', tip: 'Sisa kasbon yang belum dibayar. Tidak tergantung periode.', value: formatRp(s.receivable), sub: `${s.receivableCount} transaksi kasbon`, icon: HandCoins, need: 'kasbon' },
    { key: 'profit', label: 'Laba Bersih', tip: '(Penjualan - Pajak) - Modal Terjual - Pengeluaran + Pemasukan.', value: formatRp(s.profit), icon: PiggyBank, need: 'profit' },
  ];
  return all.filter((c) => !c.need || (c.need === 'stock' ? show.stock && show.profit : show[c.need]));
}
