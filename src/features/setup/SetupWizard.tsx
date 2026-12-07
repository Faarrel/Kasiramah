import { Check } from 'lucide-react';
import { useState } from 'react';
import { Logo } from '../../components/layout/Logo';
import { Button } from '../../components/ui/Button';
import { cx } from '../../components/ui/cx';
import { Field, Input } from '../../components/ui/Field';
import { toastError } from '../../components/ui/Toast';
import { Toggle } from '../../components/ui/Toggle';
import { defaultSettings } from '../../db/repositories/settings';
import { db } from '../../db/schema';
import { seedDemo } from '../../db/seed';
import { uid } from '../../lib/id';
import { MODULE_INFO, PRESETS, presetBusiness, setModule } from '../../services/modules';
import { useSession } from '../../store/session';
import type { AppSettings, BusinessType, ModuleName } from '../../types';

export function SetupWizard() {
  const [s, setS] = useState<AppSettings>(defaultSettings('cafe'));
  const [owner, setOwner] = useState({ name: '', pin: '', pin2: '' });
  const [tableCount, setTableCount] = useState(10);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const m = s.business.modules;
  const steps = ['usaha', 'toko', 'pajak', ...(m.tables ? ['meja'] : []), 'modul', 'demo'] as const;
  const cur = steps[step];
  const err = cur === 'toko' ? (!s.store.name.trim() ? 'Isi nama toko' : !owner.name.trim() ? 'Isi nama pemilik' : !/^\d{6}$/.test(owner.pin) ? 'PIN harus 6 angka' : owner.pin !== owner.pin2 ? 'PIN tidak sama' : '') : '';

  const finish = async (demo: boolean) => {
    setBusy(true);
    try {
      const ownerId = uid();
      const final: AppSettings = { ...s, setupDone: true, demo, tax: demo && !s.tax.rate ? { ...s.tax, rate: 10 } : s.tax };
      await db.users.add({ id: ownerId, name: owner.name.trim(), role: 'owner', pin: owner.pin });
      if (demo) await seedDemo(s.business.type, final, ownerId);
      else {
        await db.categories.add({ id: uid(), name: 'Umum', sortOrder: 0 });
        if (m.tables) await db.diningTables.bulkAdd(Array.from({ length: tableCount }, (_, i) => ({ id: uid(), name: `Meja ${i + 1}`, area: 'Indoor', seats: 4 })));
      }
      await db.settings.put(final);
      useSession.setState({ userId: ownerId });
      history.replaceState(null, '', '/kasir');
    } catch (e) { toastError(e); setBusy(false); }
  };

  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <div className="main-surf flex max-h-[calc(100dvh-32px)] w-full max-w-2xl flex-col rounded-panel border border-line p-6">
        <div className="flex items-center justify-between"><Logo dark /><span className="text-xs font-semibold text-ink-600">Langkah {step + 1} dari {steps.length}</span></div>
        <div className="scroll-thin mt-6 min-h-0 flex-1 overflow-y-auto">
          {cur === 'usaha' && <>
            <h1 className="text-lg font-bold">Jenis Usaha</h1>
            <p className="text-sm font-medium text-ink-600">Pilihan ini mengatur fitur yang tampil. Bisa diubah nanti.</p>
            <div role="radiogroup" className="mt-4 grid gap-3 sm:grid-cols-2">
              {(Object.keys(PRESETS) as BusinessType[]).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={s.business.type === k} onClick={() => setS({ ...s, business: presetBusiness(k) })}
                  className={cx('press flex items-center gap-3 rounded-card p-4 text-left', s.business.type === k ? 'bg-accent-500 text-on-accent' : 'bg-white')}>
                  <span className="flex-1"><span className="block font-bold">{PRESETS[k].label}</span><span className={cx('text-xs font-medium', s.business.type === k ? 'text-on-accent/75' : 'text-ink-500')}>{PRESETS[k].desc}</span></span>
                  {s.business.type === k && <Check size={18} />}
                </button>
              ))}
            </div>
          </>}
          {cur === 'toko' && <div className="grid gap-3">
            <h1 className="text-lg font-bold">Toko dan Pemilik</h1>
            <Field label="Nama toko" required><Input value={s.store.name} onChange={(e) => setS({ ...s, store: { ...s.store, name: e.target.value } })} /></Field>
            <Field label="Nama pemilik" required><Input value={owner.name} onChange={(e) => setOwner({ ...owner, name: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="PIN (6 angka)" required><Input type="password" inputMode="numeric" maxLength={6} value={owner.pin} onChange={(e) => setOwner({ ...owner, pin: e.target.value.replace(/\D/g, '') })} /></Field>
              <Field label="Ulangi PIN" required><Input type="password" inputMode="numeric" maxLength={6} value={owner.pin2} onChange={(e) => setOwner({ ...owner, pin2: e.target.value.replace(/\D/g, '') })} /></Field>
            </div>
          </div>}
          {cur === 'pajak' && <div className="grid gap-3">
            <h1 className="text-lg font-bold">Pajak{m.service && ' dan Service'}</h1>
            <p className="text-sm font-medium text-ink-600">Biarkan 0 jika tidak dipakai.</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nama pajak"><Input value={s.tax.name} onChange={(e) => setS({ ...s, tax: { ...s.tax, name: e.target.value } })} /></Field>
              <Field label="Pajak (%)"><Input type="number" min={0} max={100} value={s.tax.rate} onChange={(e) => setS({ ...s, tax: { ...s.tax, rate: +e.target.value } })} /></Field>
              {m.service && <Field label="Service (%)"><Input type="number" min={0} max={100} value={s.tax.serviceRate} onChange={(e) => setS({ ...s, tax: { ...s.tax, serviceRate: +e.target.value } })} /></Field>}
            </div>
          </div>}
          {cur === 'meja' && <div className="grid gap-3">
            <h1 className="text-lg font-bold">Meja</h1>
            <Field label="Jumlah meja" hint="Nama dan area bisa diubah di Pengaturan. Tidak dipakai jika memilih data demo."><Input type="number" min={0} max={200} value={tableCount} onChange={(e) => setTableCount(+e.target.value)} /></Field>
          </div>}
          {cur === 'modul' && <>
            <h1 className="text-lg font-bold">Modul</h1>
            <p className="text-sm font-medium text-ink-600">Cek fitur yang aktif untuk {PRESETS[s.business.type].label}.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {(Object.keys(MODULE_INFO) as ModuleName[]).map((k) => (
                <div key={k} className="flex items-center gap-3 rounded-card border border-line bg-white p-3">
                  <span className="flex-1"><span className="block text-sm font-bold">{MODULE_INFO[k].label}</span><span className="text-xs font-medium text-ink-500">{MODULE_INFO[k].desc}</span></span>
                  <Toggle label={MODULE_INFO[k].label} checked={m[k]} onChange={(v) => setS({ ...s, business: { ...s.business, modules: setModule(m, k, v) } })} />
                </div>
              ))}
            </div>
          </>}
          {cur === 'demo' && <>
            <h1 className="text-lg font-bold">Data Awal</h1>
            <p className="text-sm font-medium text-ink-600">Isi data demo untuk mencoba semua fitur, atau mulai dari kosong.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Button variant="primary" disabled={busy} onClick={() => finish(true)}>Isi Data Demo</Button>
              <Button variant="white" disabled={busy} onClick={() => finish(false)}>Mulai Kosong</Button>
            </div>
          </>}
        </div>
        {err && <p role="alert" className="mt-3 rounded-input bg-danger-400/25 px-3 py-2 text-xs font-semibold">{err}</p>}
        <div className="mt-4 flex gap-3">
          {step > 0 && <Button variant="white" onClick={() => setStep(step - 1)}>Kembali</Button>}
          {cur !== 'demo' && <Button className="ml-auto" disabled={!!err} onClick={() => setStep(step + 1)}>Lanjut</Button>}
        </div>
      </div>
    </div>
  );
}
