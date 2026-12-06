import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Field, Input, Select } from '../../components/ui/Field';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { Toggle } from '../../components/ui/Toggle';
import { db } from '../../db/schema';
import { useModule, useTerms } from '../../hooks/useSettings';
import { uid } from '../../lib/id';
import type { Product } from '../../types';

/** Owner-only quick add: creates the product and returns it so the caller adds one to the cart. */
export function QuickAddDialog({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (o: boolean) => void; onCreated: (p: Product) => void }) {
  const cats = useLiveQuery(() => db.categories.orderBy('sortOrder').toArray(), []);
  const stockOn = useModule('stock');
  const t = useTerms();
  const [f, setF] = useState({ name: '', categoryId: '', price: 0, costPrice: 0, trackStock: false, stock: 0 });
  const save = async () => {
    const p: Product = { id: uid(), name: f.name.trim(), categoryId: f.categoryId || cats![0].id, price: f.price, costPrice: f.costPrice, unit: 'pcs', favorite: false, active: true, trackStock: stockOn && f.trackStock, stock: f.stock, minStock: 0, allowDecimal: false, optionGroups: [] };
    await db.products.add(p);
    setF({ name: '', categoryId: '', price: 0, costPrice: 0, trackStock: false, stock: 0 });
    onCreated(p);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={`Tambah ${t.item} Cepat`} width={440}
      footer={<Button block disabled={!f.name.trim() || f.price <= 0 || !cats?.length} onClick={save}>Simpan dan Tambah ke Keranjang</Button>}>
      <div className="grid gap-3">
        <Field label="Nama" required><Input autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Kategori" required><Select value={f.categoryId} onChange={(v) => setF({ ...f, categoryId: v })}>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Harga jual" required><MoneyInput value={f.price} onChange={(price) => setF({ ...f, price })} /></Field>
          <Field label="Harga modal"><MoneyInput value={f.costPrice} onChange={(costPrice) => setF({ ...f, costPrice })} /></Field>
        </div>
        {stockOn && <div className="flex items-center gap-3">
          <Toggle label="Lacak stok" checked={f.trackStock} onChange={(trackStock) => setF({ ...f, trackStock })} /><span className="text-sm font-semibold">Lacak stok</span>
          {f.trackStock && <Input aria-label="Stok" type="number" min={0} className="ml-auto w-28" value={f.stock} onChange={(e) => setF({ ...f, stock: +e.target.value })} />}
        </div>}
      </div>
    </Dialog>
  );
}
