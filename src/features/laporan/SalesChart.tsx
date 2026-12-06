import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { salesChart } from '../../services/report';
import type { Order } from '../../types';

const short = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })}jt` : n >= 1e3 ? `${Math.round(n / 1e3)}rb` : String(n));

export function SalesChart({ orders, from, to }: { orders: Order[]; from: Date; to: Date }) {
  const { mode, bars } = salesChart(orders, from, to);
  const max = Math.max(1, ...bars.map((b) => b.value));
  const label = (d: number | Date) => (mode === 'hour' ? String(d).padStart(2, '0') : mode === 'day' ? format(d as Date, 'd/M') : format(d as Date, 'MMM yy', { locale: id }));
  return (
    <div className="no-scrollbar overflow-x-auto" role="img" aria-label="Grafik penjualan">
      <div className="flex h-48 min-w-full items-end gap-1" style={{ width: bars.length * 34 }}>
        {bars.map((b) => (
          <div key={b.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            {b.value > 0 && <span className="tnum text-[10px] font-semibold text-ink-600">{short(b.value)}</span>}
            <div className="w-full max-w-7 rounded-t-[10px] bg-accent-500" style={{ height: `${(b.value / max) * 75}%`, minHeight: b.value ? 4 : 0 }} title={String(b.value)} />
            <span className="text-[10px] font-medium text-ink-500">{label(b.date)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
