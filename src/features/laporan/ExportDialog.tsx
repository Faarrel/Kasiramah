import { FileSpreadsheet, FileText, Printer, Table } from 'lucide-react';
import type { ReactNode } from 'react';
import { Dialog } from '../../components/ui/Dialog';
import { toast, toastError } from '../../components/ui/Toast';
import { useModule, useSettings, useTerms } from '../../hooks/useSettings';
import { exportCsv, exportXlsx, type Sheet } from '../../services/export';
import { formatQty, formatRp } from '../../services/money';
import { browserPrint } from '../../services/printing/browser';
import { printLines } from '../../services/printing';
import { fmtDateTime, METHOD_LABEL, TYPE_LABEL, type RLine } from '../../services/receipt';
import { paymentRecap, topProducts } from '../../services/report';
import { useCan } from '../../store/session';
import { APP_NAME } from '../../config';
import type { PayMethod } from '../../types';
import { summaryCards } from './cards';
import { filterTx } from './TransaksiTab';
import { payText } from './TxCard';
import type { ReportData } from './useReportData';
import { summaryOf } from './RingkasanTab';

type Tab = 'transaksi' | 'catatan' | 'ringkasan';
interface Props { open: boolean; onOpenChange: (o: boolean) => void; tab: Tab; data: ReportData; periodLabel: string; txFilter: Parameters<typeof filterTx>[1] }

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

export function ExportDialog({ open, onOpenChange, tab, data, periodLabel, txFilter }: Props) {
  const s = useSettings()!;
  const t = useTerms();
  const profit = useCan('viewProfit'), stockOn = useModule('stock'), kasbonOn = useModule('kasbon');
  const summary = summaryOf(data);
  const cards = summaryCards(summary, { profit, stock: stockOn, kasbon: kasbonOn });

  const sheets = (): Sheet[] => {
    if (tab === 'transaksi') return [{ name: 'Transaksi', rows: filterTx(data, txFilter).map((o) => ({
      ID: o.id, Tanggal: fmtDateTime(o.paidAt ?? o.createdAt), Kasir: data.users.find((u) => u.id === o.cashierId)?.name ?? o.cashierName, Pelanggan: o.customerName,
      ...(s.business.modules.orderTypes ? { Jenis: TYPE_LABEL[o.type] } : {}), Item: o.lines.map((l) => `${formatQty(l.quantity)} x ${l.name}`).join('; '),
      Subtotal: o.subtotal, Diskon: o.discountAmount, Service: o.serviceAmount, Pajak: o.taxAmount, Pembulatan: o.roundingAmount, Total: o.total, Pembayaran: payText(o), Status: o.status === 'canceled' ? 'Dibatalkan' : 'Lunas',
    })) }];
    if (tab === 'catatan') return [{ name: 'Catatan', rows: data.notes.map((n) => ({ Tanggal: fmtDateTime(n.date), Jenis: n.type === 'in' ? 'Pemasukan' : 'Pengeluaran', Kategori: n.category, Jumlah: n.amount, Metode: METHOD_LABEL[n.method], Catatan: n.note ?? '' })) }];
    const recap = paymentRecap(data.orders);
    return [
      { name: 'Ringkasan', rows: cards.map((c) => ({ Ringkasan: c.label, Nilai: c.value })) },
      { name: 'Metode Pembayaran', rows: (Object.keys(recap) as PayMethod[]).map((m) => ({ Metode: METHOD_LABEL[m], Total: recap[m] })) },
      { name: t.best, rows: topProducts(data.orders, data.products).top.map((p) => ({ Nama: p.name, Jumlah: p.qty, Pendapatan: p.revenue })) },
    ];
  };
  const base = `laporan-${tab}-${new Date().toISOString().slice(0, 10)}`;

  const run = async (kind: 'xlsx' | 'csv' | 'pdf' | 'thermal') => {
    try {
      const sh = sheets();
      if (kind === 'xlsx') await exportXlsx(sh, `${base}.xlsx`);
      if (kind === 'csv') await exportCsv(sh[0].rows, `${base}.csv`);
      if (kind === 'pdf') {
        const html = `<h1>${esc(s.store.name || APP_NAME)} · Laporan ${tab} · ${esc(periodLabel)}</h1>` + sh.map((x) => {
          const cols = Object.keys(x.rows[0] ?? { '-': '' });
          return `<h2>${esc(x.name)}</h2><table><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>${x.rows.map((r) => `<tr>${cols.map((c) => `<td>${esc(String(r[c] ?? ''))}</td>`).join('')}</tr>`).join('')}</table>`;
        }).join('');
        browserPrint(html, 'A4'); // the browser dialog offers "Save as PDF"
      }
      if (kind === 'thermal') {
        const recap = paymentRecap(data.orders);
        const lines: RLine[] = [
          { t: 'text', text: s.store.name || APP_NAME, align: 'center', bold: true },
          { t: 'text', text: `Laporan ${periodLabel}`, align: 'center' }, { t: 'text', text: fmtDateTime(new Date().toISOString()), align: 'center' }, { t: 'div' },
          ...cards.map((c) => ({ t: 'row', left: c.label, right: c.value }) as RLine), { t: 'div' },
          { t: 'text', text: 'Metode Pembayaran', bold: true },
          ...(Object.keys(recap) as PayMethod[]).map((m) => ({ t: 'row', left: METHOD_LABEL[m], right: formatRp(recap[m]!) }) as RLine), { t: 'feed' },
        ];
        await printLines(lines, s);
      }
      if (kind !== 'pdf' && kind !== 'thermal') toast('File diunduh');
      onOpenChange(false);
    } catch (e) { toastError(e); }
  };

  const Row = ({ icon, title, desc, onClick, tone }: { icon: ReactNode; title: string; desc: string; onClick: () => void; tone: string }) => (
    <button type="button" onClick={onClick} className="press flex w-full items-center gap-3 rounded-card bg-gray-100 p-3 text-left">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-pill ${tone}`}>{icon}</span>
      <span><span className="block text-sm font-bold">{title}</span><span className="text-xs font-medium text-ink-500">{desc}</span></span>
    </button>
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Export Laporan" description="Pilih format file untuk mengekspor laporan" width={440}>
      <div className="grid gap-2">
        <Row tone="bg-highlight-400" icon={<FileSpreadsheet size={20} />} title="Excel (XLSX)" desc="Format spreadsheet untuk analisis data" onClick={() => run('xlsx')} />
        <Row tone="bg-info-100" icon={<Table size={20} />} title="CSV" desc="Format tabel sederhana dan universal" onClick={() => run('csv')} />
        <Row tone="bg-danger-400" icon={<FileText size={20} />} title="PDF" desc="Format dokumen siap cetak" onClick={() => run('pdf')} />
        <Row tone="bg-accent-500" icon={<Printer size={20} />} title="Print Thermal" desc="Cetak ringkasan laporan langsung ke printer Bluetooth" onClick={() => run('thermal')} />
      </div>
    </Dialog>
  );
}
