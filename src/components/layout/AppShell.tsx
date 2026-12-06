import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { FEATURES } from '../../config';
import { useSettings } from '../../hooks/useSettings';
import { reconnectPrinter } from '../../services/printing/bluetooth';
import { BottomTabs } from './BottomTabs';
import { TopBar } from './TopBar';

/** Dark striped shell framing the app. Remove `.shell` for a plain frame. */
export function AppShell() {
  const s = useSettings();
  const deviceId = s?.printer.driver === 'bluetooth' ? s.printer.deviceId : undefined;
  // Reconnect a remembered Bluetooth printer without the chooser where supported.
  useEffect(() => { if (FEATURES.bluetoothPrinting && deviceId) reconnectPrinter(deviceId); }, [deviceId]);
  return (
    <div className="h-dvh">
      <div className="shell flex h-full flex-col gap-3 p-2 pb-[max(8px,env(safe-area-inset-bottom))] md:p-3">
        <TopBar />
        <main className="min-h-0 flex-1"><Outlet /></main>
        <BottomTabs />
      </div>
    </div>
  );
}
