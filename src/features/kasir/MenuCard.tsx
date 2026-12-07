import { Plus, Star } from 'lucide-react';
import { cx } from '../../components/ui/cx';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { Thumb } from '../../components/ui/Thumb';
import { formatQty, formatRp } from '../../services/money';
import type { Product } from '../../types';

interface Props {
  product: Product; categoryName: string; qty: number; optionLabel: string;
  stockOn: boolean; optionsOn: boolean; decimalOn: boolean; canFavorite: boolean;
  onAdd: () => void; onSetQty: (q: number) => void; onToggleFavorite: () => void;
}

/** Image card (design.md 7.2): photo tile with a corner badge, name, muted details, price, and a full-width add button.
 * Once in the cart the button turns into a stepper; stepping down to zero takes it out. */
export function MenuCard({ product: p, categoryName, qty, optionLabel, stockOn, optionsOn, decimalOn, canFavorite, onAdd, onSetQty, onToggleFavorite }: Props) {
  const tracked = stockOn && p.trackStock;
  const soldOut = tracked && p.stock <= 0;
  const atLimit = tracked && qty >= p.stock;
  const groups = optionsOn ? p.optionGroups.length : 0;
  const badge = soldOut ? 'Habis' : stockOn ? `Stok: ${p.trackStock ? formatQty(p.stock, p.unit) : '∞'}` : '';
  return (
    <div className={cx('flex flex-col rounded-card border bg-white p-2 transition-colors', qty > 0 ? 'border-accent-400' : 'border-line')}>
      <div className="relative">
        <Thumb name={p.name} photo={p.photo} className={cx('aspect-[5/4] w-full text-xl', soldOut && 'opacity-50')} />
        {badge && <span className={cx('absolute top-0 left-0 rounded-tl-thumb rounded-br-thumb px-1.5 py-0.5 text-[11px] font-semibold text-white', soldOut ? 'bg-ink-400' : 'bg-ink-900')}>{badge}</span>}
        <button type="button" disabled={!canFavorite} onClick={onToggleFavorite} aria-label={p.favorite ? `Hapus ${p.name} dari favorit` : `Jadikan ${p.name} favorit`} aria-pressed={p.favorite}
          className="press absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-pill bg-white text-ink-900 disabled:cursor-default">
          <Star size={14} strokeWidth={1.75} fill={p.favorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-2 pb-1.5">
        <span className="truncate text-[15px] font-bold" title={p.name}>{p.name}</span>
        <span className="truncate text-xs text-ink-500">{[categoryName, groups > 0 && `${groups} ${optionLabel}`].filter(Boolean).join(' · ')}</span>
        <span className="tnum mt-auto pt-0.5 text-[15px] font-bold">{formatRp(p.price)}</span>
      </div>
      {qty > 0 ? (
        <div className="flex h-9 items-center justify-center">
          <QuantityStepper name={p.name} value={qty} decimal={decimalOn && p.allowDecimal} unit={p.unit} disabledPlus={soldOut || atLimit} onChange={onSetQty} />
        </div>
      ) : (
        <button type="button" onClick={onAdd} disabled={soldOut} aria-label={`Tambah ${p.name}`}
          className="press flex h-9 w-full items-center justify-center gap-1 rounded-pill bg-gray-100 text-sm font-semibold hover:bg-gray-200 disabled:cursor-not-allowed disabled:text-ink-400">
          <Plus size={14} strokeWidth={1.75} />Tambah
        </button>
      )}
    </div>
  );
}
