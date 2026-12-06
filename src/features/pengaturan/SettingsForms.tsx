import { ImagePlus, Trash2, X } from 'lucide-react';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Button } from '../../components/ui/Button';
import { Field, Input, Select } from '../../components/ui/Field';
import { IconButton } from '../../components/ui/IconButton';
import { MoneyInput } from '../../components/ui/MoneyInput';
import { Thumb } from '../../components/ui/Thumb';
import { Toggle } from '../../components/ui/Toggle';
import { toast, toastError } from '../../components/ui/Toast';
import { APP_NAME } from '../../config';
import { patchSettings } from '../../db/repositories/settings';
import { useModule, useSettings } from '../../hooks/useSettings';
import { shrinkImage } from '../../lib/image';
import { useBlobUrl } from '../../hooks/useBlobUrl';
import { cx } from '../../components/ui/cx';
import { decodeQrImage, readQris } from '../../services/qris';
import type { AppSettings } from '../../types';

/** Called after a settings form saves: the settings page closes its dialog and names what was saved. */
export const SettingsSaved = createContext<() => void>(() => toast('Pengaturan berhasil disimpan'));

/** Edits a local copy of one settings section, saved on submit. A failed save keeps the form open. */
function useSection<K extends keyof AppSettings>(key: K) {
  const s = useSettings()!;
  const saved = useContext(SettingsSaved);
  const [v, setV] = useState<AppSettings[K]>(s[key]);
  const save = async () => { try { await patchSettings({ [key]: v } as Partial<AppSettings>); saved(); } catch (e) { toastError(e); } };
  return [v, setV, save] as const;
}
const Form = ({ children, onSave }: { children: ReactNode; onSave: () => void }) => (
  <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); onSave(); }}>{children}<Button type="submit">Simpan</Button></form>
);

export function StoreForm() {
  const [v, set, save] = useSection('store');
  return (
    <Form onSave={save}>
      <div className="flex items-center gap-3">
        <Thumb name={v.name || APP_NAME} photo={v.logo} size={64} />
        <label className="press flex h-10 cursor-pointer items-center gap-2 rounded-pill bg-gray-100 px-4 text-sm font-semibold"><ImagePlus size={16} />Logo
          <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) set({ ...v, logo: await shrinkImage(f, 320) }); }} /></label>
        {v.logo && <IconButton label="Hapus logo" tone="gray" onClick={() => set({ ...v, logo: undefined })}><Trash2 size={14} /></IconButton>}
      </div>
      <Field label="Nama toko" required><Input required value={v.name} onChange={(e) => set({ ...v, name: e.target.value })} /></Field>
      <Field label="Alamat"><Input value={v.address} onChange={(e) => set({ ...v, address: e.target.value })} /></Field>
      <Field label="Telepon"><Input inputMode="tel" value={v.phone} onChange={(e) => set({ ...v, phone: e.target.value })} /></Field>
    </Form>
  );
}

export function TaxForm() {
  const [v, set, save] = useSection('tax');
  const serviceOn = useModule('service');
  const pct = (n: number) => Math.min(100, Math.max(0, n));
  return (
    <Form onSave={save}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Nama pajak (mis. PB1)"><Input value={v.name} onChange={(e) => set({ ...v, name: e.target.value })} /></Field>
        <Field label="Pajak (%)"><Input type="number" step="any" min={0} max={100} value={v.rate} onChange={(e) => set({ ...v, rate: pct(+e.target.value) })} /></Field>
        {serviceOn && <><Field label="Nama service"><Input value={v.serviceName} onChange={(e) => set({ ...v, serviceName: e.target.value })} /></Field>
          <Field label="Service (%)"><Input type="number" step="any" min={0} max={100} value={v.serviceRate} onChange={(e) => set({ ...v, serviceRate: pct(+e.target.value) })} /></Field></>}
      </div>
      {serviceOn && <label className="flex items-center justify-between rounded-card bg-gray-100 p-3 text-sm font-semibold">Pajak dihitung dari service juga<Toggle label="Pajak dari service" checked={v.taxOnService} onChange={(taxOnService) => set({ ...v, taxOnService })} /></label>}
      <Field label="Pembulatan total"><Select value={v.rounding} onChange={(r) => set({ ...v, rounding: +r as 0 | 100 | 500 })}><option value={0}>Tanpa pembulatan</option><option value={100}>Rp100 terdekat</option><option value={500}>Rp500 terdekat</option></Select></Field>
    </Form>
  );
}

