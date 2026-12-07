import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Search, Users } from 'lucide-react';
import { useState } from 'react';
import { Page } from '../../components/layout/Page';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { db } from '../../db/schema';
import type { Customer } from '../../types';
import { CustomerDrawer } from './CustomerDrawer';
import { CustomerForm } from './CustomerForm';

export function PelangganPage() {
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<Customer | 'new'>();
  const [view, setView] = useState<string>();
  const data = useLiveQuery(() => db.customers.orderBy('name').toArray(), []);
  const n = q.trim().toLowerCase();
  const list = data?.filter((c) => !n || c.name.toLowerCase().includes(n) || c.phone?.includes(n));
  return (
    <Page title="Pelanggan"
      actions={<Button className="h-10 rounded-pill text-sm" icon={<Plus size={16} />} onClick={() => setEdit('new')}>Tambah</Button>}>
      <label className="mb-3 flex h-10 items-center gap-2 rounded-pill border border-line bg-white px-4">
          <Search size={16} className="text-ink-500" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau nomor HP" aria-label="Cari pelanggan" className="h-full flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-ink-500" />
        </label>
        {!list ? <Skeleton className="h-20" /> : !list.length ? <EmptyState icon={<Users size={22} />} title="Belum ada pelanggan" />
          : <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {list.map((c) => (
              <li key={c.id}><button type="button" onClick={() => setView(c.id)} className="lift flex w-full flex-col gap-1 rounded-card border border-line bg-white p-3 text-left">
                <span className="truncate text-[15px] font-bold">{c.name}</span>
                <span className="text-xs font-medium text-ink-500">{c.phone ?? '-'}</span>
              </button></li>
            ))}
          </ul>}
      <CustomerForm customer={edit} onClose={() => setEdit(undefined)} />
      <CustomerDrawer customer={data?.find((c) => c.id === view)} onClose={() => setView(undefined)} onEdit={() => { setEdit(data?.find((c) => c.id === view)); setView(undefined); }} />
    </Page>
  );
}
