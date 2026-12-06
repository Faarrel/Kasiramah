import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { toast, toastError } from '../../components/ui/Toast';
import { splitOrder } from '../../db/repositories/orders';
import { useSettings } from '../../hooks/useSettings';
import { formatQty } from '../../services/money';
import type { Order } from '../../types';

/** Choose lines or quantities to move to a new open bill. */
export function SplitBillDialog({ order: o, onClose }: { order: Order; onClose: () => void }) {
  const s = useSettings()!;
  const [moves, setMoves] = useState<Record<string, number>>({});
  const moved = Object.values(moves).reduce((a, b) => a + b, 0);
  const all = o.lines.every((l) => (moves[l.id] ?? 0) >= l.quantity);
  const go = async () => {
    try { const n = await splitOrder(o, moves, s); toast(`Bon baru #${n.id} dibuat`); onClose(); } catch (e) { toastError(e); }
  };
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()} title="Pisah Bon" description="Pilih jumlah item yang dipindah ke bon baru." width={460}
      footer={<Button block disabled={!moved || all} onClick={go}>Pisahkan</Button>}>
      <ul className="grid gap-2">
        {o.lines.map((l) => (
          <li key={l.id} className="flex items-center gap-3 rounded-card bg-gray-100 p-3">
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{l.name}</p><p className="text-xs font-medium text-ink-500">Di bon: {formatQty(l.quantity, l.unit)}</p></div>
            <QuantityStepper name={l.name} value={moves[l.id] ?? 0} disabledPlus={(moves[l.id] ?? 0) >= l.quantity}
              onChange={(v) => setMoves({ ...moves, [l.id]: Math.max(0, Math.min(l.quantity, v)) })} />
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
