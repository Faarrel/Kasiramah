import { ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { cx } from '../../components/ui/cx';
import type { Totals } from '../../services/money';
import { discountName, formatRp } from '../../services/money';
import type { AppSettings, Discount } from '../../types';

export function TotalBox({ t, s, discounts = [], label = 'Total Pembayaran' }: { t: Totals; s: AppSettings; discounts?: Discount[]; label?: string }) {
  const [open, setOpen] = useState(false);
  const row = (k: string, v: string) => <div className="flex justify-between text-xs font-semibold text-ink-600"><span>{k}</span><span className="tnum">{v}</span></div>;
  return (
    <div className="rounded-input bg-accent-300 px-3 py-2">
      {open && <div id="rincian" className="anim-fade-in mb-2 grid gap-1 border-b border-white/70 pb-2">
        {row('Subtotal', formatRp(t.subtotal))}
        {t.lineDiscount > 0 && row('Diskon item', '-' + formatRp(t.lineDiscount))}
        {discounts.map((d, i) => t.parts[i] > 0 && <div key={i}>{row(discountName(d), '-' + formatRp(t.parts[i]))}</div>)}
        {t.serviceAmount > 0 && row(`${s.tax.serviceName} (${s.tax.serviceRate}%)`, '+' + formatRp(t.serviceAmount))}
        {s.tax.rate > 0 && row(`${s.tax.name} (${s.tax.rate}%)`, '+' + formatRp(t.taxAmount))}
        {t.roundingAmount !== 0 && row('Pembulatan', formatRp(t.roundingAmount))}
      </div>}
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold">{label}</span>
        <span className="tnum ml-auto text-base font-bold">{formatRp(t.total)}</span>
        <button type="button" aria-expanded={open} aria-controls="rincian" aria-label={open ? 'Sembunyikan rincian' : 'Lihat rincian'} onClick={() => setOpen(!open)}
          className="press flex h-9 w-9 items-center justify-center rounded-pill bg-white">
          <ChevronUp size={16} className={cx('transition-transform', open && 'rotate-180')} />
        </button>
      </div>
    </div>
  );
}
