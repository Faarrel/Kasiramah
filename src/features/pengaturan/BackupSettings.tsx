import { useLiveQuery } from 'dexie-react-hooks';
import { Download, Trash2, Upload } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { ask, confirm } from '../../components/ui/Confirm';
import { toast, toastError } from '../../components/ui/Toast';
import { exportBackup, importBackup, wipeAll } from '../../services/backup';
import { useCart } from '../../store/cart';
import { logout } from '../../store/session';

const mb = (n?: number) => `${((n ?? 0) / 1024 / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB`;

export function BackupSettings() {
  const est = useLiveQuery(() => navigator.storage?.estimate?.() ?? Promise.resolve(undefined), []);
  const persisted = useLiveQuery(() => navigator.storage?.persisted?.() ?? Promise.resolve(false), []);
  return (
    <div className="grid gap-3">
      <div className="rounded-card bg-gray-100 p-3 text-sm font-semibold">
        Penyimpanan terpakai {mb(est?.usage)} dari {mb(est?.quota)}
        <p className="text-xs font-medium text-ink-500">{persisted ? 'Penyimpanan permanen aktif.' : 'Browser bisa menghapus data jika memori penuh. Rajin buat backup.'}</p>
      </div>
      <Button icon={<Download size={16} />} onClick={async () => { try { await exportBackup(); toast('Backup diunduh'); } catch (e) { toastError(e); } }}>Export Backup (JSON)</Button>
      <label className="press flex h-12 cursor-pointer items-center justify-center gap-2 rounded-input bg-gray-100 text-[15px] font-bold"><Upload size={16} />Import Backup
        <input type="file" accept="application/json,.json" className="sr-only" onChange={async (e) => {
          const f = e.target.files?.[0]; e.target.value = '';
          if (!f || !(await confirm({ title: 'Import backup?', message: 'Semua data di perangkat ini akan DITIMPA dengan isi file backup.', danger: true, confirmLabel: 'Timpa dan Import' }))) return;
          try { await importBackup(f); useCart.getState().clear(); toast('Backup dipulihkan'); setTimeout(() => location.reload(), 600); } catch (err) { toastError(err); }
        }} /></label>
      <Button variant="danger" icon={<Trash2 size={16} />} onClick={async () => {
        if ((await ask({ title: 'Hapus semua data?', message: 'Semua produk, transaksi, pelanggan, dan pengaturan dihapus dan tidak bisa dikembalikan.', typeToConfirm: 'HAPUS', ownerPin: true, danger: true, confirmLabel: 'Hapus Semua' })) === false) return;
        await wipeAll(); logout(); location.replace('/');
      }}>Hapus Semua Data</Button>
    </div>
  );
}
