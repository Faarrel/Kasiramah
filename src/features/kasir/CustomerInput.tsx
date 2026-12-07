import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { db } from '../../db/schema';
import type { Customer } from '../../types';

interface Props { value: string; onChange: (name: string) => void; onPick: (c: Customer) => void; className?: string }

/** Name input with autocomplete from customers. */
export function CustomerInput({ value, onChange, onPick, className }: Props) {
  const [focus, setFocus] = useState(false);
  const hits = useLiveQuery(async () => {
    const q = value.trim().toLowerCase();
    if (!q) return [];
    return db.customers.filter((c) => c.name.toLowerCase().includes(q) || !!c.phone?.includes(q)).limit(5).toArray();
  }, [value]);
  const show = focus && !!hits?.length && !(hits.length === 1 && hits[0].name === value);
  return (
    <div className={`relative ${className ?? ''}`}>
      <input value={value} onChange={(e) => onChange(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
        placeholder="Nama Pelanggan" aria-label="Nama Pelanggan" role="combobox" aria-expanded={show} aria-autocomplete="list"
        className="h-11 w-full rounded-[inherit] bg-transparent px-3 text-sm font-medium outline-none placeholder:text-ink-500" />
      {show && <ul role="listbox" className="absolute inset-x-0 top-full z-20 mt-1 rounded-card border border-line bg-white p-1 shadow-pop">
        {hits!.map((c) => (
          <li key={c.id} role="option" aria-selected={false}>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { onPick(c); setFocus(false); }} className="flex w-full items-center justify-between rounded-input px-3 py-2 text-left text-sm font-semibold hover:bg-gray-100">
              {c.name}<span className="text-xs font-medium text-ink-500">{c.phone}</span>
            </button>
          </li>
        ))}
      </ul>}
    </div>
  );
}
