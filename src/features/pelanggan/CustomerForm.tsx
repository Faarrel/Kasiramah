import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Field, Input } from '../../components/ui/Field';
import { toast } from '../../components/ui/Toast';
import { db } from '../../db/schema';
import { uid } from '../../lib/id';
import type { Customer } from '../../types';

export function CustomerForm({ customer, onClose }: { customer?: Customer | 'new'; onClose: () => void }) {
  const [c, setC] = useState<Customer>({ id: uid(), name: '' });
  useEffect(() => { if (customer) setC(customer === 'new' ? { id: uid(), name: '' } : { ...customer }); }, [customer]);
  const save = async () => { await db.customers.put({ ...c, name: c.name.trim() }); toast('Pelanggan disimpan'); onClose(); };
  return (
    <Dialog open={!!customer} onOpenChange={(o) => !o && onClose()} title={customer === 'new' ? 'Tambah Pelanggan' : 'Ubah Pelanggan'} width={460}
      footer={<Button block disabled={!c.name.trim()} onClick={save}>Simpan</Button>}>
      <div className="grid gap-3">
        <Field label="Nama" required><Input autoFocus value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></Field>
        <Field label="No. HP / WhatsApp"><Input inputMode="tel" value={c.phone ?? ''} onChange={(e) => setC({ ...c, phone: e.target.value || undefined })} /></Field>
        <Field label="Email (opsional)"><Input type="email" value={c.email ?? ''} onChange={(e) => setC({ ...c, email: e.target.value || undefined })} /></Field>
        <Field label="Catatan"><Input value={c.notes ?? ''} onChange={(e) => setC({ ...c, notes: e.target.value || undefined })} /></Field>
      </div>
    </Dialog>
  );
}