export function BankForm() {
  const [v, set, save] = useSection('bank');
  return (
    <Form onSave={save}>
      <Field label="Nama bank"><Input value={v.bankName} onChange={(e) => set({ ...v, bankName: e.target.value })} /></Field>
      <Field label="No. rekening"><Input inputMode="numeric" value={v.accountNo} onChange={(e) => set({ ...v, accountNo: e.target.value })} /></Field>
      <Field label="Atas nama"><Input value={v.accountName} onChange={(e) => set({ ...v, accountName: e.target.value })} /></Field>
    </Form>
  );
}

export function LoyaltyForm() {
  const [v, set, save] = useSection('loyalty');
  return (
    <Form onSave={save}>
      <Field label="Belanja per 1 poin"><MoneyInput value={v.spendPerPoint} onChange={(spendPerPoint) => set({ ...v, spendPerPoint })} /></Field>
      <Field label="Nilai 1 poin"><MoneyInput value={v.pointValue} onChange={(pointValue) => set({ ...v, pointValue })} /></Field>
      <Field label="Minimal poin untuk ditukar"><Input type="number" min={0} value={v.minRedeem} onChange={(e) => set({ ...v, minRedeem: Math.max(0, +e.target.value) })} /></Field>
    </Form>
  );
}

export function QrisForm() {
  const [v, set, save] = useSection('qris');
  const preview = useBlobUrl(v.image);
  const upload = async (f: File) => {
    const q = readQris((await decodeQrImage(f).catch(() => undefined)) ?? '');
    set({ ...v, image: f, payload: q?.payload, merchantName: v.merchantName || q?.merchantName || '' });
    if (!q) toast('Kode QRIS tidak terbaca dari gambar. Pembayaran memakai gambar statis; coba gambar yang lebih jelas.');
  };
  return (
    <Form onSave={save}>
      {preview && <img src={preview} alt="QRIS" className="mx-auto w-48 rounded-input bg-white p-2" />}
      {v.image && <p className={cx('rounded-input px-3 py-2 text-xs font-semibold', v.payload ? 'bg-accent-300 text-accent-700' : 'bg-gray-100 text-ink-600')}>
        {v.payload ? 'QRIS terbaca. Saat bayar, QR dibuat ulang dengan nominal tagihan, jadi pembeli tidak perlu mengetik jumlah.' : 'QRIS statis: pembeli mengetik nominal sendiri.'}</p>}
      <div className="flex gap-2">
        <label className="press flex h-10 cursor-pointer items-center gap-2 rounded-pill bg-gray-100 px-4 text-sm font-semibold"><ImagePlus size={16} />Unggah gambar QRIS
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) upload(f); }} /></label>
        {v.image && <Button variant="ghost" onClick={() => set({ ...v, image: undefined, payload: undefined })}>Hapus</Button>}
      </div>
      <Field label="Nama merchant"><Input value={v.merchantName} onChange={(e) => set({ ...v, merchantName: e.target.value })} /></Field>
    </Form>
  );
}

export function QuickNotesForm() {
  const [v, set, save] = useSection('quickNotes');
  const [n, setN] = useState('');
  return (
    <Form onSave={save}>
      <div className="flex flex-wrap gap-2">{v.map((q) => <span key={q} className="flex h-8 items-center gap-1 rounded-pill bg-accent-300 pl-3 text-xs font-semibold text-accent-700">{q}
        <button type="button" aria-label={`Hapus ${q}`} className="flex h-8 w-8 items-center justify-center" onClick={() => set(v.filter((x) => x !== q))}><X size={12} /></button></span>)}</div>
      <div className="flex gap-2"><Input aria-label="Catatan cepat baru" placeholder="Catatan cepat baru" value={n} onChange={(e) => setN(e.target.value)} />
        <Button variant="white" className="h-11 bg-gray-100" disabled={!n.trim() || v.includes(n.trim())} onClick={() => { set([...v, n.trim()]); setN(''); }}>Tambah</Button></div>
    </Form>
  );
}

export function AppearanceForm() {
  const s = useSettings()!;
  return <label className="flex items-center justify-between rounded-card bg-gray-100 p-3 text-sm font-semibold">Mode ringkas (teks lebih kecil)<Toggle label="Mode ringkas" checked={s.compact} onChange={(compact) => patchSettings({ compact })} /></label>;
}

export function About() {
  return (
    <div className="grid gap-2 text-sm font-medium text-ink-600">
      <p><b className="text-ink-900">{APP_NAME}</b> v0.1.0 · Kasir offline untuk UMKM.</p>
      <p>Semua data tersimpan di perangkat ini (IndexedDB) dan tetap jalan tanpa internet. Buat backup secara berkala di Data dan Backup.</p>
    </div>
  );
}
