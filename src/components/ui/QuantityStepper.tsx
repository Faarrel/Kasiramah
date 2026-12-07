import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { formatQty, parseQty } from '../../services/money';
import { cx } from './cx';

interface Props { value: number; onChange: (v: number) => void; name: string; max?: number; decimal?: boolean; unit?: string; disabledPlus?: boolean }

/** design.md 7.6: gray minus, blue plus, two-digit count. Decimal mode lets the number be typed ("2,5"). */
export function QuantityStepper({ value, onChange, name, decimal, unit, disabledPlus }: Props) {
  const active = value > 0;
  const [editing, setEditing] = useState<string | null>(null);
  const btn = 'press relative flex h-7 w-7 items-center justify-center rounded-pill before:absolute before:-inset-[6px] before:content-[""] disabled:cursor-not-allowed disabled:border-transparent disabled:bg-media disabled:text-ink-400';
  const shown = Number.isInteger(value) && value >= 0 && value < 10 ? `0${value}` : formatQty(value);
  const commit = () => {
    if (editing == null) return;
    const v = parseQty(editing);
    if (!Number.isNaN(v) && v >= 0) onChange(v);
    setEditing(null);
  };
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" className={cx(btn, 'bg-gray-100 text-ink-900')} disabled={!active} aria-label={`Kurangi ${name}`} onClick={() => onChange(Math.max(0, decimal && value % 1 ? Math.floor(value) : value - 1))}>
        <Minus size={14} strokeWidth={2.25} />
      </button>
      {decimal && active ? (
        <input aria-label={`Jumlah ${name}`} inputMode="decimal" className="tnum h-7 w-12 rounded-pill border border-line bg-white text-center text-sm font-bold outline-none"
          value={editing ?? formatQty(value)} onFocus={(e) => { setEditing(formatQty(value)); e.target.select(); }}
          onChange={(e) => setEditing(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} />
      ) : (
        <span aria-live="polite" aria-label={formatQty(value)} className={cx('tnum min-w-7 text-center text-sm', active ? 'font-bold text-ink-900' : 'font-semibold text-ink-400')}>{shown}</span>
      )}
      {decimal && unit && active && <span className="text-xs font-medium text-ink-500">{unit}</span>}
      <button type="button" className={cx(btn, 'bg-accent-400 text-on-accent')} disabled={disabledPlus} aria-label={`Tambah ${name}`} onClick={() => onChange(value + 1)}>
        <Plus size={14} strokeWidth={2.25} />
      </button>
    </div>
  );
}
