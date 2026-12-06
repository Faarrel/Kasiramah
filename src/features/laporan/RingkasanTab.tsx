import * as T from '@radix-ui/react-tooltip';
import type { ReactNode } from 'react';
import { useModule, useTerms } from '../../hooks/useSettings';
import { formatQty, formatRp } from '../../services/money';
import { fmtDateTime, METHOD_LABEL } from '../../services/receipt';
import { paymentRecap, perStaff, summarize, topProducts } from '../../services/report';
import { useCan } from '../../store/session';
import type { PayMethod } from '../../types';
import { summaryCards } from './cards';
import { SalesChart } from './SalesChart';
import { StatCard } from './StatCard';
import type { ReportData } from './useReportData';

const Box = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-card bg-white p-4"><h3 className="mb-3 text-sm font-bold">{title}</h3>{children}</section>
);

export function summaryOf(d: ReportData) {
  return summarize(d.orders, d.notes, d.products, d.receivables.map((r) => r.remaining));
}

export function RingkasanTab({ data: d, from, to }: { data: ReportData; from: Date; to: Date }) {
  const t = useTerms();
  const profit = useCan('viewProfit'), stockOn = useModule('stock'), kasbonOn = useModule('kasbon'), staffOn = useModule('staff');
  const s = summaryOf(d);
  const cards = summaryCards(s, { profit, stock: stockOn, kasbon: kasbonOn });
  const recap = paymentRecap(d.orders);
  const { top, byCategory } = topProducts(d.orders, d.products);
  const staff = perStaff(d.orders);
  return (
    <T.Provider delayDuration={200}>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{cards.map((c) => <StatCard key={c.key} card={c} />)}</div>
        <Box title="Grafik Penjualan"><SalesChart orders={d.orders} from={from} to={to} /></Box>
        <div className="grid gap-3 lg:grid-cols-2">
          <Box title="Metode Pembayaran">
            <ul className="grid gap-2">{(Object.keys(recap) as PayMethod[]).map((m) => <li key={m} className="flex justify-between text-sm font-semibold"><span>{METHOD_LABEL[m]}</span><span className="tnum">{formatRp(recap[m]!)}</span></li>)}
              {!Object.keys(recap).length && <li className="text-sm font-medium text-ink-500">Belum ada data.</li>}</ul>
          </Box>
          <Box title={t.best}>
            <ol className="grid gap-1.5">{top.map((p, i) => <li key={p.name} className="flex justify-between gap-2 text-sm"><span className="truncate font-semibold">{i + 1}. {p.name}</span><span className="tnum shrink-0 font-medium text-ink-600">{formatQty(p.qty)} · {formatRp(p.revenue)}</span></li>)}</ol>
            {byCategory.size > 0 && <><p className="mt-3 mb-1 text-xs font-semibold text-ink-600">Per kategori</p>
              <ul className="grid gap-1">{[...byCategory].sort((a, b) => b[1] - a[1]).map(([cid, v]) => <li key={cid} className="flex justify-between text-xs font-medium"><span>{d.categories.find((c) => c.id === cid)?.name ?? 'Lainnya'}</span><span className="tnum">{formatRp(v)}</span></li>)}</ul></>}
          </Box>
          {staffOn && <Box title="Per Petugas">
            <ul className="grid gap-1.5">{[...staff].map(([id, v]) => <li key={id} className="flex justify-between text-sm"><span className="font-semibold">{d.staff.find((x) => x.id === id)?.name ?? '-'}</span><span className="tnum font-medium text-ink-600">{v.count} trx · {formatRp(v.revenue)}</span></li>)}
              {!staff.size && <li className="text-sm font-medium text-ink-500">Belum ada data.</li>}</ul>
          </Box>}
          <Box title="Shift">
            <ul className="grid gap-2">{d.shifts.map((sh) => (
              <li key={sh.id} className="rounded-input bg-gray-100 p-2 text-xs font-medium">
                <b>{d.users.find((u) => u.id === sh.userId)?.name}</b> · {fmtDateTime(sh.openedAt)} - {fmtDateTime(sh.closedAt!)}
                <span className="tnum block">Seharusnya {formatRp(sh.expectedCash ?? 0)} · Dihitung {formatRp(sh.countedCash ?? 0)} · <b>Selisih {formatRp((sh.countedCash ?? 0) - (sh.expectedCash ?? 0))}</b></span>
              </li>
            ))}{!d.shifts.length && <li className="text-sm font-medium text-ink-500">Belum ada shift ditutup.</li>}</ul>
          </Box>
        </div>
      </div>
    </T.Provider>
  );
}
