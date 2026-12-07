import { useLiveQuery } from 'dexie-react-hooks';
import { Bookmark, ChevronRight, ShoppingBasket, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { confirm } from '../../components/ui/Confirm';
import { EmptyState } from '../../components/ui/EmptyState';
import { IconButton } from '../../components/ui/IconButton';
import { cx } from '../../components/ui/cx';
import { Select } from '../../components/ui/Field';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { toast, toastError } from '../../components/ui/Toast';
import { saveOpenBill, totalsFor } from '../../db/repositories/orders';
import { db } from '../../db/schema';
import { useOrderTypes, useSettings } from '../../hooks/useSettings';
import { formatQty } from '../../services/money';
import { TYPE_LABEL } from '../../services/receipt';
import { useCart } from '../../store/cart';
import { useCurrentUser } from '../../store/session';
import type { Order } from '../../types';
import { CartItem } from './CartItem';
import { CustomerInput } from './CustomerInput';
import { cartToDraft } from './draft';
import { VoucherButton } from './OrderFooterExtras';
import { PaymentDialog } from './PaymentDialog';
import { SuccessDialog } from './SuccessDialog';
import { TablePicker } from './TablePicker';
import { TotalBox } from './TotalBox';

const row = 'border-t border-line';

/** `onClose` is given when the panel sits in the phone sheet, which needs a visible way back to the menu. */
export function OrderPanel({ onClose }: { onClose?: () => void }) {
  const s = useSettings();
  const user = useCurrentUser();
  const types = useOrderTypes();
  const c = useCart();
  const products = useLiveQuery(() => db.products.bulkGet([...new Set(c.lines.map((l) => l.productId))]), [c.lines]);
  const table = useLiveQuery(() => (c.tableId ? db.diningTables.get(c.tableId) : undefined), [c.tableId]);
  const staff = useLiveQuery(() => db.staff.filter((x) => x.active).toArray(), []);
  const [picker, setPicker] = useState(false);
  const [pay, setPay] = useState(false);
  const [done, setDone] = useState<{ order: Order; change: number }>();
  if (!s || !user) return null;
  const m = s.business.modules;
  const t = totalsFor(c, s);
  const type = types.includes(c.type) ? c.type : types[0];
  const pcs = c.lines.reduce((a, l) => a + l.quantity, 0);
  const empty = c.lines.length === 0;
  const prod = (id: string) => products?.find((p) => p?.id === id);
  const tableRow = m.tables && type === 'dine_in';

  const saveBill = async () => {
    if (m.tables && type === 'dine_in' && !c.tableId) return toast('Pilih meja dulu', 'error');
    if (!(m.tables && type === 'dine_in') && !c.customerName.trim()) return toast('Isi nama pelanggan dulu', 'error');
    try {
      const o = await saveOpenBill(cartToDraft(c, user, s), s);
      toast(c.editing ? `Bon #${o.id} diperbarui` : `Bon #${o.id} disimpan`);
      c.clear();
    } catch (e) { toastError(e); }
  };

  return (
    <div className="scroll-thin flex h-full min-h-0 flex-col gap-3 rounded-panel bg-gray-100 p-4 short:gap-2 short:overflow-y-auto short:p-3">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold">Detail Pesanan</h2>
          <p className="text-xs text-ink-500">Order #{c.orderId} · {formatQty(pcs)} pcs</p>
        </div>
        <button type="button" disabled={empty && !c.editing} className="press flex h-9 shrink-0 items-center gap-1.5 rounded-pill border border-line bg-white px-3 text-xs font-semibold disabled:opacity-40"
          onClick={async () => (await confirm({ title: 'Kosongkan keranjang?', message: c.editing ? 'Perubahan pada bon ini tidak disimpan.' : 'Semua item di keranjang akan dihapus.', confirmLabel: 'Kosongkan', danger: true })) && c.clear()}>
          <Trash2 size={14} strokeWidth={1.75} className="text-danger-400" />Kosongkan
        </button>
        {onClose && <IconButton label="Tutup" tone="white" size={36} onClick={onClose}><X size={16} strokeWidth={1.75} /></IconButton>}
      </div>
      {c.editing && <p className="-mt-1 rounded-input border border-line bg-white px-3 py-1.5 text-xs font-semibold">Mengubah bon #{c.editing.id}</p>}
      {m.orderTypes && <SegmentedControl label="Jenis pesanan" items={types.map((key) => ({ key, label: TYPE_LABEL[key] }))} value={type} onChange={(v) => c.set({ type: v })} />}
      <div className="rounded-card border border-line bg-white [&>:first-child]:rounded-t-card [&>:last-child]:rounded-b-card [&>:last-child>input]:rounded-b-card">
        {/* Name and table share one row so the cart list keeps the height. */}
        <div className="flex">
          <CustomerInput className={cx('min-w-0 flex-1 rounded-[inherit]', tableRow && 'rounded-r-none')} value={c.customerName} onChange={(customerName) => c.set({ customerName, customerId: undefined })} onPick={(x) => c.set({ customerName: x.name, customerId: x.id, phone: x.phone })} />
          {tableRow && (
            <button type="button" onClick={() => setPicker(true)} className="flex h-11 max-w-[45%] shrink-0 items-center gap-1 border-l border-line px-3 text-sm font-semibold">
              <span className="truncate">{table?.name ?? 'Pilih Meja'}</span><ChevronRight size={16} className="shrink-0" />
            </button>
          )}
        </div>
        {type === 'delivery' && <>
          <input aria-label="Alamat" placeholder="Alamat pengiriman" value={c.address ?? ''} onChange={(e) => c.set({ address: e.target.value })} className={`${row} h-11 w-full bg-transparent px-3 text-sm font-medium outline-none placeholder:text-ink-500`} />
          <input aria-label="Telepon" placeholder="No. telepon" inputMode="tel" value={c.phone ?? ''} onChange={(e) => c.set({ phone: e.target.value })} className={`${row} h-11 w-full bg-transparent px-3 text-sm font-medium outline-none placeholder:text-ink-500`} />
        </>}
        {m.staff && (
          <div className={`${row} flex items-center gap-2 px-3`}>
            <span className="text-sm font-semibold">Petugas</span>
            <Select aria-label="Petugas" className="ml-auto h-11! w-auto gap-1 border-0! bg-transparent! px-0! font-semibold" value={c.staffId ?? ''} onChange={(v) => c.set({ staffId: v || undefined })}>
              <option value="">Pilih</option>{staff?.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </Select>
          </div>
        )}
      </div>
      <ul className="@container scroll-thin -mr-2 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-2 short:flex-none short:overflow-visible">
        {empty ? <EmptyState icon={<ShoppingBasket size={22} />} title="Belum ada item" text="Tekan + pada kartu untuk menambah." /> : c.lines.map((l) => {
          const p = prod(l.productId);
          return <CartItem key={l.id} line={l} photo={p?.photo} decimal={m.weight && !!p?.allowDecimal} maxQty={m.stock && p?.trackStock ? p.stock : undefined}
            onQty={(q) => c.setQty(l.id, q)} onRemove={() => c.remove(l.id)} onPatch={(patch) => c.patchLine(l.id, patch)} />;
        })}
      </ul>
      {/* Short screens: the panel scrolls, but total and pay stay pinned at the bottom. */}
      <div className="flex flex-col gap-3 short:sticky short:-bottom-3 short:-mb-3 short:bg-gray-100 short:pt-1 short:pb-3">
        <TotalBox t={t} s={s} discounts={c.discounts} promo={<VoucherButton />} />
        <div className="flex gap-2">
          {m.openBill && <Button variant="white" className="flex-1" icon={<Bookmark size={16} />} disabled={empty} onClick={saveBill}>Simpan Bon</Button>}
          <Button className="flex-1" disabled={empty} onClick={() => setPay(true)}>Bayar</Button>
        </div>
      </div>
      {m.tables && <TablePicker open={picker} onOpenChange={setPicker} value={c.tableId} onPick={(tableId) => c.set({ tableId })} excludeOrderId={c.editing?.id} />}
      {pay && <PaymentDialog draft={cartToDraft(c, user, s)} onClose={() => setPay(false)} onPaid={(order, change) => { setPay(false); c.clear(); setDone({ order, change }); }} />}
      {done && <SuccessDialog order={done.order} change={done.change} onClose={() => setDone(undefined)} />}
    </div>
  );
}
