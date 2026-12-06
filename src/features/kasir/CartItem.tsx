import { X } from 'lucide-react';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { formatRp, lineNet } from '../../services/money';
import type { OrderLine } from '../../types';
import { LineDiscountChip, LineNoteChip } from './LineChips';

interface Props { line: OrderLine; decimal: boolean; maxQty?: number; onQty: (q: number) => void; onRemove: () => void; onPatch: (p: Partial<OrderLine>) => void }

export function CartItem({ line: l, decimal, maxQty, onQty, onRemove, onPatch }: Props) {
  return (
    <li className="anim-slide-in rounded-card bg-white p-3">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{l.name}</p>
          {l.options.length > 0 && <p className="truncate text-xs font-medium text-ink-500">{l.options.map((o) => o.optionName).join(', ')}</p>}
        </div>
        <button type="button" onClick={onRemove} aria-label={`Hapus ${l.name}`} className="press relative flex h-6 w-6 shrink-0 items-center justify-center rounded-pill bg-gray-100 before:absolute before:-inset-2 before:content-['']"><X size={12} /></button>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <QuantityStepper name={l.name} value={l.quantity} onChange={onQty} decimal={decimal} unit={l.unit} disabledPlus={maxQty != null && l.quantity >= maxQty} />
        <span className="tnum ml-auto flex h-8 w-[45%] items-center justify-center rounded-[10px] bg-info-100 text-sm font-bold">{formatRp(lineNet(l))}</span>
      </div>
      <div className="mt-2 flex gap-2">
        <LineNoteChip note={l.note} onSave={(note) => onPatch({ note })} />
        <LineDiscountChip discount={l.discount} onSave={(discount) => onPatch({ discount })} />
      </div>
    </li>
  );
}
