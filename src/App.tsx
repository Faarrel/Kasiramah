import { useLiveQuery } from 'dexie-react-hooks';
import { Smartphone } from 'lucide-react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { ConfirmHost } from './components/ui/Confirm';
import { ToastViewport } from './components/ui/Toast';
import { db } from './db/schema';
import { LoginPage } from './features/auth/LoginPage';
import { BerandaPage } from './features/beranda/BerandaPage';
import { KasirPage } from './features/kasir/KasirPage';
import { LaporanPage } from './features/laporan/LaporanPage';
import { PelangganPage } from './features/pelanggan/PelangganPage';
import { PengaturanPage } from './features/pengaturan/PengaturanPage';
import { PesananPage } from './features/pesanan/PesananPage';
import { ProdukPage } from './features/produk/ProdukPage';
import { SetupWizard } from './features/setup/SetupWizard';
import { useCurrentUser, useSession } from './store/session';
import { cx } from './components/ui/cx';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SettingsContext } from './hooks/useSettings';
import { APP_NAME } from './config';

export function App() {
  const settings = useLiveQuery(() => db.settings.get('app').then((s) => s ?? null), []);
  const userId = useSession((s) => s.userId);
  const user = useCurrentUser();
  if (settings === undefined) return <Splash />;
  const m = settings?.business.modules;
  return (
    <SettingsContext.Provider value={settings ?? undefined}>
    <ErrorBoundary>
    <div className={cx('h-full', settings?.compact && 'compact')}>
      {!settings?.setupDone ? <SetupWizard /> : !userId || user === null ? <LoginPage /> : (
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<BerandaPage />} />
              <Route path="/kasir" element={<KasirPage />} />
              <Route path="/pesanan" element={m?.openBill || m?.kitchen ? <PesananPage /> : <Navigate to="/laporan" replace />} />
              <Route path="/produk" element={<ProdukPage />} />
              <Route path="/pelanggan" element={<PelangganPage />} />
              <Route path="/laporan" element={<LaporanPage />} />
              <Route path="/pengaturan" element={<PengaturanPage />} />
              <Route path="*" element={<Navigate to="/kasir" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      )}
      <ToastViewport />
      <ConfirmHost />
      <RotateGate />
    </div>
    </ErrorBoundary>
    </SettingsContext.Provider>
  );
}

function Splash() {
  return <div className="shell flex h-full items-center justify-center"><div className="skeleton h-12 w-12 rounded-pill" /></div>;
}

/** Phones must be used in landscape. Shown by CSS only on touch phones held upright (see .rotate-gate). */
function RotateGate() {
  return (
    <div role="alert" className="rotate-gate shell fixed inset-0 z-[100] hidden flex-col items-center justify-center gap-3 p-8 text-center text-on-shell">
      <Smartphone size={44} strokeWidth={1.5} className="anim-rotate text-accent-500" />
      <p className="text-lg font-bold">Putar ponsel ke posisi mendatar</p>
      <p className="max-w-64 text-sm font-medium text-on-shell/70">{APP_NAME} di ponsel dipakai dalam mode landscape.</p>
    </div>
  );
}
