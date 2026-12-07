import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { FEATURES } from '../../config';
import { useSettings } from '../../hooks/useSettings';
import { reconnectPrinter } from '../../services/printing/bluetooth';
import { BottomTabs } from './BottomTabs';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

/** Full-bleed black shell (design.md 6.1): sidebar left, white panel right. Phones get a top bar and bottom tabs instead. */
export function AppShell() {
  const s = useSettings();
  const deviceId = s?.printer.driver === 'bluetooth' ? s.printer.deviceId : undefined;
  // Reconnect a remembered Bluetooth printer without the chooser where supported.
  useEffect(() => { if (FEATURES.bluetoothPrinting && deviceId) reconnectPrinter(deviceId); }, [deviceId]);
  return (
    <div className="h-dvh">
      <div className="shell flex h-full flex-col gap-2 p-2 pb-[max(8px,env(safe-area-inset-bottom))] md:flex-row md:gap-0 md:p-0">
        <TopBar />
        <Sidebar />
        <main className="min-h-0 min-w-0 flex-1 md:py-3 md:pr-3">
          <Outlet />
        </main>
        <BottomTabs />
      </div>
    </div>
  );
}
