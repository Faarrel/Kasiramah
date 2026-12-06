import { ReceiptText, Search } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Field';
import { Toggle } from '../../components/ui/Toggle';
import { useModule } from '../../hooks/useSettings';
import { METHOD_LABEL } from '../../services/receipt';
import { paymentLabel } from '../../services/report';
import type { Order } from '../../types';
import { OrderDrawer } from '../pesanan/OrderDrawer';
import { TxCard } from './TxCard';
import type { ReportData } from './useReportData';

export function filterTx(d: ReportData, f: { q: string; method: string; cashier: string; canceled: boolean }): Order[] {
  const n = f.q.trim().toLowerCase();
  return d.orders.filter((o) => (f.canceled || o.status !== 'canceled') && (!n || o.id.toLowerCase().includes(n) || o.customerName.toLowerCase().includes(n))
    && (!f.method || paymentLabel(o) === f.method) && (!f.cashier || o.cashierId === f.cashier));
}

export function TransaksiTab({ data, filter, setFilter }: { data: ReportData; filter: Parameters<typeof filterTx>[1]; setFilter: (f: Parameters<typeof filterTx>[1]) => void }) {
  const [openId, setOpenId] = useState<string>();
  const kasbonOn = useModule('kasbon');
  const list = filterTx(data, filter);
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="flex h-10 min-w-48 flex-1 items-center gap-2 rounded-pill bg-white px-4">
          <Search size={16} className="text-ink-500" />
          <input type="search" value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} placeholder="Cari ID atau pelanggan" aria-label="Cari transaksi" className="h-full flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-ink-500" />
        </label>
        <Select aria-label="Metode" className="h-10 w-auto rounded-pill bg-white" value={filter.method} onChange={(v) => setFilter({ ...filter, method: v })}>
          <option value="">Semua metode</option>
          {(['cash', 'qris', 'transfer', ...(kasbonOn ? ['kasbon'] : []), 'points'] as const).map((m) => <option key={m} value={m}>{METHOD_LABEL[m as keyof typeof METHOD_LABEL]}</option>)}
          <option value="mixed">Campuran</option>
        </Select>
        <Select aria-label="Kasir" className="h-10 w-auto rounded-pill bg-white" value={filter.cashier} onChange={(v) => setFilter({ ...filter, cashier: v })}>
          <option value="">Semua kasir</option>{data.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </Select>
        <label className="flex h-10 items-center gap-2 rounded-pill bg-glass px-3 text-sm font-semibold"><Toggle label="Tampilkan dibatalkan" checked={filter.canceled} onChange={(canceled) => setFilter({ ...filter, canceled })} />Dibatalkan</label>
      </div>
      {!list.length ? <EmptyState icon={<ReceiptText size={22} />} title="Tidak ada transaksi" text="Ubah periode atau filter." />
        : <ul className="grid gap-3 lg:grid-cols-2">{list.map((o) => <li key={o.id}><TxCard order={o} cashier={data.users.find((u) => u.id === o.cashierId)?.name} staff={data.staff.find((s) => s.id === o.staffId)?.name} onOpen={() => setOpenId(o.id)} /></li>)}</ul>}
      <OrderDrawer orderId={openId} onClose={() => setOpenId(undefined)} />
    </>
  );
}
