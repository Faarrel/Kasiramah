import { relTime } from '../../lib/time';
import type { Order } from '../../types';
import { Chip } from '../ui/Chip';
import { StatusChip } from '../ui/StatusChip';

interface Props { order: Order; tableName?: string; showPayment?: boolean; onOpen: () => void }

const pcs = (o: Order) => o.lines.length;

export function OrderCard({ order: o, tableName, showPayment, onOpen }: Props) {
  return (
    <button type="button" onClick={onOpen} className="lift flex w-full min-w-0 flex-col gap-2 rounded-card border border-line bg-white p-3 text-left">
      <div className="flex w-full items-baseline justify-between gap-2">
        <span className="truncate text-[15px] font-bold">{o.customerName || `Antrian ${o.queueNo}`}</span>
        <span className="shrink-0 text-xs font-medium text-ink-500">#{o.id}</span>
      </div>
      <div className="flex w-full justify-between gap-2 text-xs font-medium text-ink-500">
        <span>{pcs(o)} Item</span>
        <span>{relTime(o.updatedAt)}</span>
      </div>
      <div className="flex w-full items-center gap-2">
        {tableName && <Chip tone="info" className="min-w-0 flex-1">{tableName}</Chip>}
        <StatusChip status={o.status} className="min-w-0 flex-1" />
      </div>
      {showPayment && <span className="text-xs font-semibold text-ink-600">{o.paymentStatus === 'paid' ? 'Lunas' : 'Belum dibayar'}</span>}
    </button>
  );
}
