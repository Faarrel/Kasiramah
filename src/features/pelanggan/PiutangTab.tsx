import { HandCoins } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { formatRp } from '../../services/money';
import { fmtDateTime } from '../../services/receipt';
import { SettleDialog } from './SettleDialog';
import { useReceivables, type ReceivableRow } from './useReceivables';

export function ReceivableList({ rows, onSettle }: { rows: ReceivableRow[]; onSettle: (r: ReceivableRow) => void }) {
  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {rows.map((r) => (
        <li key={r.id} className="grid gap-2 rounded-card bg-white p-3 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2"><span className="text-[15px] font-bold">{r.customerName}</span><Chip tone={r.remaining ? 'danger' : 'done'} small>{r.status}</Chip></div>
            <p className="text-xs font-medium text-ink-500">#{r.orderId} · {fmtDateTime(r.createdAt)}</p>
            <p className="tnum mt-1 text-xs font-semibold">Total {formatRp(r.amount)} · Dibayar {formatRp(r.paid)} · <b>Sisa {formatRp(r.remaining)}</b></p>
          </div>
          {r.remaining > 0 && <Button className="h-10 text-sm" onClick={() => onSettle(r)}>Lunasi</Button>}
        </li>
      ))}
    </ul>
  );
}

export function PiutangTab() {
  const rows = useReceivables();
  const [settle, setSettle] = useState<ReceivableRow>();
  const open = rows?.filter((r) => r.remaining > 0) ?? [];
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-3 md:max-w-xl">
        <div className="rounded-card bg-white p-4"><p className="text-xs font-semibold text-ink-500">Total piutang</p><p className="tnum text-xl font-extrabold">{formatRp(open.reduce((a, r) => a + r.remaining, 0))}</p></div>
        <div className="rounded-card bg-white p-4"><p className="text-xs font-semibold text-ink-500">Transaksi kasbon</p><p className="tnum text-xl font-extrabold">{open.length}</p></div>
      </div>
      {!rows ? <Skeleton className="h-24" /> : !rows.length ? <EmptyState icon={<HandCoins size={22} />} title="Belum ada kasbon" /> : <ReceivableList rows={rows} onSettle={setSettle} />}
      <SettleDialog rec={settle} onClose={() => setSettle(undefined)} />
    </div>
  );
}
