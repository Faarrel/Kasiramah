import { useLiveQuery } from 'dexie-react-hooks';
import { Boxes, Download, Package, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Page } from '../../components/layout/Page';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { confirm } from '../../components/ui/Confirm';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Field';
import { IconButton } from '../../components/ui/IconButton';
import { PillTabs } from '../../components/ui/PillTabs';
import { Skeleton } from '../../components/ui/Skeleton';
import { Thumb } from '../../components/ui/Thumb';
import { Toggle } from '../../components/ui/Toggle';
import { toast, toastError } from '../../components/ui/Toast';
import { db } from '../../db/schema';
import { useModule, useTerms } from '../../hooks/useSettings';
import { uid } from '../../lib/id';
import { exportCsv, parseProductCsv, productsToRows } from '../../services/export';
import { formatQty, formatRp } from '../../services/money';
import { useCan } from '../../store/session';
import type { Product } from '../../types';
import { CategoryTab } from './CategoryTab';
import { ProductForm } from './ProductForm';
import { StockDialog } from './StockDialog';

export const isLow = (p: Product) => p.trackStock && p.stock <= p.minStock;

export function ProdukPage() {
  const t = useTerms();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'kategori' ? 'kategori' : 'produk';
  const products = useLiveQuery(() => db.products.orderBy('name').toArray(), []);
  const cats = useLiveQuery(() => db.categories.orderBy('sortOrder').toArray(), []);
  const stockOn = useModule('stock');
  const canEdit = useCan('editProduct'), canDelete = useCan('deleteProduct'), canCost = useCan('viewProfit');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [low, setLow] = useState(false);
  const [edit, setEdit] = useState<Product | 'new'>();
  const [stockFor, setStockFor] = useState<string>();
  const n = q.trim().toLowerCase();
  const list = products?.filter((p) => (!cat || p.categoryId === cat) && (!low || isLow(p)) && (!n || p.name.toLowerCase().includes(n) || p.sku?.toLowerCase().includes(n) || p.barcode?.includes(n)));

  const doImport = async (file: File) => {
    try {
      const rows = await parseProductCsv(file);
      let added = 0, updated = 0;
      await db.transaction('rw', db.products, db.categories, async () => {
        const all = await db.products.toArray();
        const cs = await db.categories.toArray();
        for (const r of rows) {
          let c = cs.find((x) => x.name.toLowerCase() === (r.kategori || 'Umum').toLowerCase());
          if (!c) { c = { id: uid(), name: r.kategori || 'Umum', sortOrder: cs.length }; cs.push(c); await db.categories.add(c); }
          const hit = all.find((p) => (r.sku && p.sku === r.sku) || (r.barcode && p.barcode === r.barcode) || p.name.toLowerCase() === r.nama!.toLowerCase());
          const num = (v?: string) => Number((v ?? '').replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.')) || 0;
          const data = { name: r.nama!, categoryId: c.id, price: Math.round(num(r.harga)), costPrice: Math.round(num(r.modal)), sku: r.sku || undefined, barcode: r.barcode || undefined, unit: r.satuan || 'pcs',
            trackStock: r.lacak_stok === '1', minStock: num(r.stok_minimum), allowDecimal: r.desimal === '1', active: r.aktif !== '0' };
          if (hit) { await db.products.update(hit.id, data); updated++; }
          else { await db.products.add({ ...data, id: uid(), favorite: false, stock: num(r.stok), optionGroups: [] }); added++; }
        }
      });
      toast(`${added} ditambah, ${updated} diperbarui`);
    } catch (e) { toastError(e); }
  };

  return (
    <Page title={t.item} tabs={<PillTabs label="Tab" value={tab} onChange={(k) => setParams(k === 'kategori' ? { tab: k } : {})} items={[{ key: 'produk', label: t.item }, { key: 'kategori', label: 'Kategori' }]} />}
      actions={tab === 'produk' && canEdit && <>
        <label title="Import CSV" className="press flex h-10 cursor-pointer items-center gap-2 rounded-pill border border-line bg-white px-4 text-sm font-semibold max-md:px-3"><Upload size={16} /><span className="max-md:sr-only">Import CSV</span>
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) doImport(f); e.target.value = ''; }} /></label>
        <Button variant="glass" title="Export CSV" className="max-md:px-3" icon={<Download size={16} />} onClick={() => exportCsv(productsToRows(products ?? [], cats ?? []), `produk-${new Date().toISOString().slice(0, 10)}.csv`)}><span className="max-md:sr-only">Export CSV</span></Button>
        <Button className="h-10 rounded-pill text-sm" icon={<Plus size={16} />} onClick={() => setEdit('new')}>Tambah</Button>
      </>}>
      {tab === 'kategori' ? <CategoryTab /> : <>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <label className="flex h-10 min-w-48 flex-1 items-center gap-2 rounded-pill border border-line bg-white px-4">
            <Search size={16} className="text-ink-500" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Cari ${t.lower}, SKU, barcode`} aria-label={`Cari ${t.lower}`} className="h-full flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-ink-500" />
          </label>
          <Select aria-label="Kategori" className="h-10 w-auto rounded-pill bg-white" value={cat} onChange={(v) => setCat(v)}>
            <option value="">Semua kategori</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          {stockOn && <label className="flex h-10 items-center gap-2 rounded-pill border border-line bg-white px-3 text-sm font-semibold"><Toggle label="Stok menipis" checked={low} onChange={setLow} />Stok menipis</label>}
        </div>
        {!list ? <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-20" />)}</div>
          : !list.length ? <EmptyState icon={<Package size={22} />} title={t.notFound} action={canEdit && <Button className="h-10 text-sm" onClick={() => setEdit('new')}>Tambah {t.item}</Button>} />
          : <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {list.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-card border border-line bg-white p-2 pr-3">
                <Thumb name={p.name} photo={p.photo} size={56} className="max-[359px]:hidden" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold">{p.name}</p>
                  <p className="truncate text-xs font-medium text-ink-500">{cats?.find((c) => c.id === p.categoryId)?.name}{p.sku && ` · ${p.sku}`}{canCost && p.costPrice ? ` · Modal ${formatRp(p.costPrice)}` : ''}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="tnum text-sm font-bold">{formatRp(p.price)}</span>
                    {stockOn && <span className="text-xs font-medium text-ink-500">Stok: {p.trackStock ? formatQty(p.stock, p.unit) : '∞'}</span>}
                    {stockOn && isLow(p) && <Chip tone="danger" small>{p.stock <= 0 ? 'Habis' : 'Menipis'}</Chip>}
                    {!p.active && <Chip tone="done" small>Nonaktif</Chip>}
                  </div>
                </div>
                <div className="flex shrink-0 gap-1.5">
                {stockOn && p.trackStock && <IconButton label={`Stok ${p.name}`} tone="gray" size={36} onClick={() => setStockFor(p.id)}><Boxes size={16} /></IconButton>}
                {canEdit && <IconButton label={`Ubah ${p.name}`} tone="gray" size={36} onClick={() => setEdit(p)}><Pencil size={16} /></IconButton>}
                {canDelete && <IconButton label={`Hapus ${p.name}`} tone="gray" size={36} onClick={async () => { if (await confirm({ title: `Hapus ${p.name}?`, message: 'Riwayat transaksi tetap tersimpan.', danger: true, confirmLabel: 'Hapus' })) await db.products.delete(p.id); }}><Trash2 size={16} /></IconButton>}
                </div>
              </li>
            ))}
          </ul>}
      </>}
      <ProductForm product={edit} onClose={() => setEdit(undefined)} />
      <StockDialog product={products?.find((p) => p.id === stockFor)} onClose={() => setStockFor(undefined)} />
    </Page>
  );
}
