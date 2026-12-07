import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { ask, confirm } from '../../components/ui/Confirm';
import { cx } from '../../components/ui/cx';
import { Drawer } from '../../components/ui/Drawer';
import { Input } from '../../components/ui/Field';
import { StatusChip, STATUS_LABEL } from '../../components/ui/StatusChip';
import { toast, toastError } from '../../components/ui/Toast';
import { cancelOrder, mergeOrders, moveTable, setOrderStatus } from '../../db/repositories/orders';
import { db } from '../../db/schema';
import { useSettings } from '../../hooks/useSettings';
import { discountValue, formatQty, formatRp, lineGross, lineNet } from '../../services/money';
import { fmtDateTime, METHOD_LABEL, TYPE_LABEL } from '../../services/receipt';
import { useCart } from '../../store/cart';
import { useCurrentUser } from '../../store/session';
import type { Order, OrderStatus } from '../../types';
import { PaymentDialog } from '../kasir/PaymentDialog';
import { printKitchen, printReceipt, sendWhatsApp } from '../kasir/receiptActions';
import { SuccessDialog } from '../kasir/SuccessDialog';
import { TablePicker } from '../kasir/TablePicker';
import { SplitBillDialog } from './SplitBillDialog';

const Row = ({ k, v }: { k: string; v?: string }) => (v ? <div className="flex justify-between gap-3 text-sm"><span className="font-medium text-ink-600">{k}</span><span className="text-right font-semibold">{v}</span></div> : null);

