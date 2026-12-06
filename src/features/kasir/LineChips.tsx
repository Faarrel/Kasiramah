import { NotebookPen, Percent } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { Popover } from '../../components/ui/Popover';
import { useSettings } from '../../hooks/useSettings';
import type { Discount } from '../../types';
import { DiscountPicker, discountLabel } from './DiscountPicker';

const chip = 'press flex h-7 max-w-full min-w-0 items-center gap-1 rounded-pill bg-gray-100 px-3 text-xs font-semibold';

export function LineNoteChip({ note, onSave }: { note?: string; onSave: (n?: string) => void }) {
  const s = useSettings();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(note ?? '');
  const save = (v?: string) => { onSave(v?.trim() || undefined); setOpen(false); };
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) setText(note ?? ''); }}
      trigger={<button type="button" className={chip}><NotebookPen size={12} className="shrink-0" /><span className="truncate">{note || 'Tambah Catatan'}</span></button>}>
      <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); save(text); }}>
        <Input autoFocus aria-label="Catatan item" placeholder="Catatan untuk item ini" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          {s?.quickNotes.map((q) => <button key={q} type="button" onClick={() => setText(text ? `${text}, ${q}` : q)} className="press h-8 rounded-pill bg-accent-300 px-3 text-xs font-semibold text-accent-700">{q}</button>)}
        </div>
        <div className="flex gap-2">
          {note && <Button variant="white" className="h-10 flex-1 bg-gray-100 text-sm" onClick={() => save(undefined)}>Hapus</Button>}
          <Button type="submit" className="h-10 flex-1 text-sm">Simpan</Button>
        </div>
      </form>
    </Popover>
  );
}

export function LineDiscountChip({ discount, onSave }: { discount?: Discount; onSave: (d?: Discount) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}
      trigger={<button type="button" className={chip}><Percent size={12} className="shrink-0" /><span className="truncate">{discount ? discountLabel(discount) : 'Tambah Diskon'}</span></button>}>
      {open && <DiscountPicker value={discount} onSave={(d) => { onSave(d); setOpen(false); }} />}
    </Popover>
  );
}
