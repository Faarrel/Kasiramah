import { db } from '../../db/schema';
import { uid } from '../../lib/id';
import { formatRp } from '../../services/money';
import { useSession } from '../../store/session';
import type { DiningTable, DiscountPreset, Staff, User, Voucher } from '../../types';
import { ListEditor } from './ListEditor';

const typeOpts: [string, string][] = [['percent', 'Persen'], ['amount', 'Nominal']];
const val = (t: string, v: number) => (t === 'percent' ? `${v}%` : formatRp(v));

export const DiscountEditor = () => (
  <ListEditor<DiscountPreset> table={db.discounts} blank={() => ({ id: uid(), name: '', type: 'percent', value: 0, active: true })}
    show={(d) => ({ title: d.name, sub: `${val(d.type, d.value)}${d.active ? '' : ' · nonaktif'}` })}
    validate={(d) => (!d.value || d.value <= 0 ? 'Nilai harus lebih dari 0' : d.type === 'percent' && d.value > 100 ? 'Maksimal 100%' : undefined)}
    fields={[{ key: 'name', label: 'Nama', type: 'text', required: true }, { key: 'type', label: 'Jenis', type: 'select', options: typeOpts }, { key: 'value', label: 'Nilai', type: 'number', required: true }, { key: 'active', label: 'Aktif', type: 'toggle' }]} />
);

export const UserEditor = () => (
  <ListEditor<User> table={db.users} blank={() => ({ id: uid(), name: '', role: 'cashier', pin: '' })}
    show={(u) => ({ title: u.name, sub: u.role === 'owner' ? 'Pemilik' : 'Kasir' })}
    validate={(u) => (!/^\d{6}$/.test(u.pin) ? 'PIN harus 6 angka' : undefined)}
    guardDelete={(u, all) => (u.id === useSession.getState().userId ? 'Tidak bisa menghapus pengguna yang sedang masuk.' : u.role === 'owner' && all.filter((x) => x.role === 'owner').length < 2 ? 'Harus ada minimal satu pemilik.' : undefined)}
    fields={[{ key: 'name', label: 'Nama', type: 'text', required: true }, { key: 'role', label: 'Peran', type: 'select', options: [['cashier', 'Kasir'], ['owner', 'Pemilik']] }, { key: 'pin', label: 'PIN (6 angka)', type: 'pin', required: true }]} />
);

export const TableEditor = () => (
  <ListEditor<DiningTable> table={db.diningTables} blank={() => ({ id: uid(), name: '', area: 'Indoor', seats: 4 })}
    show={(t) => ({ title: t.name, sub: `${t.area} · ${t.seats} kursi` })}
    guardDelete={async (t) => ((await db.orders.where('tableId').equals(t.id).filter((o) => o.paymentStatus === 'unpaid' && o.status !== 'canceled').count()) ? 'Meja masih punya bon terbuka.' : undefined)}
    fields={[{ key: 'name', label: 'Nama meja', type: 'text', required: true }, { key: 'area', label: 'Area (Indoor, Outdoor, Lantai 2)', type: 'text', required: true }, { key: 'seats', label: 'Kursi', type: 'number' }]} />
);

export const VoucherEditor = () => (
  <ListEditor<Voucher> table={db.vouchers} blank={() => ({ id: uid(), code: '', type: 'percent', value: 0, usedCount: 0, active: true })}
    show={(v) => ({ title: v.code, sub: `${val(v.type, v.value)} · dipakai ${v.usedCount}${v.usageLimit ? `/${v.usageLimit}` : ''}${v.active ? '' : ' · nonaktif'}` })}
    validate={(v) => (!v.value || v.value <= 0 ? 'Nilai harus lebih dari 0' : v.type === 'percent' && v.value > 100 ? 'Maksimal 100%' : undefined)}
    fields={[{ key: 'code', label: 'Kode', type: 'text', required: true, upper: true }, { key: 'type', label: 'Jenis', type: 'select', options: typeOpts }, { key: 'value', label: 'Nilai', type: 'number', required: true },
      { key: 'minPurchase', label: 'Minimal belanja', type: 'money' }, { key: 'validFrom', label: 'Berlaku dari', type: 'date' }, { key: 'validTo', label: 'Berlaku sampai', type: 'date' },
      { key: 'usageLimit', label: 'Batas pemakaian', type: 'number' }, { key: 'active', label: 'Aktif', type: 'toggle' }]} />
);

export const StaffEditor = () => (
  <ListEditor<Staff> table={db.staff} blank={() => ({ id: uid(), name: '', active: true })}
    show={(s) => ({ title: s.name, sub: s.active ? 'Aktif' : 'Nonaktif' })}
    fields={[{ key: 'name', label: 'Nama', type: 'text', required: true }, { key: 'active', label: 'Aktif', type: 'toggle' }]} />
);
