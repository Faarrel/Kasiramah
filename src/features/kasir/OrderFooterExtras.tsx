import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { Popover } from '../../components/ui/Popover';
import { db } from '../../db/schema';
import { useCart } from '../../store/cart';
import { DiscountPicker, discountLabel } from './DiscountPicker';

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

export function VoucherButton({ subtotal }: { subtotal: number }) {
  const { discount, voucherCode } = useCart();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const apply = async () => {
    const v = await db.vouchers.where('code').equals(code.trim().toUpperCase()).first();
    const now = new Date().toISOString();
    const why = !v || !v.active ? 'Kode voucher tidak ditemukan' : v.validFrom && now < v.validFrom ? 'Voucher belum berlaku' : v.validTo && now > v.validTo + 'T23:59:59' ? 'Voucher sudah berakhir'
      : v.usageLimit && v.usedCount >= v.usageLimit ? 'Kuota voucher habis' : v.minPurchase && subtotal < v.minPurchase ? `Minimal belanja Rp${v.minPurchase.toLocaleString('id-ID')}` : '';
    if (why) return setErr(why);
    useCart.getState().set({ voucherCode: v!.code, voucherDiscount: { type: v!.type, value: v!.value, label: v!.code } });
    setErr(''); setOpen(false);
  };
  const label = [voucherCode, discount && discountLabel(discount)].filter(Boolean).join(' · ');
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); setErr(''); setCode(voucherCode ?? ''); }} align="end" width={300}
      trigger={<button type="button" className={btn}><Plus size={14} className="shrink-0" /><span className="truncate">{label || 'Voucher Code'}</span></button>}>
      <div className="grid gap-4">
        <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); apply(); }}>
          <p className="text-sm font-bold">Voucher</p>
          <div className="flex gap-2">
            <Input aria-label="Kode voucher" placeholder="KODE" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
            <Button type="submit" className="h-11 px-4 text-sm" disabled={!code.trim()}>Pakai</Button>
          </div>
          {voucherCode && <button type="button" className="text-left text-xs font-semibold underline" onClick={() => useCart.getState().set({ voucherCode: undefined, voucherDiscount: undefined })}>Lepas voucher {voucherCode}</button>}
          {err && <p role="alert" className="rounded-input bg-danger-400/25 px-3 py-1.5 text-xs font-semibold">{err}</p>}
        </form>
        <div className="grid gap-2">
          <p className="text-sm font-bold">Diskon</p>
          <DiscountPicker value={discount} onSave={(d) => { useCart.getState().set({ discount: d }); setOpen(false); }} />
        </div>
      </div>
    </Popover>
  );
}
