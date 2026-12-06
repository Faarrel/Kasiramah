import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, ScanBarcode, Search, UtensilsCrossed } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { EmptyState } from '../../components/ui/EmptyState';
import { IconButton } from '../../components/ui/IconButton';
import { PillTabs } from '../../components/ui/PillTabs';
import { Skeleton } from '../../components/ui/Skeleton';
import { toast } from '../../components/ui/Toast';
import { db } from '../../db/schema';
import { useModule, useTerms } from '../../hooks/useSettings';
import { productQty, useCart } from '../../store/cart';
import { useCan } from '../../store/session';
import type { LineOption, Product } from '../../types';
import { BarcodeScanDialog, canScanCamera } from './BarcodeScanDialog';
import { DEFAULT_FILTER, FilterPopover, type MenuFilter } from './FilterPopover';
import { MenuCard } from './MenuCard';
import { OptionDialog } from './OptionDialog';
import { QuickAddDialog } from './QuickAddDialog';

export function MenuSection() {
  const t = useTerms();
  const products = useLiveQuery(() => db.products.filter((p) => p.active).toArray(), []);
  const cats = useLiveQuery(() => db.categories.orderBy('sortOrder').toArray(), []);
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<MenuFilter>(DEFAULT_FILTER);
  const [optFor, setOptFor] = useState<Product>();
  const [quick, setQuick] = useState(false);
  const [scan, setScan] = useState(false);
  const stockOn = useModule('stock'), optionsOn = useModule('options'), barcodeOn = useModule('barcode'), decimalOn = useModule('weight');
  const canQuick = useCan('quickAddProduct'), canFav = useCan('toggleFavorite');
  const lines = useCart((s) => s.lines);
  const cart = useCart.getState;

  const add = useCallback((p: Product) => {
    if (optionsOn && p.optionGroups.length) setOptFor(p);
    else cart().add(p);
  }, [optionsOn, cart]);

  const matches = useCallback((p: Product, s: string) => {
    const n = s.toLowerCase();
    return p.name.toLowerCase().includes(n) || (!!p.sku && p.sku.toLowerCase().includes(n)) || (barcodeOn && !!p.barcode && p.barcode.includes(n));
  }, [barcodeOn]);

  const list = useMemo(() => {
    if (!products) return undefined;
    let r = products.filter((p) => (cat === 'all' || p.categoryId === cat) && (!q || matches(p, q)));
    if (filter.favOnly) r = r.filter((p) => p.favorite);
    if (filter.inStock && stockOn) r = r.filter((p) => !p.trackStock || p.stock > 0);
    if (filter.min) r = r.filter((p) => p.price >= filter.min);
    if (filter.max) r = r.filter((p) => p.price <= filter.max);
    const by = { name: (a: Product, b: Product) => a.name.localeCompare(b.name), price: (a: Product, b: Product) => a.price - b.price, best: (a: Product, b: Product) => (b.soldCount ?? 0) - (a.soldCount ?? 0) }[filter.sort];
    return r.sort((a, b) => (cat === 'all' && filter.sort === 'name' ? Number(b.favorite) - Number(a.favorite) : 0) || by(a, b));
  }, [products, cat, q, filter, stockOn, matches]);

  /** Enter in the search box (keyboard-style barcode scanners end with Enter). */
  const onCode = useCallback((code: string) => {
    const c = code.trim();
    if (!c || !products) return;
    const exact = products.find((p) => (barcodeOn && p.barcode === c) || p.sku === c);
    const hits = products.filter((p) => matches(p, c));
    const hit = exact ?? (hits.length === 1 ? hits[0] : undefined);
    if (hit) { add(hit); setQ(''); toast(`${hit.name} ditambahkan`); } else if (!hits.length) toast(t.notFound, 'error');
  }, [products, barcodeOn, matches, add, t.notFound]);

  const tabs = [{ key: 'all', label: 'Semua', count: products?.length ?? 0 }, ...(cats ?? []).map((c) => ({ key: c.id, label: c.name, count: products?.filter((p) => p.categoryId === c.id).length ?? 0 }))];

  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pt-4 md:px-6 md:pt-5">
      <div className="flex min-h-12 flex-wrap items-center gap-2 max-md:min-h-0">
        <h2 className="mr-1 text-lg font-bold max-md:sr-only short:sr-only">{t.pick}</h2>
        <PillTabs label="Kategori" items={tabs} value={cat} onChange={setCat} className="min-w-0 flex-1 basis-60" />
      </div>
      <div className="mt-2 flex items-center gap-2">
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-pill bg-white px-4">
          <Search size={16} strokeWidth={1.75} className="shrink-0 text-ink-500" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { onCode(q); e.currentTarget.select(); } }}
            placeholder={t.search(barcodeOn)} aria-label={t.search(barcodeOn)} className="h-full min-w-0 flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-ink-500" />
        </label>
        <FilterPopover value={filter} onChange={setFilter} stockOn={stockOn} />
        {canQuick && <IconButton label={`Tambah ${t.lower} cepat`} tone="white" onClick={() => setQuick(true)}><Plus size={18} strokeWidth={1.75} /></IconButton>}
        {barcodeOn && <IconButton label="Scan barcode dengan kamera" tone="black" onClick={() => (canScanCamera() ? setScan(true) : toast('Scan kamera tidak didukung browser ini. Scanner USB/Bluetooth tetap bisa dipakai di kolom cari.', 'error'))}><ScanBarcode size={18} strokeWidth={1.75} /></IconButton>}
      </div>
      <div className="@container scroll-thin -mr-2 mt-3 max-md:mt-2 min-h-0 flex-1 overflow-y-auto pr-2 pb-20 md:pb-3">
        {!list ? (
          <div className="grid grid-cols-1 gap-2 @md:grid-cols-2 @md:gap-3 @2xl:grid-cols-3 @5xl:grid-cols-4">{Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className="h-[108px]" />)}</div>
        ) : !list.length ? (
          <EmptyState icon={<UtensilsCrossed size={22} />} title={t.notFound} text={products?.length ? 'Coba kata kunci atau filter lain.' : `Belum ada ${t.lower}. Tambahkan di halaman ${t.item}.`} />
        ) : (
          <div className="grid grid-cols-1 gap-2 @md:grid-cols-2 @md:gap-3 @2xl:grid-cols-3 @5xl:grid-cols-4">
            {list.map((p) => (
              <MenuCard key={p.id} product={p} categoryName={cats?.find((c) => c.id === p.categoryId)?.name ?? ''} qty={productQty(lines, p.id)} optionLabel={t.option}
                stockOn={stockOn} optionsOn={optionsOn} decimalOn={decimalOn} canFavorite={canFav}
                onAdd={() => add(p)} onSetQty={(v) => cart().setProductQty(p.id, v)} onRemove={() => cart().removeProduct(p.id)}
                onToggleFavorite={() => db.products.update(p.id, { favorite: !p.favorite })} />
            ))}
          </div>
        )}
      </div>
      <OptionDialog product={optFor} onClose={() => setOptFor(undefined)} onConfirm={(opts: LineOption[], qty) => { cart().add(optFor!, opts, qty); setOptFor(undefined); }} />
      <QuickAddDialog open={quick} onOpenChange={setQuick} onCreated={(p) => cart().add(p)} />
      <BarcodeScanDialog open={scan} onOpenChange={setScan} onCode={onCode} />
    </div>
  );
}
