import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Field';
import { IconButton } from '../../components/ui/IconButton';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { Toggle } from '../../components/ui/Toggle';
import { uid } from '../../lib/id';
import type { OptionGroup } from '../../types';

export function OptionGroupEditor({ value, onChange, title }: { value: OptionGroup[]; onChange: (g: OptionGroup[]) => void; title: string }) {
  const set = (i: number, g: Partial<OptionGroup>) => onChange(value.map((x, j) => (j === i ? { ...x, ...g } : x)));
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between"><p className="text-sm font-bold">{title}</p>
        <Button variant="outline" icon={<Plus size={14} />} onClick={() => onChange([...value, { id: uid(), name: '', type: 'single', required: false, options: [{ id: uid(), name: '', priceDelta: 0 }] }])}>Grup</Button></div>
      {value.map((g, i) => (
        <div key={g.id} className="grid gap-2 rounded-card bg-gray-100 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <Input aria-label="Nama grup" placeholder="Nama grup, mis. Ukuran" className="min-w-40 flex-1 bg-white" value={g.name} onChange={(e) => set(i, { name: e.target.value })} />
            <Select aria-label="Jenis pilihan" className="w-auto bg-white" value={g.type} onChange={(v) => set(i, { type: v as OptionGroup['type'] })}>
              <option value="single">Pilih 1</option><option value="multiple">Pilih banyak</option>
            </Select>
            <label className="flex items-center gap-2 text-xs font-semibold"><Toggle label="Wajib" checked={g.required} onChange={(required) => set(i, { required })} />Wajib</label>
            <IconButton label="Hapus grup" tone="white" size={36} onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 size={14} /></IconButton>
          </div>
          {g.options.map((o, k) => (
            <div key={o.id} className="flex items-center gap-2">
              <Input aria-label="Nama opsi" placeholder="Nama opsi" className="flex-1 bg-white" value={o.name} onChange={(e) => set(i, { options: g.options.map((x, j) => (j === k ? { ...x, name: e.target.value } : x)) })} />
              <MoneyInput aria-label="Tambahan harga" allowNegative className="w-36 [&_input]:bg-white" value={o.priceDelta} onChange={(priceDelta) => set(i, { options: g.options.map((x, j) => (j === k ? { ...x, priceDelta } : x)) })} />
              <IconButton label="Hapus opsi" tone="white" size={36} disabled={g.options.length === 1} onClick={() => set(i, { options: g.options.filter((_, j) => j !== k) })}><Trash2 size={14} /></IconButton>
            </div>
          ))}
          <button type="button" className="justify-self-start text-xs font-semibold underline" onClick={() => set(i, { options: [...g.options, { id: uid(), name: '', priceDelta: 0 }] })}>+ Tambah opsi</button>
        </div>
      ))}
    </div>
  );
}
