import { Check, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useBlobUrl } from '../../hooks/useBlobUrl';
import { Button } from '../../components/ui/Button';
import { cx } from '../../components/ui/cx';
import { Dialog } from '../../components/ui/Dialog';
import { IconButton } from '../../components/ui/IconButton';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { toastError } from '../../components/ui/Toast';
import { payOrder, totalsFor, type OrderDraft } from '../../db/repositories/orders';
import { useSettings } from '../../hooks/useSettings';
import { applyPayments, discountName, formatRp, quickCash, type PayEntry } from '../../services/money';
import { METHOD_LABEL } from '../../services/receipt';
import { QrisCode } from './QrisCode';
import type { Order, PayMethod } from '../../types';

interface Entry { key: number; method: PayMethod; value: number; confirmed: boolean }
interface Props { draft: OrderDraft; onClose: () => void; onPaid: (o: Order, change: number) => void }

let k = 0;

export function PaymentDialog({ draft, onClose, onPaid }: Props) {
  const s = useSettings()!;
  const t = totalsFor(draft, s);
  const total = t.total;
  const d = draft;
  // No method is preselected: the cashier picks how the customer pays.
  const [entries, setEntries] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const qrUrl = useBlobUrl(s.qris.image);

  const asPay = (e: Entry): PayEntry[] => (e.method === 'cash' || e.confirmed ? [{ method: e.method, value: e.value }] : []);
  const r = applyPayments(total, entries.flatMap(asPay));
  const ok = entries.length > 0 && r.covered && !busy;

  const methods: PayMethod[] = ['cash', 'qris', 'transfer'];
  const remainingBefore = (key: number) =>
    applyPayments(total, entries.slice(0, entries.findIndex((e) => e.key === key)).flatMap(asPay)).remaining;
  const addMethod = (method: PayMethod) =>
    setEntries((es) => [...es, { key: ++k, method, value: method === 'cash' ? 0 : Math.max(0, r.remaining), confirmed: method === 'cash' }]);
  const rows: [string, number][] = [
    ...(t.lineDiscount > 0 ? [['Diskon item', t.lineDiscount] as [string, number]] : []),
    ...(d.discounts ?? []).map((x, i) => [discountName(x), t.parts[i]] as [string, number]).filter(([, v]) => v > 0),
  ];
  const patch = (key: number, p: Partial<Entry>) => setEntries((es) => es.map((e) => (e.key === key ? { ...e, ...p } : e)));

  const process = async () => {
    setBusy(true);
    try {
      const order = await payOrder(d, s, { payments: r.payments });
      onPaid(order, r.change);
    } catch (e) { toastError(e); setBusy(false); }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Pembayaran" width={520}
      footer={<Button block disabled={!ok} onClick={process}>{busy ? 'Memproses...' : entries.length ? 'Proses Pembayaran' : 'Pilih metode pembayaran dulu'}</Button>}>
      <div className="grid gap-4">
        <div className="rounded-card bg-accent-300 p-4 text-center">
          <p className="text-xs font-semibold text-ink-600">Total</p>
          <p className="tnum text-2xl font-bold">{formatRp(total)}</p>
          {rows.length > 0 && <div className="mt-3 grid gap-1 border-t border-line pt-2 text-left text-xs font-semibold">
            <div className="flex justify-between text-ink-600"><span>Subtotal</span><span className="tnum">{formatRp(t.subtotal)}</span></div>
            {rows.map(([name, v]) => <div key={name} className="flex justify-between text-accent-700"><span>{name}</span><span className="tnum">-{formatRp(v)}</span></div>)}
          </div>}
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-ink-600">{entries.length ? 'Tambah metode (bisa lebih dari satu)' : 'Pilih metode pembayaran'}</p>
          <div className="flex flex-wrap gap-2">
            {methods.map((mt) => <button key={mt} type="button" onClick={() => addMethod(mt)} className={cx('press h-10 rounded-pill px-4 text-sm font-semibold', entries.length ? 'bg-gray-100' : 'border border-line bg-white')}>{METHOD_LABEL[mt]}</button>)}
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
                  <button key={v} type="button" onClick={() => patch(e.key, { value: v })} className={cx('press h-9 rounded-pill px-3 text-xs font-semibold', e.value === v ? 'bg-accent-500 text-on-accent' : 'bg-white')}>{i === 0 ? 'Uang Pas' : formatRp(v)}</button>
                ))}
              </div>
            </div>}
            {(e.method === 'qris' || e.method === 'transfer') && <div className="mt-2 grid gap-2">
              {e.method === 'qris' ? (s.qris.payload && e.value > 0 ? <QrisCode payload={s.qris.payload} amount={e.value} /> : qrUrl ?<img src={qrUrl} alt="Kode QRIS toko" className="mx-auto w-44 rounded-input bg-white p-2" /> : <p className="text-xs font-medium text-ink-600">Gambar QRIS belum diatur di Pengaturan, Kelola QRIS.</p>)
                : <p className="rounded-input border border-line bg-white p-3 text-sm font-semibold">{s.bank.bankName || 'Bank belum diatur'} · {s.bank.accountNo || '-'}<br /><span className="text-xs font-medium text-ink-500">a.n. {s.bank.accountName || '-'}</span></p>}
              {e.method === 'qris' && s.qris.merchantName && <p className="text-center text-xs font-semibold">{s.qris.merchantName}</p>}
              <MoneyInput aria-label={`Jumlah ${METHOD_LABEL[e.method]}`} value={e.value} onChange={(value) => patch(e.key, { value, confirmed: false })} className="[&_input]:bg-white" />
              <Button variant={e.confirmed ? 'primary' : 'white'} className="h-10 text-sm" icon={e.confirmed ? <Check size={16} /> : undefined} onClick={() => patch(e.key, { confirmed: !e.confirmed })}>
                {e.confirmed ? 'Diterima' : 'Konfirmasi Diterima'}
              </Button>
            </div>}
          </div>
        ))}

        <div className="grid gap-1 rounded-card bg-gray-100 p-3 text-sm font-semibold">
          <div className="flex justify-between"><span>Dibayar</span><span className="tnum">{formatRp(r.paid)}</span></div>
          <div className="flex justify-between"><span>Kurang</span><span className="tnum">{formatRp(r.remaining)}</span></div>
          <div className="flex justify-between text-base font-bold"><span>Kembalian</span><span className="tnum">{formatRp(r.change)}</span></div>
        </div>
      </div>
    </Dialog>
  );
}
