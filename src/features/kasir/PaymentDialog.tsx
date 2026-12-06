import { useLiveQuery } from 'dexie-react-hooks';
import { Check, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useBlobUrl } from '../../hooks/useBlobUrl';
import { Button } from '../../components/ui/Button';
import { cx } from '../../components/ui/cx';
import { Dialog } from '../../components/ui/Dialog';
import { Input } from '../../components/ui/Field';
import { IconButton } from '../../components/ui/IconButton';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { Toggle } from '../../components/ui/Toggle';
import { toastError } from '../../components/ui/Toast';
import { payOrder, totalsFor, type OrderDraft } from '../../db/repositories/orders';
import { db } from '../../db/schema';
import { useSettings } from '../../hooks/useSettings';
import { applyPayments, formatRp, quickCash, type PayEntry } from '../../services/money';
import { maxRedeemable, pointsBalance } from '../../services/loyalty';
import { METHOD_LABEL } from '../../services/receipt';
import { QrisCode } from './QrisCode';
import { customerKasbonBalance } from '../../services/receivable';
import type { Order, PayMethod } from '../../types';
import { CustomerInput } from './CustomerInput';

interface Entry { key: number; method: PayMethod; value: number; confirmed: boolean }
interface Props { draft: OrderDraft; onClose: () => void; onPaid: (o: Order, change: number) => void }

let k = 0;

