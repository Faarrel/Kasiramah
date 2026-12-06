import type { InputHTMLAttributes } from 'react';
import { parseRp } from '../../services/money';
import { cx } from './cx';
import { inputCls } from './Field';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> { value: number; onChange: (v: number) => void; allowNegative?: boolean }

const nf = new Intl.NumberFormat('id-ID');

/** Rupiah input: shows dots while typing, stores an integer. */
export function MoneyInput({ value, onChange, className, allowNegative, ...p }: Props) {
  return (
    <div className={cx('relative', className)}>
      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-ink-500">Rp</span>
      <input inputMode="numeric" className={cx(inputCls, 'w-full pl-9')} value={value ? nf.format(value) : value === 0 && p.placeholder ? '' : nf.format(value)}
        onChange={(e) => { const v = parseRp(e.target.value); onChange(allowNegative ? v : Math.abs(v)); }} {...p} />
    </div>
  );
}
