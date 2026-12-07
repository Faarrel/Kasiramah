import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { cx } from '../../components/ui/cx';
import { Dialog } from '../../components/ui/Dialog';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { formatRp } from '../../services/money';
import type { LineOption, Product } from '../../types';

interface Props { product?: Product; onClose: () => void; onConfirm: (options: LineOption[], qty: number) => void }

export function OptionDialog({ product: p, onClose, onConfirm }: Props) {
  const [sel, setSel] = useState<Record<string, string[]>>({});
  const [qty, setQty] = useState(1);
  useEffect(() => {
    // Preselect the first option of required single groups.
    setSel(Object.fromEntries((p?.optionGroups ?? []).filter((g) => g.required && g.type === 'single').map((g) => [g.id, [g.options[0]?.id]])));
    setQty(1);
  }, [p]);
  if (!p) return null;
  const chosen: LineOption[] = p.optionGroups.flatMap((g) => g.options.filter((o) => sel[g.id]?.includes(o.id)).map((o) => ({ groupName: g.name, optionName: o.name, priceDelta: o.priceDelta })));
  const missing = p.optionGroups.filter((g) => g.required && !sel[g.id]?.length);
  const unit = p.price + chosen.reduce((a, o) => a + o.priceDelta, 0);
  const toggle = (gid: string, oid: string, single: boolean) => setSel((s) => {
    const cur = s[gid] ?? [];
    return { ...s, [gid]: single ? [oid] : cur.includes(oid) ? cur.filter((x) => x !== oid) : [...cur, oid] };
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={p.name} description={formatRp(p.price)} width={440}
      footer={<>
        <QuantityStepper name={p.name} value={qty} onChange={(v) => setQty(Math.max(1, v))} />
        <Button className="flex-1" disabled={missing.length > 0} onClick={() => onConfirm(chosen, qty)}>Tambah · {formatRp(Math.round(unit * qty))}</Button>
      </>}>
      <div className="grid gap-4">
        {p.optionGroups.map((g) => (
          <fieldset key={g.id}>
            <legend className="mb-2 text-sm font-bold">{g.name} <span className="text-xs font-medium text-ink-500">{g.required ? 'Wajib' : 'Opsional'} · {g.type === 'single' ? 'Pilih 1' : 'Boleh lebih dari 1'}</span></legend>
            <div className="flex flex-wrap gap-2">
              {g.options.map((o) => {
                const on = sel[g.id]?.includes(o.id);
                return (
                  <button key={o.id} type="button" role={g.type === 'single' ? 'radio' : 'checkbox'} aria-checked={!!on} onClick={() => toggle(g.id, o.id, g.type === 'single')}
                    className={cx('press flex h-10 items-center gap-1.5 rounded-pill px-4 text-sm font-semibold', on ? 'bg-accent-500 text-on-accent' : 'bg-gray-100')}>
                    {on && <Check size={14} />}{o.name}{o.priceDelta !== 0 && <span className="text-xs opacity-70">{o.priceDelta > 0 ? '+' : ''}{formatRp(o.priceDelta)}</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
    </Dialog>
  );
}
