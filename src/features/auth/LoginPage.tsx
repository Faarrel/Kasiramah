import { useLiveQuery } from 'dexie-react-hooks';
import { Delete } from 'lucide-react';
import { useState } from 'react';
import { Logo } from '../../components/layout/Logo';
import { cx } from '../../components/ui/cx';
import { db } from '../../db/schema';
import { useSettings } from '../../hooks/useSettings';
import { useSession } from '../../store/session';

export function LoginPage() {
  const users = useLiveQuery(() => db.users.toArray(), []);
  const s = useSettings();
  const [userId, setUserId] = useState<string>();
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const selected = users?.find((u) => u.id === (userId ?? users[0]?.id));

  const press = (d: string) => {
    setErr('');
    const next = (pin + d).slice(0, 6);
    setPin(next);
    if (next.length === 6) {
      if (selected && selected.pin === next) {
        useSession.setState({ userId: selected.id });
        history.replaceState(null, '', '/kasir');
      } else { setErr('PIN salah'); setPin(''); }
    }
  };

  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <div className="main-surf w-full max-w-md rounded-panel border border-line p-6">
        <Logo dark />
        <h1 className="mt-6 text-lg font-bold">Masuk</h1>
        <p className="text-sm font-medium text-ink-600">Pilih pengguna lalu masukkan PIN 6 digit.</p>
        {s?.demo && <p className="mt-3 rounded-input bg-accent-300 px-3 py-2 text-xs font-semibold text-accent-700">Data demo: PIN Kasir 1 adalah 111111. PIN pemilik sesuai yang Anda buat. Ganti PIN di Pengaturan.</p>}
        <div role="radiogroup" aria-label="Pengguna" className="mt-4 flex flex-wrap gap-2">
          {users?.map((u) => (
            <button key={u.id} type="button" role="radio" aria-checked={selected?.id === u.id} onClick={() => { setUserId(u.id); setPin(''); setErr(''); }}
              className={cx('press h-10 rounded-pill px-4 text-sm font-semibold', selected?.id === u.id ? 'bg-accent-500 text-on-accent' : 'border border-line bg-white')}>
              {u.name} <span className="font-medium opacity-80">· {u.role === 'owner' ? 'Pemilik' : 'Kasir'}</span>
            </button>
          ))}
        </div>
        <div className="mt-6 flex justify-center gap-3" aria-label={`${pin.length} dari 6 digit`}>
          {Array.from({ length: 6 }, (_, i) => <span key={i} className={cx('h-3.5 w-3.5 rounded-pill', i < pin.length ? 'bg-ink-900' : 'bg-gray-200')} />)}
        </div>
        <p role="alert" className="mt-2 h-5 text-center text-sm font-semibold text-ink-900">{err}</p>
        <div className="mx-auto mt-2 grid max-w-72 grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0'].map((d, i) => d ? (
            <button key={i} type="button" onClick={() => press(d)} className="press tnum h-14 rounded-pill bg-white text-xl font-bold">{d}</button>
          ) : <span key={i} />)}
          <button type="button" aria-label="Hapus digit" onClick={() => setPin(pin.slice(0, -1))} className="press flex h-14 items-center justify-center rounded-pill border border-line bg-white"><Delete size={20} /></button>
        </div>
        <input aria-label="PIN" className="sr-only" inputMode="numeric" value={pin} onChange={() => {}} onKeyDown={(e) => { if (/^\d$/.test(e.key)) press(e.key); if (e.key === 'Backspace') setPin(pin.slice(0, -1)); }} autoFocus />
      </div>
    </div>
  );
}