export function OrderDrawer({ orderId, onClose }: { orderId?: string; onClose: () => void }) {
  const s = useSettings();
  const user = useCurrentUser();
  const nav = useNavigate();
  const o = useLiveQuery(() => (orderId ? db.orders.get(orderId) : undefined), [orderId]);
  const names = useLiveQuery(async () => o && {
    table: o.tableId ? (await db.diningTables.get(o.tableId))?.name : undefined,
    cashier: (await db.users.get(o.cashierId))?.name ?? o.cashierName,
    staff: o.staffId ? (await db.staff.get(o.staffId))?.name : undefined,
    sameTable: o.tableId && o.paymentStatus === 'unpaid' ? await db.orders.where('tableId').equals(o.tableId).filter((x) => x.id !== o.id && x.paymentStatus === 'unpaid' && x.status !== 'canceled').toArray() : [],
  }, [o]);
  const [picker, setPicker] = useState(false);
  const [split, setSplit] = useState(false);
  const [pay, setPay] = useState(false);
  const [paid, setPaid] = useState<{ order: Order; change: number }>();
  const [wa, setWa] = useState<string>();
  if (!s || !user) return null;
  const m = s.business.modules;
  const unpaid = o?.paymentStatus === 'unpaid' && o.status !== 'canceled';

  const addItems = async () => {
    if (!o) return;
    if (useCart.getState().lines.length && !(await confirm({ title: 'Ganti isi keranjang?', message: 'Keranjang saat ini akan diganti dengan bon ini.' }))) return;
    useCart.getState().load(o);
    onClose();
    nav('/kasir');
  };
  const cancel = async () => {
    if (!o) return;
    const paidOrder = o.paymentStatus === 'paid';
    const reason = await ask({ title: `Batalkan #${o.id}?`, message: paidOrder ? 'Pesanan sudah dibayar. Stok dikembalikan. Butuh PIN pemilik.' : undefined, input: { label: 'Alasan', required: true }, ownerPin: paidOrder, danger: true, confirmLabel: 'Batalkan' });
    if (reason === false) return;
    try { await cancelOrder(o, reason, user.id, s); toast('Pesanan dibatalkan'); } catch (e) { toastError(e); }
  };
  const statuses: OrderStatus[] = ['in_progress', 'ready_to_serve', 'completed'];

  return (
    <>
      <Drawer open={!!orderId && !paid} onOpenChange={(v) => !v && onClose()} title={o ? `#${o.id}` : ''} subtitle={o && `${fmtDateTime(o.createdAt)}${m.kitchen ? ` · Antrian ${o.queueNo}` : ''}`}
        footer={o && <>
          {unpaid && <Button className="h-11 flex-1 text-sm" onClick={() => setPay(true)}>Bayar</Button>}
          {unpaid && <Button variant="white" className="h-11 flex-1 text-sm" onClick={addItems}>Tambah Item</Button>}
          {unpaid && m.tables && o.type === 'dine_in' && <Button variant="white" className="h-11 flex-1 text-sm" onClick={() => setPicker(true)}>Pindah Meja</Button>}
          {unpaid && o.lines.reduce((a, l) => a + l.quantity, 0) > 1 && <Button variant="white" className="h-11 flex-1 text-sm" onClick={() => setSplit(true)}>Pisah Bon</Button>}
          <Button variant="white" className="h-11 flex-1 text-sm" onClick={() => printReceipt(o)}>Cetak Struk</Button>
          {m.kitchen && o.status !== 'canceled' && <Button variant="white" className="h-11 flex-1 text-sm" onClick={() => printKitchen(o)}>Cetak Dapur</Button>}
          <Button variant="white" className="h-11 flex-1 text-sm" onClick={() => setWa(o.phone ?? '')}>Kirim WhatsApp</Button>
          {o.status !== 'canceled' && <Button variant="danger" className="h-11 flex-1 text-sm" onClick={cancel}>Batalkan</Button>}
        </>}>
        {o && <div className="grid gap-3">
          <div className="flex flex-wrap items-center gap-2"><StatusChip status={o.status} /><span className="text-xs font-semibold">{o.paymentStatus === 'paid' ? 'Lunas' : 'Belum dibayar'}</span></div>
          {m.kitchen && o.status !== 'canceled' && <div>
            <p className="mb-1 text-xs font-semibold text-ink-600">Ubah Status</p>
            <div role="radiogroup" className="flex gap-1 rounded-pill border border-line bg-white p-1">
              {statuses.map((st) => <button key={st} type="button" role="radio" aria-checked={o.status === st} onClick={() => setOrderStatus(o.id, st)} className={cx('press h-9 flex-1 rounded-pill text-xs font-semibold', o.status === st && 'bg-accent-500 text-on-accent')}>{STATUS_LABEL[st]}</button>)}
            </div>
          </div>}
          {wa != null && <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); sendWhatsApp(o, wa); setWa(undefined); }}>
            <Input autoFocus inputMode="tel" placeholder="Nomor WA" aria-label="Nomor WhatsApp" value={wa} onChange={(e) => setWa(e.target.value)} className="bg-white" />
            <Button type="submit" className="h-11 px-4 text-sm">Kirim</Button>
          </form>}
          <div className="grid gap-1 rounded-card border border-line bg-white p-3">
            <Row k="Pelanggan" v={o.customerName || '-'} />
            {m.orderTypes && <Row k="Jenis" v={TYPE_LABEL[o.type]} />}
            <Row k="Meja" v={names?.table} />
            <Row k="Alamat" v={o.address} />
            <Row k="Telepon" v={o.phone} />
            <Row k="Kasir" v={names?.cashier} />
            <Row k="Petugas" v={names?.staff} />
            <Row k="Waktu" v={fmtDateTime(o.updatedAt)} />
            <Row k="Alasan batal" v={o.cancelReason} />
          </div>
          <ul className="grid gap-2">
            {o.lines.map((l) => (
              <li key={l.id} className="rounded-card border border-line bg-white p-3">
                <div className="flex justify-between gap-2 text-sm"><span className="font-bold">{formatQty(l.quantity, l.unit)} x {l.name}</span><span className="tnum font-bold">{formatRp(lineNet(l))}</span></div>
                {l.options.length > 0 && <p className="text-xs font-medium text-ink-500">{l.options.map((x) => x.optionName).join(', ')}</p>}
                {l.note && <p className="text-xs font-medium text-ink-600">Catatan: {l.note}</p>}
                {l.discount && <p className="text-xs font-medium text-ink-600">Diskon -{formatRp(discountValue(lineGross(l), l.discount))}</p>}
              </li>
            ))}
          </ul>
          {o.note && <p className="rounded-card border border-line bg-white p-3 text-sm font-medium">Catatan: {o.note}</p>}
          <div className="grid gap-1 rounded-card bg-accent-300 p-3">
            <Row k="Subtotal" v={formatRp(o.subtotal)} />
            {o.discountAmount > 0 && <Row k="Diskon" v={'-' + formatRp(o.discountAmount)} />}
            {o.serviceAmount > 0 && <Row k={s.tax.serviceName} v={'+' + formatRp(o.serviceAmount)} />}
            {o.taxAmount > 0 && <Row k={s.tax.name} v={'+' + formatRp(o.taxAmount)} />}
            {o.roundingAmount !== 0 && <Row k="Pembulatan" v={formatRp(o.roundingAmount)} />}
            <div className="flex justify-between text-base font-bold"><span>Total</span><span className="tnum">{formatRp(o.total)}</span></div>
            {o.payments.map((p) => <Row key={p.id} k={METHOD_LABEL[p.method]} v={formatRp(p.tendered ?? p.amount)} />)}
          </div>
          {names?.sameTable && names.sameTable.length > 0 && <div className="grid gap-2 rounded-card border border-line bg-white p-3">
            <p className="text-sm font-bold">Bon lain di meja ini</p>
            {names.sameTable.map((x) => (
              <div key={x.id} className="flex items-center justify-between gap-2 text-sm"><span className="font-semibold">#{x.id} · {x.customerName || `Antrian ${x.queueNo}`} · {formatRp(x.total)}</span>
                <Button variant="outline" className="border-0! bg-gray-100!" onClick={async () => { if (await confirm({ title: `Gabung #${x.id} ke bon ini?` })) { await mergeOrders(o, x, s); toast('Bon digabung'); } }}>Gabung</Button></div>
            ))}
          </div>}
        </div>}
      </Drawer>
      {o && m.tables && <TablePicker open={picker} onOpenChange={setPicker} value={o.tableId} excludeOrderId={o.id} onPick={async (t) => { await moveTable(o, t); toast('Meja dipindah'); }} />}
      {o && split && <SplitBillDialog order={o} onClose={() => setSplit(false)} />}
      {o && pay && <PaymentDialog draft={o} onClose={() => setPay(false)} onPaid={(order, change) => { setPay(false); setPaid({ order, change }); }} />}
      {paid && <SuccessDialog order={paid.order} change={paid.change} onClose={() => { setPaid(undefined); onClose(); }} />}
    </>
  );
}
