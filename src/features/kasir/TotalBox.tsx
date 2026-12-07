import type { ReactNode } from 'react';
import type { Totals } from '../../services/money';
import { discountName, formatRp } from '../../services/money';
import type { AppSettings, Discount } from '../../types';

/** Summary card (design.md 7.7): promo row, the breakdown, then the total. */
export function TotalBox({ t, s, discounts = [], label = 'Total Pembayaran', promo }: { t: Totals; s: AppSettings; discounts?: Discount[]; label?: string; promo?: ReactNode }) {
  const row = (k: string, v: string) => <div className="flex min-h-6 items-center justify-between gap-2 text-sm"><span className="truncate text-ink-500">{k}</span><span className="tnum text-ink-900">{v}</span></div>;
  return (
    <div className="grid gap-3 rounded-card border border-line bg-white p-3">
      {promo}
      <div>
        {row('Subtotal', formatRp(t.subtotal))}
        {t.lineDiscount > 0 && row('Diskon item', '-' + formatRp(t.lineDiscount))}
        {discounts.map((d, i) => t.parts[i] > 0 && <div key={i}>{row(discountName(d), '-' + formatRp(t.parts[i]))}</div>)}
        {t.serviceAmount > 0 && row(`${s.tax.serviceName} (${s.tax.serviceRate}%)`, '+' + formatRp(t.serviceAmount))}
        {s.tax.rate > 0 && row(`${s.tax.name} (${s.tax.rate}%)`, '+' + formatRp(t.taxAmount))}
        {t.roundingAmount !== 0 && row('Pembulatan', formatRp(t.roundingAmount))}
      </div>
      <div className="flex items-center justify-between border-t border-line pt-3 text-base font-bold">
        <span>{label}</span><span className="tnum">{formatRp(t.total)}</span>
      </div>
    </div>
  );
}
