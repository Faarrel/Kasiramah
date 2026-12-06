import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronRight, ClipboardList } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { startOfDay } from 'date-fns';
import { OrderCard } from '../../components/orders/OrderCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { PillTabs } from '../../components/ui/PillTabs';
import { db } from '../../db/schema';
import { useModule } from '../../hooks/useSettings';
import type { OrderStatus, OrderType } from '../../types';
import { OrderDrawer } from '../pesanan/OrderDrawer';

const RANK: Record<OrderStatus, number> = { ready_to_serve: 0, in_progress: 1, completed: 2, canceled: 3 };

/** Today's orders in a horizontal strip. Shown only with the openBill module. */
export function OrderLineSection() {
  const typesOn = useModule('orderTypes');
  const [type, setType] = useState<OrderType>('dine_in');
  const [openId, setOpenId] = useState<string>();
  const orders = useLiveQuery(() => db.orders.where('createdAt').aboveOrEqual(startOfDay(new Date()).toISOString()).toArray(), []);
  const tables = useLiveQuery(() => db.diningTables.toArray(), []);
  const list = (orders ?? []).filter((o) => !typesOn || o.type === type)
    .sort((a, b) => RANK[a.status] - RANK[b.status] || Number(a.paymentStatus === 'paid') - Number(b.paymentStatus === 'paid') || b.updatedAt.localeCompare(a.updatedAt));
  const count = (t: OrderType) => orders?.filter((o) => o.type === t && o.status !== 'completed' && o.status !== 'canceled').length ?? 0;
  return (
    <div className="shrink-0 px-3 pt-3 md:px-5 md:pt-4 short:hidden">
      <div className="flex items-center gap-2">
        <h2 className="mr-1 shrink-0 whitespace-nowrap text-lg font-bold">Pesanan Aktif</h2>
        {typesOn && <PillTabs label="Jenis pesanan" value={type} onChange={setType} className="min-w-0"
          items={[{ key: 'dine_in', label: 'Dine In', count: count('dine_in') }, { key: 'take_away', label: 'Take Away', count: count('take_away') }, { key: 'delivery', label: 'Delivery', count: count('delivery') }]} />}
        <span aria-hidden className="hidden h-px flex-1 bg-white/60 lg:block" />
        <Link to="/pesanan" className="press ml-auto flex h-10 shrink-0 items-center gap-1 rounded-pill bg-glass px-4 text-sm font-semibold">Semua <ChevronRight size={16} /></Link>
      </div>
      <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
        {orders && !list.length && <div className="w-full rounded-card bg-white/50"><EmptyState icon={<ClipboardList size={20} />} title="Belum ada pesanan hari ini" /></div>}
        {list.map((o) => (
          <div key={o.id} className="w-[calc((100%-36px)/4)] min-w-52 shrink-0">
            <OrderCard order={o} tableName={tables?.find((t) => t.id === o.tableId)?.name} onOpen={() => setOpenId(o.id)} />
          </div>
        ))}
      </div>
      <OrderDrawer orderId={openId} onClose={() => setOpenId(undefined)} />
    </div>
  );
}
