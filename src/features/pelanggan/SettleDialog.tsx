import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { cx } from '../../components/ui/cx';
import { Dialog } from '../../components/ui/Dialog';
import { Field } from '../../components/ui/Field';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { toast } from '../../components/ui/Toast';
import { openShiftId } from '../../db/repositories/orders';
import { db } from '../../db/schema';
import { uid } from '../../lib/id';
import { formatRp } from '../../services/money';
import { METHOD_LABEL } from '../../services/receipt';
import { useCurrentUser } from '../../store/session';

/** "Lunasi": full or partial settlement of one receivable. */
export function SettleDialog({ rec, onClose }: { rec?: { id: string; orderId: string; remaining: number; customerName: string }; onClose: () => void }) {
  const user = useCurrentUser();
  const [amount, setAmount] = useState<number>();
  const [method, setMethod] = useState<'cash' | 'qris' | 'transfer'>('cash');
  if (!rec) return null;
  const a = amount ?? rec.remaining;
  const save = async () => {
    await db.receivablePayments.add({ id: uid(), receivableId: rec.id, amount: a, method, paidAt: new Date().toISOString(), userId: user!.id, shiftId: await openShiftId() });
    toast(a >= rec.remaining ? 'Piutang lunas' : `Dibayar ${formatRp(a)}`);
    setAmount(undefined); onClose();
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Lunasi Piutang" description={`#${rec.orderId} · ${rec.customerName} · sisa ${formatRp(rec.remaining)}`} width={420}
      footer={<Button block disabled={a <= 0 || a > rec.remaining} onClick={save}>Simpan Pembayaran</Button>}>
      <div className="grid gap-3">
        <Field label="Jumlah" error={a > rec.remaining ? 'Melebihi sisa piutang' : undefined}><MoneyInput autoFocus value={a} onChange={setAmount} /></Field>
        <div role="radiogroup" aria-label="Metode" className="flex gap-2">
          {(['cash', 'qris', 'transfer'] as const).map((m) => <button key={m} type="button" role="radio" aria-checked={method === m} onClick={() => setMethod(m)} className={cx('press h-10 flex-1 rounded-pill text-sm font-semibold', method === m ? 'bg-ink-900 text-white' : 'bg-gray-100')}>{METHOD_LABEL[m]}</button>)}
        </div>
      </div>
    </Dialog>
  );
}
