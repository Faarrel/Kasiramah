import * as T from '@radix-ui/react-tooltip';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { Page } from '../../components/layout/Page';
import { Skeleton } from '../../components/ui/Skeleton';
import { db } from '../../db/schema';
import { useModule, useTerms } from '../../hooks/useSettings';
import { formatQty } from '../../services/money';
import { topProducts } from '../../services/report';
import { useCan, useCurrentUser } from '../../store/session';
import { summaryCards } from '../laporan/cards';
import { periodRange } from '../laporan/period';
import { summaryOf } from '../laporan/RingkasanTab';
import { StatCard } from '../laporan/StatCard';
import { useReportData } from '../laporan/useReportData';
import { isLow } from '../produk/ProdukPage';

export function BerandaPage() {
  const t = useTerms();
  const user = useCurrentUser();
  const profit = useCan('viewProfit'), stockOn = useModule('stock'), openBillOn = useModule('openBill');
  const { from, to } = periodRange('today', { from: '', to: '' });
  const d = useReportData(from, to);
  const extra = useLiveQuery(async () => ({
    openBills: await db.orders.where('paymentStatus').equals('unpaid').filter((o) => o.status !== 'canceled').count(),
    low: (await db.products.toArray()).filter((p) => p.active && isLow(p)),
  }), []);
  if (!d) return <Page title="Beranda"><Skeleton className="h-40" /></Page>;
  const cards = summaryCards(summaryOf(d), { profit, stock: false }).filter((c) => ['sales', 'trx', 'avg', 'profit'].includes(c.key));
  const top = topProducts(d.orders, d.products, 5).top;
  return (
    <Page title={`Halo, ${user?.name ?? ''}`} actions={<Link to="/kasir" className="press flex h-10 items-center rounded-pill bg-ink-900 px-5 text-sm font-bold text-white">Mulai Jualan</Link>}>
      <T.Provider delayDuration={200}>
        <p className="mb-3 text-sm font-semibold text-ink-600">Ringkasan hari ini</p>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{cards.map((c) => <StatCard key={c.key} card={c} />)}</div>
        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          <section className="rounded-card border border-line bg-white p-4">
            <h2 className="mb-2 text-sm font-bold">{t.best} Hari Ini</h2>
            <ol className="grid gap-1.5">{top.map((p, i) => <li key={p.name} className="flex justify-between text-sm"><span className="truncate font-semibold">{i + 1}. {p.name}</span><span className="tnum font-medium text-ink-600">{formatQty(p.qty)}</span></li>)}
              {!top.length && <li className="text-sm font-medium text-ink-500">Belum ada penjualan hari ini.</li>}</ol>
          </section>
          {openBillOn && <Link to="/pesanan" className="lift rounded-card border border-line bg-white p-4"><h2 className="text-sm font-bold">Bon Terbuka</h2><p className="tnum mt-2 text-3xl font-bold">{extra?.openBills ?? '-'}</p><p className="text-xs font-medium text-ink-500">Belum dibayar</p></Link>}
          {stockOn && <Link to="/produk" className="lift rounded-card border border-line bg-white p-4"><h2 className="text-sm font-bold">Stok Menipis</h2>
            <ul className="mt-2 grid gap-1">{extra?.low.slice(0, 5).map((p) => <li key={p.id} className="flex justify-between text-sm"><span className="truncate font-semibold">{p.name}</span><span className="tnum font-medium text-ink-600">{formatQty(p.stock, p.unit)}</span></li>)}
              {extra && !extra.low.length && <li className="text-sm font-medium text-ink-500">Semua stok aman.</li>}</ul></Link>}
        </div>
      </T.Provider>
    </Page>
  );
}
