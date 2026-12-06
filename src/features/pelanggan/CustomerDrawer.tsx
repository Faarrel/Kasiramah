import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Drawer } from '../../components/ui/Drawer';
import { db } from '../../db/schema';
import { useModule } from '../../hooks/useSettings';
import { pointsBalance } from '../../services/loyalty';
import { formatRp } from '../../services/money';
import { fmtDateTime } from '../../services/receipt';
import type { Customer } from '../../types';
import { OrderDrawer } from '../pesanan/OrderDrawer';
import { ReceivableList } from './PiutangTab';
import { SettleDialog } from './SettleDialog';
import { useReceivables, type ReceivableRow } from './useReceivables';

const REASON = { earn: 'Dapat', redeem: 'Tukar', adjust: 'Koreksi' } as const;

export function CustomerDrawer({ customer: c, onClose, onEdit }: { customer?: Customer; onClose: () => void; onEdit: () => void }) {
  const membersOn = useModule('members'), kasbonOn = useModule('kasbon');
  const orders = useLiveQuery(() => (c ? db.orders.where('customerId').equals(c.id).reverse().sortBy('createdAt') : []), [c?.id]);
  const points = useLiveQuery(() => (c ? db.points.where('customerId').equals(c.id).reverse().sortBy('createdAt') : []), [c?.id]);
  const recs = useReceivables(c?.id);
  const [settle, setSettle] = useState<ReceivableRow>();
  const [orderId, setOrderId] = useState<string>();
  return (
    <>
      <Drawer open={!!c && !orderId} onOpenChange={(o) => !o && onClose()} title={c?.name} subtitle={[c?.phone, c?.email].filter(Boolean).join(' · ')}
        footer={<Button variant="white" block onClick={onEdit}>Ubah Data</Button>}>
        {c && <div className="grid gap-4">
          {c.notes && <p className="rounded-card bg-white p-3 text-sm font-medium">{c.notes}</p>}
          {membersOn && c.isMember && <section>
            <h3 className="mb-2 text-sm font-bold">Poin · {pointsBalance(points ?? [])}</h3>
            <ul className="grid gap-1">{points?.slice(0, 15).map((p) => <li key={p.id} className="flex justify-between rounded-input bg-white px-3 py-2 text-xs font-medium"><span>{REASON[p.reason]} {p.orderId && `#${p.orderId}`}<br /><span className="text-ink-500">{fmtDateTime(p.createdAt)}</span></span><b className="tnum">{p.delta > 0 ? '+' : ''}{p.delta}</b></li>)}</ul>
          </section>}
          {kasbonOn && !!recs?.length && <section><h3 className="mb-2 text-sm font-bold">Piutang</h3><ReceivableList rows={recs} onSettle={setSettle} /></section>}
          <section>
            <h3 className="mb-2 text-sm font-bold">Transaksi ({orders?.length ?? 0})</h3>
            <ul className="grid gap-1">{orders?.map((o) => (
              <li key={o.id}><button type="button" onClick={() => setOrderId(o.id)} className="press flex w-full justify-between rounded-input bg-white px-3 py-2 text-left text-xs font-medium">
                <span><b>#{o.id}</b>{o.status === 'canceled' && ' · Dibatalkan'}<br /><span className="text-ink-500">{fmtDateTime(o.createdAt)}</span></span><b className="tnum">{formatRp(o.total)}</b>
              </button></li>
            ))}</ul>
          </section>
        </div>}
      </Drawer>
      <SettleDialog rec={settle} onClose={() => setSettle(undefined)} />
      <OrderDrawer orderId={orderId} onClose={() => setOrderId(undefined)} />
    </>
  );
}
