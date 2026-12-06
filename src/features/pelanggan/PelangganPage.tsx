import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Search, Users } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Page } from '../../components/layout/Page';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { EmptyState } from '../../components/ui/EmptyState';
import { PillTabs } from '../../components/ui/PillTabs';
import { Skeleton } from '../../components/ui/Skeleton';
import { db } from '../../db/schema';
import { useModule } from '../../hooks/useSettings';
import { formatRp } from '../../services/money';
import { receivableRows } from '../../services/receivable';
import type { Customer } from '../../types';
import { CustomerDrawer } from './CustomerDrawer';
import { CustomerForm } from './CustomerForm';
import { PiutangTab } from './PiutangTab';

export function PelangganPage() {
  const kasbonOn = useModule('kasbon'), membersOn = useModule('members');
  const [params, setParams] = useSearchParams();
  const tab = kasbonOn && params.get('tab') === 'piutang' ? 'piutang' : 'pelanggan';
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<Customer | 'new'>();
  const [view, setView] = useState<string>();
  const data = useLiveQuery(async () => {
    const [cs, pts, recs, pays] = await Promise.all([db.customers.orderBy('name').toArray(), db.points.toArray(), db.receivables.toArray(), db.receivablePayments.toArray()]);
    const rows = receivableRows(recs, pays);
    return cs.map((c) => ({ c, points: pts.filter((p) => p.customerId === c.id).reduce((a, p) => a + p.delta, 0), debt: rows.filter((r) => r.customerId === c.id).reduce((a, r) => a + r.remaining, 0) }));
  }, []);
  const n = q.trim().toLowerCase();
  const list = data?.filter(({ c }) => !n || c.name.toLowerCase().includes(n) || c.phone?.includes(n));
  return (
    <Page title="Pelanggan" tabs={kasbonOn && <PillTabs label="Tab" value={tab} onChange={(k) => setParams(k === 'piutang' ? { tab: k } : {})} items={[{ key: 'pelanggan', label: 'Pelanggan' }, { key: 'piutang', label: 'Piutang' }]} />}
      actions={tab === 'pelanggan' && <Button className="h-10 rounded-pill text-sm" icon={<Plus size={16} />} onClick={() => setEdit('new')}>Tambah</Button>}>
      {tab === 'piutang' ? <PiutangTab /> : <>
        <label className="mb-3 flex h-10 items-center gap-2 rounded-pill bg-white px-4">
          <Search size={16} className="text-ink-500" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau nomor HP" aria-label="Cari pelanggan" className="h-full flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-ink-500" />
        </label>
        {!list ? <Skeleton className="h-20" /> : !list.length ? <EmptyState icon={<Users size={22} />} title="Belum ada pelanggan" />
          : <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {list.map(({ c, points, debt }) => (
              <li key={c.id}><button type="button" onClick={() => setView(c.id)} className="lift flex w-full flex-col gap-1 rounded-card bg-white p-3 text-left">
                <span className="flex items-center gap-2"><span className="truncate text-[15px] font-bold">{c.name}</span>{membersOn && c.isMember && <Chip tone="accent" small>Member</Chip>}</span>
                <span className="text-xs font-medium text-ink-500">{c.phone ?? '-'}</span>
                <span className="flex gap-3 text-xs font-semibold">{membersOn && c.isMember && <span>{points} poin</span>}{kasbonOn && debt > 0 && <span>Kasbon {formatRp(debt)}</span>}</span>
              </button></li>
            ))}
          </ul>}
      </>}
      <CustomerForm customer={edit} onClose={() => setEdit(undefined)} />
      <CustomerDrawer customer={data?.find((d) => d.c.id === view)?.c} onClose={() => setView(undefined)} onEdit={() => { setEdit(data?.find((d) => d.c.id === view)?.c); setView(undefined); }} />
    </Page>
  );
}
