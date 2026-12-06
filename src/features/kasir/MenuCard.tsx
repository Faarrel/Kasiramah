import { Plus, Star, X } from 'lucide-react';
import { Chip } from '../../components/ui/Chip';
import { cx } from '../../components/ui/cx';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { Thumb } from '../../components/ui/Thumb';
import { formatQty, formatRp } from '../../services/money';
import type { Product } from '../../types';

interface Props {
  product: Product; categoryName: string; qty: number; optionLabel: string;
  stockOn: boolean; optionsOn: boolean; decimalOn: boolean; canFavorite: boolean;
  onAdd: () => void; onSetQty: (q: number) => void; onRemove: () => void; onToggleFavorite: () => void;
}

export function MenuCard({ product: p, categoryName, qty, optionLabel, stockOn, optionsOn, decimalOn, canFavorite, onAdd, onSetQty, onRemove, onToggleFavorite }: Props) {
  const tracked = stockOn && p.trackStock;
  const soldOut = tracked && p.stock <= 0;
  const atLimit = tracked && qty >= p.stock;
  const groups = optionsOn ? p.optionGroups.length : 0;
  return (
    <div className={cx('relative min-h-[108px] @max-md:min-h-0', soldOut && 'opacity-70')}>
      <div className="menu-card__bg" />
      <div className="relative flex gap-2 p-1.5">
        <div className="relative">
          <Thumb name={p.name} photo={p.photo} className="h-20 w-20 xl:h-24 xl:w-24 @max-md:h-16 @max-md:w-16" />
          <button type="button" disabled={!canFavorite} onClick={onToggleFavorite} aria-label={p.favorite ? `Hapus ${p.name} dari favorit` : `Jadikan ${p.name} favorit`} aria-pressed={p.favorite}
            className="press absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-pill bg-accent-300 text-accent-700 disabled:cursor-default">
            <Star size={13} strokeWidth={2} fill={p.favorite ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="flex min-w-0 flex-1 flex-col py-1 pr-1 @max-md:pr-10">
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate text-xs font-medium text-ink-500">{categoryName}</span>
            <span className="tnum shrink-0 text-sm font-bold">{formatRp(p.price)}</span>
          </div>
          <span className="truncate text-[15px] font-bold" title={p.name}>{p.name}</span>
          {(stockOn || groups > 0) && <div className="mt-0.5 flex items-center gap-1.5">
            {stockOn && <span className="truncate text-xs font-medium text-ink-500">Stok: {p.trackStock ? formatQty(p.stock, p.unit) : '∞'}</span>}
            {groups > 0 && <Chip tone="info" small>{groups} {optionLabel}</Chip>}
            {soldOut && <Chip tone="done" small>Habis</Chip>}
          </div>}
          <div className={cx('mt-auto flex items-center pt-2 pr-10 @max-md:pr-0', qty === 0 && '@max-md:hidden')}>
            <QuantityStepper name={p.name} value={qty} decimal={decimalOn && p.allowDecimal} unit={p.unit} disabledPlus={soldOut || atLimit}
              onChange={(v) => (qty === 0 && v > 0 ? onAdd() : onSetQty(v))} />
          </div>
        </div>
      </div>
      {qty > 0 ? (
        <button type="button" onClick={onRemove} aria-label={`Hapus ${p.name}`} className="press anim-scale-in absolute right-0.5 bottom-0.5 flex h-8 w-8 items-center justify-center rounded-pill border border-gray-200 bg-white">
          <X size={16} strokeWidth={1.75} />
        </button>
      ) : (
        <button type="button" onClick={onAdd} disabled={soldOut} aria-label={`Tambah ${p.name}`} className="press anim-scale-in absolute right-0.5 bottom-0.5 flex h-8 w-8 items-center justify-center rounded-pill bg-accent-500 text-accent-700 disabled:opacity-40">
          <Plus size={18} strokeWidth={2} />
        </button>
      )}
    </div>
  );
}
