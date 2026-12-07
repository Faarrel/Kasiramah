import { ReceiptText, ChevronRight } from 'lucide-react';
import { Chip } from '../../components/ui/Chip';
import { formatQty, formatRp, lineNet } from '../../services/money';
import { fmtDateTime, METHOD_LABEL } from '../../services/receipt';
import { paymentLabel } from '../../services/report';
import type { Order } from '../../types';

export const payText = (o: Order) => { const l = paymentLabel(o); return l === 'mixed' ? 'Campuran' : l === 'unpaid' ? 'Belum dibayar' : METHOD_LABEL[l]; };

export function TxCard({ order: o, cashier, staff, onOpen }: { order: Order; cashier?: string; staff?: string; onOpen: () => void }) {
  const pcs = o.lines.reduce((a, l) => a + l.quantity, 0);
  return (
    <button type="button" onClick={onOpen} className="lift w-full rounded-card border border-line bg-white p-3 text-left">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-accent-300 text-accent-700"><ReceiptText size={18} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">#{o.id}</span>
          <span className="block text-xs font-medium text-ink-500">{fmtDateTime(o.paidAt ?? o.createdAt)}</span>
        </span>
        <span className="flex flex-col items-end gap-1">
          <span className="tnum text-[15px] font-bold">{formatRp(o.total)}</span>
          {o.status === 'canceled' ? <Chip tone="danger" small>Dibatalkan</Chip> : <Chip tone="info" small>{payText(o)}</Chip>}
        </span>
        <ChevronRight size={16} className="text-ink-500" />
      </div>
      <div className="my-2 h-px bg-gray-100" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold">{o.lines.length} item ({formatQty(pcs)} pcs):</span>
        <span className="flex gap-1">{staff && <Chip tone="gray" small>Petugas: {staff}</Chip>}<Chip tone="gray" small>Kasir: {cashier ?? o.cashierName}</Chip></span>
      </div>
      <ul className="mt-1 grid gap-0.5">
        {o.lines.slice(0, 5).map((l) => <li key={l.id} className="flex justify-between gap-2 text-xs font-medium text-ink-600"><span className="truncate">{formatQty(l.quantity, l.unit ?? 'pcs')} x {l.name}</span><span className="tnum">{formatRp(lineNet(l))}</span></li>)}
        {o.lines.length > 5 && <li className="text-xs font-medium text-ink-500">+{o.lines.length - 5} lainnya</li>}
      </ul>
    </button>
  );
}
