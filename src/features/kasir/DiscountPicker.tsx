import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { cx } from '../../components/ui/cx';
import { Input } from '../../components/ui/Field';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { db } from '../../db/schema';
import { formatRp } from '../../services/money';
import type { Discount } from '../../types';

export const discountLabel = (d: Discount) => (d.type === 'percent' ? `Diskon ${d.value}%` : `Diskon ${formatRp(d.value)}`);

/** Presets plus a custom percent or nominal value. */
export function DiscountPicker({ value, onSave }: { value?: Discount; onSave: (d?: Discount) => void }) {
  const presets = useLiveQuery(() => db.discounts.filter((d) => d.active).toArray(), []);
  const [type, setType] = useState<Discount['type']>(value?.type ?? 'percent');
  const [v, setV] = useState(value?.value ?? 0);
  return (
    <div className="grid gap-3">
      {!!presets?.length && <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button key={p.id} type="button" onClick={() => onSave({ type: p.type, value: p.value, label: p.name })} className="press h-8 rounded-pill bg-accent-300 px-3 text-xs font-semibold text-accent-700">{p.name}</button>
        ))}
      </div>}
      <div className="flex gap-1 rounded-pill bg-gray-100 p-1">
        {([['percent', 'Persen'], ['amount', 'Nominal']] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={type === k} onClick={() => { setType(k); setV(0); }} className={cx('press h-8 flex-1 rounded-pill text-xs font-semibold', type === k && 'bg-ink-900 text-white')}>{l}</button>
        ))}
      </div>
      {type === 'percent'
        ? <Input aria-label="Persen diskon" type="number" min={0} max={100} value={v || ''} placeholder="0" onChange={(e) => setV(Math.min(100, Math.max(0, +e.target.value)))} />
        : <MoneyInput aria-label="Nominal diskon" value={v} onChange={setV} />}
      <div className="flex gap-2">
        {value && <Button variant="white" className="h-10 flex-1 bg-gray-100 text-sm" onClick={() => onSave(undefined)}>Hapus</Button>}
        <Button className="h-10 flex-1 text-sm" disabled={v <= 0} onClick={() => onSave({ type, value: v })}>Simpan</Button>
      </div>
    </div>
  );
}
