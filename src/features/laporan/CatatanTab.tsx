import { NotebookPen, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { format } from 'date-fns';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { confirm } from '../../components/ui/Confirm';
import { cx } from '../../components/ui/cx';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Field, Input, Select } from '../../components/ui/Field';
import { IconButton } from '../../components/ui/IconButton';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { toast } from '../../components/ui/Toast';
import { openShiftId } from '../../db/repositories/orders';
import { db } from '../../db/schema';
import { useSettings } from '../../hooks/useSettings';
import { uid } from '../../lib/id';
import { formatRp } from '../../services/money';
import { fmtDateTime, METHOD_LABEL } from '../../services/receipt';
import { useCan, useCurrentUser } from '../../store/session';
import type { CashNote } from '../../types';
import type { ReportData } from './useReportData';

function NoteForm({ note, onClose }: { note?: CashNote | 'new'; onClose: () => void }) {
  const s = useSettings()!;
  const user = useCurrentUser();
  const init = (): CashNote => (note && note !== 'new' ? note : { id: uid(), type: 'out', date: new Date().toISOString(), category: s.noteCategories[0] ?? 'Lainnya', amount: 0, method: 'cash', userId: user?.id ?? '' });
  const [n, setN] = useState<CashNote>(init);
  const [newCat, setNewCat] = useState('');
  if (!note) return null;
  const save = async () => {
    const category = newCat.trim() || n.category;
    if (newCat.trim() && !s.noteCategories.includes(category)) await db.settings.update('app', { noteCategories: [...s.noteCategories, category] });
    await db.cashNotes.put({ ...n, category, shiftId: n.shiftId ?? (await openShiftId()) });
    toast('Catatan disimpan'); onClose();
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={note === 'new' ? 'Tambah Catatan' : 'Ubah Catatan'} width={460} footer={<Button block disabled={n.amount <= 0} onClick={save}>Simpan</Button>}>
      <div className="grid gap-3">
        <div role="radiogroup" className="flex gap-1 rounded-pill bg-gray-100 p-1">
          {([['in', 'Pemasukan'], ['out', 'Pengeluaran']] as const).map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={n.type === k} onClick={() => setN({ ...n, type: k })} className={cx('press h-9 flex-1 rounded-pill text-sm font-semibold', n.type === k && 'bg-accent-500 text-on-accent')}>{l}</button>)}
        </div>
        <Field label="Tanggal"><Input type="datetime-local" value={format(new Date(n.date), "yyyy-MM-dd'T'HH:mm")} onChange={(e) => e.target.value && setN({ ...n, date: new Date(e.target.value).toISOString() })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Kategori"><Select value={n.category} onChange={(v) => setN({ ...n, category: v })}>{[...new Set([...s.noteCategories, n.category])].map((c) => <option key={c}>{c}</option>)}</Select></Field>
          <Field label="Atau kategori baru"><Input value={newCat} onChange={(e) => setNewCat(e.target.value)} /></Field>
        </div>
        <Field label="Jumlah" required><MoneyInput value={n.amount} onChange={(amount) => setN({ ...n, amount })} /></Field>
        <Field label="Metode"><Select value={n.method} onChange={(v) => setN({ ...n, method: v as CashNote['method'] })}>{(['cash', 'qris', 'transfer'] as const).map((m) => <option key={m} value={m}>{METHOD_LABEL[m]}</option>)}</Select></Field>
        <Field label="Catatan"><Input value={n.note ?? ''} onChange={(e) => setN({ ...n, note: e.target.value || undefined })} /></Field>
      </div>
    </Dialog>
  );
}

export function CatatanTab({ data }: { data: ReportData }) {
  const [edit, setEdit] = useState<CashNote | 'new'>();
  const canEdit = useCan('editCashNote'), canDelete = useCan('deleteCashNote');
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">Masuk {formatRp(data.notes.filter((n) => n.type === 'in').reduce((a, n) => a + n.amount, 0))} · Keluar {formatRp(data.notes.filter((n) => n.type === 'out').reduce((a, n) => a + n.amount, 0))}</span>
        <Button className="ml-auto h-10 rounded-pill text-sm" icon={<Plus size={16} />} onClick={() => setEdit('new')}>Catatan</Button>
      </div>
      {!data.notes.length ? <EmptyState icon={<NotebookPen size={22} />} title="Belum ada catatan kas" />
        : <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">{data.notes.map((n) => (
          <li key={n.id} className="flex items-center gap-3 rounded-card border border-line bg-white p-3">
            <Chip tone={n.type === 'in' ? 'highlight' : 'danger'} small>{n.type === 'in' ? 'Pemasukan' : 'Pengeluaran'}</Chip>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{n.category}{n.note && <span className="font-medium text-ink-600"> · {n.note}</span>}</p><p className="text-xs font-medium text-ink-500">{fmtDateTime(n.date)} · {METHOD_LABEL[n.method]}</p></div>
            <span className="tnum text-sm font-bold">{n.type === 'in' ? '+' : '-'}{formatRp(n.amount)}</span>
            {canEdit && <IconButton label="Ubah catatan" tone="gray" size={36} onClick={() => setEdit(n)}><Pencil size={14} /></IconButton>}
            {canDelete && <IconButton label="Hapus catatan" tone="gray" size={36} onClick={async () => { if (await confirm({ title: 'Hapus catatan ini?', danger: true, confirmLabel: 'Hapus' })) await db.cashNotes.delete(n.id); }}><Trash2 size={14} /></IconButton>}
          </li>
        ))}</ul>}
      {edit && <NoteForm key={edit === 'new' ? 'new' : edit.id} note={edit} onClose={() => setEdit(undefined)} />}
    </>
  );
}
