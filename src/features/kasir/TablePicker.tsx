import { useLiveQuery } from 'dexie-react-hooks';
import { Dialog } from '../../components/ui/Dialog';
import { cx } from '../../components/ui/cx';
import { db } from '../../db/schema';

interface Props { open: boolean; onOpenChange: (o: boolean) => void; value?: string; onPick: (id: string) => void; excludeOrderId?: string }

/** Grid of table chips; a table is "terisi" while its order is unpaid or still in progress / ready to serve. */
export function TablePicker({ open, onOpenChange, value, onPick, excludeOrderId }: Props) {
  const tables = useLiveQuery(() => db.diningTables.toArray(), []);
  const busy = useLiveQuery(async () => {
    const open = await db.orders.filter((o) => o.status !== 'canceled' && o.status !== 'completed' && o.id !== excludeOrderId).toArray();
    const m = new Map<string, number>();
    for (const o of open) if (o.tableId) m.set(o.tableId, (m.get(o.tableId) ?? 0) + 1);
    return m;
  }, [excludeOrderId]);
  const areas = [...new Set(tables?.map((t) => t.area))];
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Pilih Meja" width={560}>
      {!tables?.length && <p className="text-sm font-medium text-ink-600">Belum ada meja. Tambahkan di Pengaturan, Bisnis, Meja.</p>}
      {areas.map((a) => (
        <div key={a} className="mb-4">
          <p className="mb-2 text-xs font-semibold text-ink-500">{a}</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {tables!.filter((t) => t.area === a).map((t) => {
              const n = busy?.get(t.id) ?? 0;
              return (
                <button key={t.id} type="button" aria-pressed={value === t.id} onClick={() => { onPick(t.id); onOpenChange(false); }}
                  className={cx('press flex h-16 flex-col items-center justify-center rounded-card text-sm font-bold', value === t.id ? 'bg-accent-500 text-on-accent' : n ? 'bg-gray-chip text-ink-500' : 'bg-info-100')}>
                  {t.name}
                  <span className="text-[11px] font-semibold">{n ? `Terisi · ${n} bon` : `${t.seats} kursi`}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </Dialog>
  );
}
