import { useLiveQuery } from 'dexie-react-hooks';
import { Bookmark, ChevronRight, ShoppingBasket } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { confirm } from '../../components/ui/Confirm';
import { EmptyState } from '../../components/ui/EmptyState';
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
import { CookingRequest, VoucherButton } from './OrderFooterExtras';
import { PaymentDialog } from './PaymentDialog';
import { SuccessDialog } from './SuccessDialog';
import { TablePicker } from './TablePicker';
import { TotalBox } from './TotalBox';

const row = 'border-t border-white/80';

export function OrderPanel() {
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
    <div className="scroll-thin flex h-full min-h-0 flex-col gap-3 rounded-panel bg-accent-500 p-4 short:gap-2 short:overflow-y-auto short:p-3">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold">Order Details</h2>
          <p className="text-xs font-medium text-ink-900/75">{c.lines.length} item dalam keranjang</p>
        </div>
        <button type="button" disabled={empty && !c.editing} className="mt-1 text-xs font-semibold underline underline-offset-2 disabled:opacity-40"
          onClick={async () => (await confirm({ title: 'Kosongkan keranjang?', message: c.editing ? 'Perubahan pada bon ini tidak disimpan.' : 'Semua item di keranjang akan dihapus.', confirmLabel: 'Kosongkan', danger: true })) && c.clear()}>
          Kosongkan
        </button>
      </div>
      {c.editing && <p className="-mt-1 rounded-input bg-white/60 px-3 py-1.5 text-xs font-semibold">Mengubah bon #{c.editing.id}</p>}
      {m.orderTypes && <SegmentedControl label="Jenis pesanan" items={types.map((key) => ({ key, label: TYPE_LABEL[key] }))} value={type} onChange={(v) => c.set({ type: v })} />}
      <div className="rounded-input bg-accent-300 [&>:first-child]:rounded-t-input [&>:first-child>input]:rounded-t-input [&>:last-child]:rounded-b-input [&>:last-child>input]:rounded-b-input">
        <CustomerInput value={c.customerName} onChange={(customerName) => c.set({ customerName, customerId: undefined })} onPick={(x) => c.set({ customerName: x.name, customerId: x.id, phone: x.phone })} />
        {m.tables && type === 'dine_in' && (
          <button type="button" onClick={() => setPicker(true)} className={`${row} flex h-11 w-full items-center px-3 text-sm font-semibold`}>
            {table?.name ?? 'Pilih Meja'}<ChevronRight size={16} className="ml-auto" />
          </button>
        )}
        {type === 'delivery' && <>
          <input aria-label="Alamat" placeholder="Alamat pengiriman" value={c.address ?? ''} onChange={(e) => c.set({ address: e.target.value })} className={`${row} h-11 w-full bg-transparent px-3 text-sm font-medium outline-none placeholder:text-ink-500`} />
          <input aria-label="Telepon" placeholder="No. telepon" inputMode="tel" value={c.phone ?? ''} onChange={(e) => c.set({ phone: e.target.value })} className={`${row} h-11 w-full bg-transparent px-3 text-sm font-medium outline-none placeholder:text-ink-500`} />
        </>}
        {m.staff && (
          <div className={`${row} flex items-center gap-2 px-3`}>
            <span className="text-sm font-semibold">Petugas</span>
            <Select aria-label="Petugas" className="ml-auto h-11! w-auto gap-1 border-transparent! bg-transparent! px-0! font-semibold" value={c.staffId ?? ''} onChange={(v) => c.set({ staffId: v || undefined })}>
              <option value="">Pilih</option>{staff?.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </Select>
          </div>
        )}
      </div>
      <div className="flex items-baseline justify-between px-1">
        <span className="text-sm font-bold">Order #{c.orderId}</span>
        <span className="text-xs font-medium text-ink-600">{formatQty(pcs)} pcs</span>
      </div>
      <ul className="scroll-thin -mr-2 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-2 short:flex-none short:overflow-visible">
        {empty ? <EmptyState icon={<ShoppingBasket size={22} />} title="Belum ada item" text="Tekan + pada kartu untuk menambah." /> : c.lines.map((l) => {
          const p = prod(l.productId);
          return <CartItem key={l.id} line={l} decimal={m.weight && !!p?.allowDecimal} maxQty={m.stock && p?.trackStock ? p.stock : undefined}
            onQty={(q) => c.setQty(l.id, q)} onRemove={() => c.remove(l.id)} onPatch={(patch) => c.patchLine(l.id, patch)} />;
        })}
      </ul>
      {/* Short screens: the panel scrolls, but total and pay stay pinned at the bottom. */}
      <div className="flex gap-2"><CookingRequest /><VoucherButton /></div>
      <div className="-mt-1 flex flex-col gap-2 short:sticky short:-bottom-3 short:-mb-3 short:bg-accent-500 short:pt-1 short:pb-3">
        <TotalBox t={t} s={s} discounts={c.discounts} />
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
