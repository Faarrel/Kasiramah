import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Field } from '../../components/ui/Field';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { toast } from '../../components/ui/Toast';
import { fmtDateTime } from '../../services/receipt';
import { db } from '../../db/schema';
import { uid } from '../../lib/id';
import { formatRp } from '../../services/money';
import { expectedCash } from '../../services/shift';
import { useCurrentUser } from '../../store/session';

export async function shiftExpected(shiftId: string, opening: number) {
  const [orders, recPays, notes] = await Promise.all([
    db.orders.where('shiftId').equals(shiftId).toArray(),
    db.receivablePayments.where('shiftId').equals(shiftId).toArray(),
    db.cashNotes.where('shiftId').equals(shiftId).toArray(),
  ]);
  return expectedCash(opening, orders, recPays, notes);
}

export function ShiftDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const user = useCurrentUser();
  const shift = useLiveQuery(() => db.shifts.filter((s) => !s.closedAt).first(), []);
  const expected = useLiveQuery(async () => (shift ? shiftExpected(shift.id, shift.openingCash) : 0), [shift?.id]);
  const [cash, setCash] = useState(0);
  const diff = cash - (expected ?? 0);

  const openShift = async () => {
    await db.shifts.add({ id: uid(), userId: user!.id, openedAt: new Date().toISOString(), openingCash: cash });
    setCash(0); toast('Shift dibuka'); onOpenChange(false);
  };
  const closeShift = async () => {
    await db.shifts.update(shift!.id, { closedAt: new Date().toISOString(), countedCash: cash, expectedCash: expected });
    setCash(0); toast(`Shift ditutup. Selisih ${formatRp(diff)}`); onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={shift ? 'Tutup Shift' : 'Buka Shift'} width={420}
      description={shift ? `Dibuka ${fmtDateTime(shift.openedAt)} dengan kas awal ${formatRp(shift.openingCash)}` : 'Masukkan uang kas awal di laci.'}
      footer={shift ? <Button block onClick={closeShift}>Tutup Shift</Button> : <Button block onClick={openShift}>Buka Shift</Button>}>
      <div className="grid gap-3">
        {shift && <div className="rounded-input bg-accent-300 p-3">
          <div className="flex justify-between text-sm font-semibold"><span>Kas seharusnya</span><span className="tnum">{formatRp(expected ?? 0)}</span></div>
          <div className="mt-1 flex justify-between text-sm font-semibold"><span>Selisih</span><span className="tnum">{formatRp(diff)}</span></div>
        </div>}
        <Field label={shift ? 'Uang kas dihitung' : 'Kas awal'}><MoneyInput autoFocus value={cash} onChange={setCash} /></Field>
      </div>
    </Dialog>
  );
}
