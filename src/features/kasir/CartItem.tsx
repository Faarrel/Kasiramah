import { Trash2 } from 'lucide-react';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { Thumb } from '../../components/ui/Thumb';
import { formatRp, lineNet } from '../../services/money';
import type { OrderLine } from '../../types';
import { LineNoteChip } from './LineChips';

interface Props { line: OrderLine; photo?: Blob; decimal: boolean; maxQty?: number; onQty: (q: number) => void; onRemove: () => void; onPatch: (p: Partial<OrderLine>) => void }

/** Line item card (design.md 7.5): photo left; name with delete top-right, chips, then stepper bottom-left and total.
 * Delete and the stepper sit on different rows and corners so they are not mis-tapped. */
export function CartItem({ line: l, photo, decimal, maxQty, onQty, onRemove, onPatch }: Props) {
  return (
    <li className="anim-slide-in flex gap-3 rounded-card border border-line bg-white p-2.5">
      <Thumb name={l.name} photo={photo} className="w-[76px] self-stretch rounded-[10px] text-sm @max-[18rem]:hidden" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <p className="min-w-0 flex-1 truncate pt-1 text-[15px] font-bold">{l.name}</p>
          <button type="button" onClick={onRemove} aria-label={`Hapus ${l.name}`} className="press flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-danger-400 text-on-accent"><Trash2 size={15} strokeWidth={1.75} /></button>
        </div>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {l.options.map((o) => <span key={o.groupName + o.optionName} className="flex h-6 items-center rounded-pill bg-gray-100 px-2.5 text-xs font-medium text-ink-600">{o.optionName}</span>)}
          <LineNoteChip note={l.note} onSave={(note) => onPatch({ note })} />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <QuantityStepper name={l.name} value={l.quantity} onChange={onQty} decimal={decimal} unit={l.unit} disabledPlus={maxQty != null && l.quantity >= maxQty} />
          <span className="ml-auto text-xs text-ink-500 @max-[20rem]:hidden">Total</span>
          <span className="tnum text-sm font-bold @max-[20rem]:ml-auto">{formatRp(lineNet(l))}</span>
        </div>
      </div>
    </li>
  );
}
