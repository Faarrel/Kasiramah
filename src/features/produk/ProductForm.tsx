import { useLiveQuery } from 'dexie-react-hooks';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Field, Input, Select } from '../../components/ui/Field';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { Thumb } from '../../components/ui/Thumb';
import { Toggle } from '../../components/ui/Toggle';
import { toast, toastError } from '../../components/ui/Toast';
import { db } from '../../db/schema';
import { useModule, useTerms } from '../../hooks/useSettings';
import { uid } from '../../lib/id';
import { shrinkImage } from '../../lib/image';
import { useCan } from '../../store/session';
import type { Product } from '../../types';
import { OptionGroupEditor } from './OptionGroupEditor';

const UNITS = ['pcs', 'porsi', 'gelas', 'botol', 'bungkus', 'kali'];
const WEIGHT_UNITS = ['kg', 'gram', 'liter', 'meter'];

const blank = (): Product => ({ id: uid(), name: '', categoryId: '', price: 0, costPrice: 0, unit: 'pcs', favorite: false, active: true, trackStock: false, stock: 0, minStock: 0, allowDecimal: false, optionGroups: [] });

export function ProductForm({ product, onClose }: { product?: Product | 'new'; onClose: () => void }) {
  const cats = useLiveQuery(() => db.categories.orderBy('sortOrder').toArray(), []);
  const t = useTerms();
  const stockOn = useModule('stock'), barcodeOn = useModule('barcode'), weightOn = useModule('weight'), optionsOn = useModule('options');
  const canCost = useCan('editCost');
  const isNew = product === 'new';
  const [p, setP] = useState<Product>(blank());
  useEffect(() => { if (product) setP(product === 'new' ? blank() : { ...product }); }, [product]);
  const set = (patch: Partial<Product>) => setP({ ...p, ...patch });
  const err = !p.name.trim() ? 'Nama wajib diisi'
    : cats && !cats.length ? 'Buat kategori dulu di tab Kategori'
    : !cats?.some((c) => c.id === p.categoryId) ? 'Pilih kategori'
    : p.price <= 0 ? 'Harga jual wajib diisi'
    : p.optionGroups.some((g) => !g.name.trim() || g.options.some((o) => !o.name.trim())) ? 'Lengkapi nama grup dan opsi' : '';

  const save = async () => {
    try {
      const final = { ...p, name: p.name.trim() };
      if (isNew) {
        await db.products.add(final);
        if (stockOn && final.trackStock && final.stock) await db.stockMovements.add({ id: uid(), productId: final.id, type: 'restock', qty: final.stock, note: 'Stok awal', userId: '', createdAt: new Date().toISOString() });
      } else {
        // Stock changes go through the stock dialog so they are logged.
        const { stock: _s, ...rest } = final;
        await db.products.update(final.id, rest);
      }
      toast(`${t.item} disimpan`); onClose();
    } catch (e) { toastError(e); }
  };

  return (
    <Dialog open={!!product} onOpenChange={(o) => !o && onClose()} title={isNew ? `Tambah ${t.item}` : `Ubah ${t.item}`} width={620}
      footer={<>{err && <span role="status" className="self-center rounded-input bg-danger-400/25 px-3 py-1.5 text-xs font-semibold">{err}</span>}<Button className="ml-auto" disabled={!!err} onClick={save}>Simpan</Button></>}>
      <div className="grid gap-3">
        <div className="flex items-center gap-3">
          <Thumb name={p.name || '?'} photo={p.photo} size={80} />
          <label className="press flex h-10 cursor-pointer items-center gap-2 rounded-pill bg-gray-100 px-4 text-sm font-semibold">
            <ImagePlus size={16} />Foto
            <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) set({ photo: await shrinkImage(f) }); }} />
          </label>
          {p.photo && <Button variant="ghost" icon={<Trash2 size={14} />} onClick={() => set({ photo: undefined })}>Hapus foto</Button>}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Nama" required><Input value={p.name} onChange={(e) => set({ name: e.target.value })} /></Field>
          <Field label="Kategori" required><Select placeholder="Pilih kategori" value={p.categoryId} onChange={(v) => set({ categoryId: v })}>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          <Field label="Harga jual" required><MoneyInput value={p.price} onChange={(price) => set({ price })} /></Field>
          {canCost && <Field label="Harga modal"><MoneyInput value={p.costPrice ?? 0} onChange={(costPrice) => set({ costPrice })} /></Field>}
          <Field label="SKU (opsional)" hint="Kode buatan toko sendiri untuk mencari produk di kasir."><Input placeholder="Contoh: KOPI-001" value={p.sku ?? ''} onChange={(e) => set({ sku: e.target.value || undefined })} /></Field>
          {barcodeOn && <Field label="Barcode (opsional)" hint="Klik kolom ini lalu scan kemasan, atau ketik angka di bawah garis barcode."><Input inputMode="numeric" placeholder="Scan atau ketik angkanya" value={p.barcode ?? ''} onChange={(e) => set({ barcode: e.target.value || undefined })} /></Field>}
          <Field label="Satuan" required><Select value={p.unit} onChange={(v) => set({ unit: v })}>{[...UNITS, ...(weightOn ? WEIGHT_UNITS : [])].map((u) => <option key={u}>{u}</option>)}</Select></Field>
        </div>
        <div className="grid gap-2 rounded-card bg-gray-100 p-3">
          <label className="flex items-center justify-between text-sm font-semibold">Aktif (tampil di kasir)<Toggle label="Aktif" checked={p.active} onChange={(active) => set({ active })} /></label>
          <label className="flex items-center justify-between text-sm font-semibold">Favorit<Toggle label="Favorit" checked={p.favorite} onChange={(favorite) => set({ favorite })} /></label>
          {weightOn && <label className="flex items-center justify-between text-sm font-semibold">Jual per satuan desimal<Toggle label="Jual per satuan desimal" checked={p.allowDecimal} onChange={(allowDecimal) => set({ allowDecimal })} /></label>}
          {stockOn && <label className="flex items-center justify-between text-sm font-semibold">Lacak stok<Toggle label="Lacak stok" checked={p.trackStock} onChange={(trackStock) => set({ trackStock })} /></label>}
          {stockOn && p.trackStock && <div className="grid grid-cols-2 gap-3">
            <Field label={isNew ? 'Stok awal' : 'Stok (ubah lewat Stok)'}><Input type="number" step="any" min={0} disabled={!isNew} className="bg-white" value={p.stock} onChange={(e) => set({ stock: +e.target.value })} /></Field>
            <Field label="Stok minimum"><Input type="number" step="any" min={0} className="bg-white" value={p.minStock} onChange={(e) => set({ minStock: +e.target.value })} /></Field>
          </div>}
        </div>
        {optionsOn && <OptionGroupEditor title={t.option} value={p.optionGroups} onChange={(optionGroups) => set({ optionGroups })} />}
      </div>
    </Dialog>
  );
}
