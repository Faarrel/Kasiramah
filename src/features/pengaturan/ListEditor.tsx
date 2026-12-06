import { useLiveQuery } from 'dexie-react-hooks';
import type { EntityTable } from 'dexie';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { confirm } from '../../components/ui/Confirm';
import { Field, Input, Select } from '../../components/ui/Field';
import { IconButton } from '../../components/ui/IconButton';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { Toggle } from '../../components/ui/Toggle';
import { toast, toastError } from '../../components/ui/Toast';

export interface FieldDef<T> { key: keyof T & string; label: string; type: 'text' | 'number' | 'money' | 'select' | 'toggle' | 'date' | 'pin'; options?: [string, string][]; required?: boolean; upper?: boolean }

interface Props<T extends { id: string }> {
  table: EntityTable<T, 'id'>; fields: FieldDef<T>[]; blank: () => T;
  show: (r: T) => { title: string; sub?: string };
  /** Returns a reason when the row must not be deleted. */
  guardDelete?: (r: T, all: T[]) => Promise<string | undefined> | string | undefined;
  validate?: (r: T) => string | undefined;
}

/** Small CRUD list used by many settings rows. */
export function ListEditor<T extends { id: string }>({ table, fields, blank, show, guardDelete, validate }: Props<T>) {
  const rows = useLiveQuery(() => table.toArray(), [table]);
  const [edit, setEdit] = useState<T>();
  const set = (k: keyof T, v: unknown) => setEdit((e) => (e ? { ...e, [k]: v } : e));
  const missing = edit && fields.find((f) => f.required && !String(edit[f.key] ?? '').trim());
  const err = edit && (missing ? `${missing.label} wajib diisi` : validate?.(edit));
  const save = async () => {
    try { await table.put(edit!); toast('Disimpan'); setEdit(undefined); } catch (e) { toastError(e instanceof Error && e.name === 'ConstraintError' ? new Error('Data sudah ada (kode/nama dipakai).') : e); }
  };

  if (edit) return (
    <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (!err) save(); }}>
      {fields.map((f) => {
        const v = edit[f.key] as unknown;
        if (f.type === 'toggle') return <label key={f.key} className="flex items-center justify-between rounded-card bg-gray-100 p-3 text-sm font-semibold">{f.label}<Toggle label={f.label} checked={!!v} onChange={(x) => set(f.key, x)} /></label>;
        return (
          <Field key={f.key} label={f.label} required={f.required}>
            {f.type === 'select' ? <Select value={String(v ?? '')} onChange={(v) => set(f.key, v)}>{f.options!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
              : f.type === 'money' ? <MoneyInput value={Number(v ?? 0)} onChange={(x) => set(f.key, x || undefined)} />
              : f.type === 'number' ? <Input type="number" min={0} value={v == null ? '' : String(v)} onChange={(e) => set(f.key, e.target.value === '' ? undefined : +e.target.value)} />
              : f.type === 'date' ? <Input type="date" value={String(v ?? '')} onChange={(e) => set(f.key, e.target.value || undefined)} />
              : f.type === 'pin' ? <Input type="password" inputMode="numeric" maxLength={6} autoComplete="off" value={String(v ?? '')} onChange={(e) => set(f.key, e.target.value.replace(/\D/g, ''))} />
              : <Input value={String(v ?? '')} onChange={(e) => set(f.key, f.upper ? e.target.value.toUpperCase() : e.target.value)} />}
          </Field>
        );
      })}
      {err && <p role="alert" className="rounded-input bg-danger-400/25 px-3 py-2 text-xs font-semibold">{err}</p>}
      <div className="flex gap-2"><Button variant="white" className="flex-1 bg-gray-100" onClick={() => setEdit(undefined)}>Batal</Button><Button type="submit" className="flex-1" disabled={!!err}>Simpan</Button></div>
    </form>
  );

  return (
    <div className="grid gap-2">
      <Button variant="outline" className="justify-self-start" icon={<Plus size={14} />} onClick={() => setEdit(blank())}>Tambah</Button>
      {rows?.map((r) => { const s = show(r); return (
        <div key={r.id} className="flex items-center gap-2 rounded-card bg-gray-100 p-3">
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{s.title}</p>{s.sub && <p className="truncate text-xs font-medium text-ink-500">{s.sub}</p>}</div>
          <IconButton label={`Ubah ${s.title}`} tone="white" size={36} onClick={() => setEdit(r)}><Pencil size={14} /></IconButton>
          <IconButton label={`Hapus ${s.title}`} tone="white" size={36} onClick={async () => {
            const why = await guardDelete?.(r, rows);
            if (why) return toast(why, 'error');
            if (await confirm({ title: `Hapus ${s.title}?`, danger: true, confirmLabel: 'Hapus' })) await table.delete(r.id as never);
          }}><Trash2 size={14} /></IconButton>
        </div>
      ); })}
      {rows && !rows.length && <p className="text-sm font-medium text-ink-500">Belum ada data.</p>}
    </div>
  );
}
