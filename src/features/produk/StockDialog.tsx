import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { cx } from '../../components/ui/cx';
import { Dialog } from '../../components/ui/Dialog';
import { Field, Input, Select } from '../../components/ui/Field';
import { toast, toastError } from '../../components/ui/Toast';
import { db } from '../../db/schema';
import { uid } from '../../lib/id';
import { formatQty } from '../../services/money';
import { fmtDateTime } from '../../services/receipt';
import { useCurrentUser } from '../../store/session';
import type { Product, StockMovement } from '../../types';

const TYPE_LABEL: Record<StockMovement['type'], string> = { sale: 'Terjual', restock: 'Tambah', adjustment: 'Koreksi', waste: 'Rusak/Terbuang', cancel: 'Batal' };

/** Tambah Stok and Koreksi Stok; every change writes a stock movement. */
export function StockDialog({ product: p, onClose }: { product?: Product; onClose: () => void }) {
  const user = useCurrentUser();
  const [mode, setMode] = useState<'add' | 'fix'>('add');
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState<'adjustment' | 'waste'>('adjustment');
  const [note, setNote] = useState('');
  const moves = useLiveQuery(() => (p ? db.stockMovements.where('productId').equals(p.id).reverse().sortBy('createdAt') : []), [p?.id]);
  if (!p) return null;
  const n = Number(qty.replace(',', '.'));
  const valid = qty !== '' && Number.isFinite(n) && (mode === 'add' ? n > 0 : n >= 0);
  const save = async () => {
    try {
      await db.transaction('rw', db.products, db.stockMovements, async () => {
        const cur = (await db.products.get(p.id))!;
        const delta = mode === 'add' ? n : n - cur.stock;
        await db.products.update(p.id, { stock: Math.round((cur.stock + delta) * 1000) / 1000 });
        await db.stockMovements.add({ id: uid(), productId: p.id, type: mode === 'add' ? 'restock' : reason, qty: delta, note: note || undefined, userId: user?.id ?? '', createdAt: new Date().toISOString() });
      });
      toast('Stok diperbarui'); setQty(''); setNote('');
    } catch (e) { toastError(e); }
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Stok ${p.name}`} description={`Saat ini ${formatQty(p.stock, p.unit)}`} width={480}
      footer={<Button block disabled={!valid} onClick={save}>{mode === 'add' ? 'Tambah Stok' : 'Simpan Koreksi'}</Button>}>
      <div className="grid gap-3">
        <div className="flex gap-1 rounded-pill bg-gray-100 p-1">
          {([['add', 'Tambah Stok'], ['fix', 'Koreksi Stok']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)} className={cx('press h-9 flex-1 rounded-pill text-sm font-semibold', mode === k && 'bg-accent-500 text-on-accent')}>{l}</button>)}
        </div>
        <Field label={mode === 'add' ? 'Jumlah masuk' : 'Stok sebenarnya'} required><Input autoFocus inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
        {mode === 'fix' && <Field label="Alasan"><Select value={reason} onChange={(v) => setReason(v as typeof reason)}><option value="adjustment">Koreksi hitung</option><option value="waste">Rusak / terbuang</option></Select></Field>}
        <Field label="Catatan"><Input value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <div>
          <p className="mb-2 text-sm font-bold">Riwayat</p>
          <ul className="grid gap-1">
            {moves?.slice(0, 20).map((m) => (
              <li key={m.id} className="flex justify-between gap-2 rounded-input bg-gray-100 px-3 py-2 text-xs font-medium">
                <span><b>{TYPE_LABEL[m.type]}</b> {m.note && `· ${m.note}`}<br /><span className="text-ink-500">{fmtDateTime(m.createdAt)}</span></span>
                <span className="tnum font-bold">{m.qty > 0 ? '+' : ''}{formatQty(m.qty)}</span>
              </li>
            ))}
            {moves && !moves.length && <li className="text-xs font-medium text-ink-500">Belum ada pergerakan.</li>}
          </ul>
        </div>
      </div>
    </Dialog>
  );
}
