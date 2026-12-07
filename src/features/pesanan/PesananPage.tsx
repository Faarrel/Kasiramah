import { useLiveQuery } from 'dexie-react-hooks';
import { ClipboardList, Search } from 'lucide-react';
import { useState } from 'react';
import { startOfDay, subDays } from 'date-fns';
import { Page } from '../../components/layout/Page';
import { OrderCard } from '../../components/orders/OrderCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Field';
import { PillTabs } from '../../components/ui/PillTabs';
import { Skeleton } from '../../components/ui/Skeleton';
import { STATUS_LABEL } from '../../components/ui/StatusChip';
import { db } from '../../db/schema';
import { useModule, useOrderTypes } from '../../hooks/useSettings';
import { TYPE_LABEL } from '../../services/receipt';
import type { OrderStatus, OrderType } from '../../types';
import { OrderDrawer } from './OrderDrawer';

export function PesananPage() {
  const typesOn = useModule('orderTypes'), types = useOrderTypes();
  const [type, setType] = useState<OrderType | 'all'>('all');
  const [status, setStatus] = useState<OrderStatus | 'active' | 'all'>('active');
  const [pay, setPay] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [days, setDays] = useState(1);
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string>();
  const since = startOfDay(subDays(new Date(), days - 1)).toISOString();
  const orders = useLiveQuery(() => db.orders.where('createdAt').aboveOrEqual(since).reverse().sortBy('createdAt'), [since]);
  const tables = useLiveQuery(() => db.diningTables.toArray(), []);
  const tname = (id?: string) => tables?.find((t) => t.id === id)?.name;
  const n = q.trim().toLowerCase();
  const list = orders?.filter((o) => (type === 'all' || o.type === type)
    && (status === 'all' || (status === 'active' ? o.status === 'in_progress' || o.status === 'ready_to_serve' || (o.paymentStatus === 'unpaid' && o.status !== 'canceled') : o.status === status))
    && (pay === 'all' || o.paymentStatus === pay)
    && (!n || o.customerName.toLowerCase().includes(n) || o.id.toLowerCase().includes(n) || !!tname(o.tableId)?.toLowerCase().includes(n)));
  const count = (t: OrderType) => orders?.filter((o) => o.type === t).length ?? 0;
  return (
    <Page title="Pesanan" tabs={typesOn && <PillTabs label="Jenis pesanan" value={type} onChange={setType}
      items={[{ key: 'all' as const, label: 'Semua', count: orders?.length ?? 0 }, ...types.map((t) => ({ key: t, label: TYPE_LABEL[t], count: count(t) }))]} />}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="flex h-10 min-w-48 flex-1 items-center gap-2 rounded-pill border border-line bg-white px-4">
          <Search size={16} className="text-ink-500" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, ID, atau meja" aria-label="Cari pesanan" className="h-full flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-ink-500" />
        </label>
        <Select aria-label="Status" className="h-10 w-auto rounded-pill bg-white" value={status} onChange={(v) => setStatus(v as typeof status)}>
          <option value="active">Aktif</option><option value="all">Semua status</option>
          {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
        </Select>
        <Select aria-label="Pembayaran" className="h-10 w-auto rounded-pill bg-white" value={pay} onChange={(v) => setPay(v as typeof pay)}>
          <option value="all">Semua pembayaran</option><option value="paid">Lunas</option><option value="unpaid">Belum dibayar</option>
        </Select>
        <Select aria-label="Tanggal" className="h-10 w-auto rounded-pill bg-white" value={days} onChange={(v) => setDays(+v)}>
          <option value={1}>Hari ini</option><option value={2}>Sejak kemarin</option><option value={7}>7 hari</option><option value={30}>30 hari</option>
        </Select>
      </div>
      {!list ? <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-28" />)}</div>
        : !list.length ? <EmptyState icon={<ClipboardList size={22} />} title="Tidak ada pesanan" text="Ubah filter untuk melihat pesanan lain." />
        : <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{list.map((o) => <OrderCard key={o.id} order={o} tableName={tname(o.tableId)} showPayment onOpen={() => setOpenId(o.id)} />)}</div>}
      <OrderDrawer orderId={openId} onClose={() => setOpenId(undefined)} />
    </Page>
  );
}
