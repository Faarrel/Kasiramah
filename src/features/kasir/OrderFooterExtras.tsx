import { useLiveQuery } from 'dexie-react-hooks';
import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { cx } from '../../components/ui/cx';
import { Input } from '../../components/ui/Field';
import { Popover } from '../../components/ui/Popover';
import { db } from '../../db/schema';
import { useCart } from '../../store/cart';
import { computeTotals, discountName, formatRp, lineNet } from '../../services/money';
import type { Discount, Voucher } from '../../types';

const btn = 'press flex h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-pill border border-ink-900 px-3 text-xs font-semibold';

export function CookingRequest() {
  const note = useCart((s) => s.note);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) setText(note ?? ''); }}
      trigger={<button type="button" className={btn}><Plus size={14} className="shrink-0" /><span className="truncate">{note || 'Cooking Request'}</span></button>}>
      <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); useCart.getState().set({ note: text.trim() || undefined }); setOpen(false); }}>
        <Input autoFocus aria-label="Catatan pesanan" placeholder="Catatan untuk seluruh pesanan" value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit" className="h-10 text-sm">Simpan</Button>
      </form>
    </Popover>
  );
}

export function VoucherButton() {
  const { discounts = [], lines } = useCart();
  const vouchers = useLiveQuery(() => db.vouchers.filter((v) => v.active).toArray(), []);
  const presets = useLiveQuery(() => db.discounts.filter((d) => d.active).toArray(), []);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<Discount[]>([]);
  const base = lines.reduce((a, l) => a + lineNet(l), 0);
  const options = [
    ...(vouchers ?? []).map((v) => ({ d: { type: v.type, value: v.value, code: v.code } as Discount, why: voucherProblem(v, base) })),
    ...(presets ?? []).map((p) => ({ d: { type: p.type, value: p.value, label: p.name } as Discount, why: '' })),
  ];
  // Applied earlier but no longer listed (voucher turned off, old manual discount): still shown so it can be removed.
  options.push(...discounts.filter((d) => !options.some((o) => keyOf(o.d) === keyOf(d))).map((d) => ({ d, why: '' })));
  const isOn = (d: Discount) => sel.some((x) => keyOf(x) === keyOf(d));
  const toggle = (d: Discount) => setSel((s) => pickDiscount(s, d));
  const parts = computeTotals({ lines, discounts: sel }).parts;
  const cut = parts.reduce((a, v) => a + v, 0);
  const apply = (ds: Discount[]) => { useCart.getState().set({ discounts: ds.length ? ds : undefined }); setOpen(false); };
  const label = discounts.length === 1 ? discountName(discounts[0]) : discounts.length ? `${discounts.length} potongan` : '';
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) setSel(discounts); }} align="end" width={320}
      trigger={<button type="button" className={btn}><Plus size={14} className="shrink-0" /><span className="truncate">{label || 'Voucher & Diskon'}</span></button>}>
      <div className="grid gap-4">
        {!options.length && <p className="text-sm font-medium text-ink-500">Belum ada voucher atau diskon aktif. Tambahkan di Pengaturan.</p>}
        {([['Voucher', options.filter((o) => o.d.code)], ['Diskon', options.filter((o) => !o.d.code)]] as const).map(([title, items]) => items.length > 0 && (
          <fieldset key={title}>
            <legend className="mb-2 text-sm font-bold">{title} <span className="text-xs font-medium text-ink-500">Pilih 1</span></legend>
            <div role="radiogroup" aria-label={title} className="flex flex-wrap gap-2">
              {items.map(({ d, why }) => {
                const on = isOn(d);
                return (
                  <button key={keyOf(d)} type="button" role="radio" aria-checked={on} disabled={!!why && !on} onClick={() => toggle(d)}
                    className={cx('press flex h-10 items-center gap-1.5 rounded-pill px-4 text-sm font-semibold disabled:opacity-50', on ? 'bg-ink-900 text-white' : 'bg-gray-100')}>
                    {on && <Check size={14} />}{d.code ?? d.label ?? discountName(d)}
                    <span className="text-xs opacity-70">{why || (d.type === 'percent' ? `${d.value}%` : formatRp(d.value))}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
        {sel.length > 0 && <div className="rounded-input bg-accent-300 px-3 py-2" aria-live="polite">
          <div className="mb-2 grid gap-1 border-b border-white/70 pb-2">
            {sel.map((d, i) => <div key={keyOf(d)} className="flex justify-between gap-2 text-xs font-semibold text-ink-600"><span className="truncate">{discountName(d)}</span><span className="tnum">-{formatRp(parts[i])}</span></div>)}
          </div>
          <div className="flex items-center"><span className="text-sm font-semibold">Total potongan</span><span className="tnum ml-auto text-base font-bold">-{formatRp(cut)}</span></div>
        </div>}
        <div className="flex gap-2">
          {discounts.length > 0 && <Button variant="white" className="h-10 flex-1 bg-gray-100 text-sm" onClick={() => apply([])}>Lepas Semua</Button>}
          <Button className="h-10 flex-1 text-sm" disabled={!sel.length && !discounts.length} onClick={() => apply(sel)}>Terapkan</Button>
        </div>
      </div>
    </Popover>
  );
}

/** Taps a voucher or discount: at most one of each per order, like marketplace checkouts.
 * The discount goes first and the voucher cuts what is left. Tapping a picked one removes it. */
export function pickDiscount(sel: Discount[], d: Discount): Discount[] {
  if (sel.some((x) => keyOf(x) === keyOf(d))) return sel.filter((x) => keyOf(x) !== keyOf(d));
  return [...sel.filter((x) => !x.code !== !d.code), d].sort((a, b) => Number(!!a.code) - Number(!!b.code));
}

const keyOf = (d: Discount) => (d.code ? `v:${d.code}` : d.label ? `d:${d.label}` : `m:${d.type}:${d.value}`);

/** Why a voucher cannot be used on this order, or '' when it can. */
export function voucherProblem(v: Voucher, base: number, now = new Date().toISOString()) {
  if (v.validFrom && now < v.validFrom) return 'belum berlaku';
  if (v.validTo && now > v.validTo + 'T23:59:59') return 'berakhir';
  if (v.usageLimit && v.usedCount >= v.usageLimit) return 'kuota habis';
  if (v.minPurchase && base < v.minPurchase) return `min ${formatRp(v.minPurchase)}`;
  return '';
}
