import { SlidersHorizontal } from 'lucide-react';
import { cx } from '../../components/ui/cx';
import { IconButton } from '../../components/ui/IconButton';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { Popover } from '../../components/ui/Popover';
import { Toggle } from '../../components/ui/Toggle';

export interface MenuFilter { sort: 'name' | 'price' | 'best'; min: number; max: number; favOnly: boolean; inStock: boolean }
export const DEFAULT_FILTER: MenuFilter = { sort: 'name', min: 0, max: 0, favOnly: false, inStock: false };

export function FilterPopover({ value, onChange, stockOn }: { value: MenuFilter; onChange: (f: MenuFilter) => void; stockOn: boolean }) {
  const active = JSON.stringify(value) !== JSON.stringify(DEFAULT_FILTER);
  return (
    <Popover align="end" trigger={<IconButton label="Filter" tone={active ? 'accent' : 'white'}><SlidersHorizontal size={16} strokeWidth={1.75} /></IconButton>}>
      <div className="grid gap-3">
        <div>
          <p className="mb-2 text-xs font-semibold text-ink-600">Urutkan</p>
          <div className="flex gap-1 rounded-pill bg-gray-100 p-1">
            {([['name', 'Nama'], ['price', 'Harga'], ['best', 'Terlaris']] as const).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={value.sort === k} onClick={() => onChange({ ...value, sort: k })}
                className={cx('press h-8 flex-1 rounded-pill text-xs font-semibold', value.sort === k && 'bg-accent-500 text-on-accent')}>{l}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-ink-600">Rentang harga</p>
          <div className="grid grid-cols-2 gap-2">
            <MoneyInput aria-label="Harga minimum" placeholder="Min" value={value.min} onChange={(min) => onChange({ ...value, min })} />
            <MoneyInput aria-label="Harga maksimum" placeholder="Maks" value={value.max} onChange={(max) => onChange({ ...value, max })} />
          </div>
        </div>
        <label className="flex items-center justify-between text-sm font-semibold">Favorit saja<Toggle label="Favorit saja" checked={value.favOnly} onChange={(favOnly) => onChange({ ...value, favOnly })} /></label>
        {stockOn && <label className="flex items-center justify-between text-sm font-semibold">Stok tersedia saja<Toggle label="Stok tersedia saja" checked={value.inStock} onChange={(inStock) => onChange({ ...value, inStock })} /></label>}
        {active && <button type="button" className="text-left text-xs font-semibold underline" onClick={() => onChange(DEFAULT_FILTER)}>Reset filter</button>}
      </div>
    </Popover>
  );
}
