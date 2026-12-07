import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowDown, ArrowUp, Plus, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { ask, confirm } from '../../components/ui/Confirm';
import { Input } from '../../components/ui/Field';
import { IconButton } from '../../components/ui/IconButton';
import { toast } from '../../components/ui/Toast';
import { db } from '../../db/schema';
import { uid } from '../../lib/id';
import { useCan } from '../../store/session';

export function CategoryTab() {
  const cats = useLiveQuery(() => db.categories.orderBy('sortOrder').toArray(), []);
  const counts = useLiveQuery(async () => { const m = new Map<string, number>(); await db.products.each((p) => m.set(p.categoryId, (m.get(p.categoryId) ?? 0) + 1)); return m; }, []);
  const canEdit = useCan('editProduct');
  const [name, setName] = useState('');
  const swap = async (i: number, j: number) => {
    if (!cats || j < 0 || j >= cats.length) return;
    await db.transaction('rw', db.categories, async () => { await db.categories.update(cats[i].id, { sortOrder: j }); await db.categories.update(cats[j].id, { sortOrder: i }); });
  };
  return (
    <div>
      {canEdit && <form className="mb-3 flex items-center gap-2" onSubmit={async (e) => { e.preventDefault(); if (!name.trim()) return; await db.categories.add({ id: uid(), name: name.trim(), sortOrder: cats?.length ?? 0 }); setName(''); }}>
        <Input aria-label="Nama kategori baru" placeholder="Nama kategori baru" className="h-10 flex-1 rounded-pill border border-line bg-white px-4" value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit" className="h-10 rounded-pill text-sm" icon={<Plus size={16} />} disabled={!name.trim()}>Tambah</Button>
      </form>}
      <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {cats?.map((c, i) => (
          <li key={c.id} className="flex items-center gap-2 rounded-card border border-line bg-white p-3">
            <span className="flex-1 text-sm font-bold">{c.name} <span className="font-medium text-ink-500">· {counts?.get(c.id) ?? 0} item</span></span>
            {canEdit && <>
              <IconButton label={`Naikkan ${c.name}`} tone="gray" size={36} disabled={i === 0} onClick={() => swap(i, i - 1)}><ArrowUp size={14} /></IconButton>
              <IconButton label={`Turunkan ${c.name}`} tone="gray" size={36} disabled={i === cats.length - 1} onClick={() => swap(i, i + 1)}><ArrowDown size={14} /></IconButton>
              <IconButton label={`Ubah ${c.name}`} tone="gray" size={36} onClick={async () => { const n = await ask({ title: 'Ubah nama kategori', input: { label: 'Nama', required: true } }); if (n) await db.categories.update(c.id, { name: n }); }}><Pencil size={14} /></IconButton>
              <IconButton label={`Hapus ${c.name}`} tone="gray" size={36} onClick={async () => {
                if (counts?.get(c.id)) return toast('Kategori masih berisi item. Pindahkan dulu.', 'error');
                if (await confirm({ title: `Hapus kategori ${c.name}?`, danger: true, confirmLabel: 'Hapus' })) await db.categories.delete(c.id);
              }}><Trash2 size={14} /></IconButton>
            </>}
          </li>
        ))}
      </ul>
    </div>
  );
}