export function PaymentDialog({ draft, onClose, onPaid }: Props) {
  const s = useSettings()!;
  const m = s.business.modules;
  const total = totalsFor(draft, s).total;
  const [d, setD] = useState(draft);
  const [entries, setEntries] = useState<Entry[]>([{ key: ++k, method: 'cash', value: 0, confirmed: true }]);
  const [usePoints, setUsePoints] = useState(false);
  const [pts, setPts] = useState(0);
  const [busy, setBusy] = useState(false);
  const qrUrl = useBlobUrl(s.qris.image);

  const customer = useLiveQuery(() => (d.customerId ? db.customers.get(d.customerId) : undefined), [d.customerId]);
  const balance = useLiveQuery(async () => (d.customerId ? pointsBalance(await db.points.where('customerId').equals(d.customerId).toArray()) : 0), [d.customerId]) ?? 0;
  const debt = useLiveQuery(async () => (d.customerId ? customerKasbonBalance(d.customerId, await db.receivables.where('customerId').equals(d.customerId).toArray(), await db.receivablePayments.toArray()) : 0), [d.customerId]) ?? 0;

  const memberOk = m.members && !!customer?.isMember;
  const maxPts = memberOk ? maxRedeemable(balance, total, s.loyalty.pointValue, s.loyalty.minRedeem) : 0;
  const redeem = usePoints ? Math.min(pts, maxPts) : 0;
  const pointsEntry: PayEntry[] = redeem > 0 ? [{ method: 'points', value: redeem * s.loyalty.pointValue }] : [];
  const asPay = (e: Entry): PayEntry[] => (e.method === 'cash' || e.method === 'kasbon' || e.confirmed ? [{ method: e.method, value: e.value }] : []);
  const payEntries = [...pointsEntry, ...entries.flatMap(asPay)];
  const r = applyPayments(total, payEntries);
  const kasbon = r.payments.find((p) => p.method === 'kasbon');
  const overLimit = kasbon && customer?.kasbonLimit != null && debt + kasbon.amount > customer.kasbonLimit;
  const kasbonNoCustomer = entries.some((e) => e.method === 'kasbon') && !d.customerId;
  const ok = r.covered && !kasbonNoCustomer && !busy;

  const methods: PayMethod[] = ['cash', 'qris', 'transfer', ...(m.kasbon ? (['kasbon'] as const) : [])];
  const remainingBefore = (key: number) =>
    applyPayments(total, [...pointsEntry, ...entries.slice(0, entries.findIndex((e) => e.key === key)).filter((e) => e.method !== 'kasbon').flatMap(asPay)]).remaining;
  const addMethod = (method: PayMethod) => setEntries((es) => {
    if (method === 'kasbon' && es.some((e) => e.method === 'kasbon')) return es;
    return [...es, { key: ++k, method, value: method === 'kasbon' ? 0 : Math.max(0, r.remaining), confirmed: method === 'cash' }];
  });
  const patch = (key: number, p: Partial<Entry>) => setEntries((es) => es.map((e) => (e.key === key ? { ...e, ...p } : e)));

  const process = async () => {
    setBusy(true);
    try {
      const order = await payOrder(d, s, { payments: r.payments, redeemPoints: redeem });
      onPaid(order, r.change);
    } catch (e) { toastError(e); setBusy(false); }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Pembayaran" width={520}
      footer={<Button block disabled={!ok} onClick={process}>{busy ? 'Memproses...' : 'Proses Pembayaran'}</Button>}>
      <div className="grid gap-4">
        <div className="rounded-card bg-accent-300 p-4 text-center">
          <p className="text-xs font-semibold text-ink-600">Total</p>
          <p className="tnum text-2xl font-extrabold">{formatRp(total)}</p>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-ink-600">Tambah metode {entries.length > 0 && '(bisa lebih dari satu)'}</p>
          <div className="flex flex-wrap gap-2">
            {methods.map((mt) => <button key={mt} type="button" onClick={() => addMethod(mt)} className="press h-10 rounded-pill bg-gray-100 px-4 text-sm font-semibold">{METHOD_LABEL[mt]}</button>)}
          </div>
        </div>

        {entries.map((e) => (
          <div key={e.key} className="rounded-card bg-gray-100 p-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">{METHOD_LABEL[e.method]}</span>
              <IconButton className="ml-auto" label={`Hapus ${METHOD_LABEL[e.method]}`} tone="white" size={32} onClick={() => setEntries(entries.filter((x) => x.key !== e.key))}><Trash2 size={14} /></IconButton>
            </div>
            {e.method === 'cash' && <div className="mt-2 grid gap-2">
              <MoneyInput aria-label="Uang diterima" value={e.value} onChange={(value) => patch(e.key, { value })} className="[&_input]:bg-white" />
              <div className="flex flex-wrap gap-2">
                {[remainingBefore(e.key), ...quickCash(remainingBefore(e.key))].filter((v, i, a) => v > 0 && a.indexOf(v) === i).map((v, i) => (
                  <button key={v} type="button" onClick={() => patch(e.key, { value: v })} className={cx('press h-9 rounded-pill px-3 text-xs font-semibold', e.value === v ? 'bg-ink-900 text-white' : 'bg-white')}>{i === 0 ? 'Uang Pas' : formatRp(v)}</button>
                ))}
              </div>
            </div>}
            {(e.method === 'qris' || e.method === 'transfer') && <div className="mt-2 grid gap-2">
              {e.method === 'qris' ? (s.qris.payload && e.value > 0 ? <QrisCode payload={s.qris.payload} amount={e.value} /> : qrUrl ?<img src={qrUrl} alt="Kode QRIS toko" className="mx-auto w-44 rounded-input bg-white p-2" /> : <p className="text-xs font-medium text-ink-600">Gambar QRIS belum diatur di Pengaturan, Kelola QRIS.</p>)
                : <p className="rounded-input bg-white p-3 text-sm font-semibold">{s.bank.bankName || 'Bank belum diatur'} · {s.bank.accountNo || '-'}<br /><span className="text-xs font-medium text-ink-500">a.n. {s.bank.accountName || '-'}</span></p>}
              {e.method === 'qris' && s.qris.merchantName && <p className="text-center text-xs font-semibold">{s.qris.merchantName}</p>}
              <MoneyInput aria-label={`Jumlah ${METHOD_LABEL[e.method]}`} value={e.value} onChange={(value) => patch(e.key, { value, confirmed: false })} className="[&_input]:bg-white" />
              <Button variant={e.confirmed ? 'primary' : 'white'} className="h-10 text-sm" icon={e.confirmed ? <Check size={16} /> : undefined} onClick={() => patch(e.key, { confirmed: !e.confirmed })}>
                {e.confirmed ? 'Diterima' : 'Konfirmasi Diterima'}
              </Button>
            </div>}
            {e.method === 'kasbon' && <div className="mt-2 grid gap-2">
              {d.customerId ? <p className="text-sm font-medium">Sisa tagihan masuk piutang <b>{customer?.name}</b>. Piutang saat ini {formatRp(debt)}{customer?.kasbonLimit != null && `, limit ${formatRp(customer.kasbonLimit)}`}.</p>
                : <div className="rounded-input bg-white"><CustomerInput value={d.customerName} onChange={(customerName) => setD({ ...d, customerName, customerId: undefined })} onPick={(c) => setD({ ...d, customerId: c.id, customerName: c.name, phone: d.phone ?? c.phone })} /></div>}
              {kasbonNoCustomer && <p role="alert" className="rounded-input bg-danger-400/25 px-3 py-1.5 text-xs font-semibold">Kasbon butuh pelanggan terdaftar. Pilih dari daftar.</p>}
              {overLimit && <p role="alert" className="rounded-input bg-danger-400/25 px-3 py-1.5 text-xs font-semibold">Melebihi limit kasbon pelanggan ini.</p>}
            </div>}
          </div>
        ))}

        {memberOk && <div className="flex items-center gap-3 rounded-card bg-accent-300 p-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">Tukar Poin</p>
            <p className="text-xs font-medium text-ink-600">Saldo {balance} poin · 1 poin = {formatRp(s.loyalty.pointValue)}{balance < s.loyalty.minRedeem && ` · minimal ${s.loyalty.minRedeem}`}</p>
          </div>
          {usePoints && <Input aria-label="Poin ditukar" type="number" min={0} max={maxPts} className="w-20 bg-white" value={pts} onChange={(e) => setPts(Math.max(0, Math.min(maxPts, +e.target.value)))} />}
          <Toggle label="Tukar Poin" disabled={maxPts <= 0} checked={usePoints} onChange={(v) => { setUsePoints(v); setPts(maxPts); }} />
        </div>}

        <div className="grid gap-1 rounded-card bg-gray-100 p-3 text-sm font-semibold">
          {redeem > 0 && <div className="flex justify-between"><span>Potongan poin</span><span className="tnum">-{formatRp(redeem * s.loyalty.pointValue)}</span></div>}
          <div className="flex justify-between"><span>Dibayar</span><span className="tnum">{formatRp(r.paid)}</span></div>
          <div className="flex justify-between"><span>Kurang</span><span className="tnum">{formatRp(r.remaining)}</span></div>
          <div className="flex justify-between text-base font-bold"><span>Kembalian</span><span className="tnum">{formatRp(r.change)}</span></div>
        </div>
      </div>
    </Dialog>
  );
}
