import { create } from 'zustand';

const SERVICES = [
  '000018f0-0000-1000-8000-00805f9b34fb',
  '0000ff00-0000-1000-8000-00805f9b34fb',
  '49535343-fe7d-4ae5-8fa9-9fafd205e455',
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
  '0000fee7-0000-1000-8000-00805f9b34fb',
];

interface BtState { device?: BluetoothDevice; char?: BluetoothRemoteGATTCharacteristic; name?: string; busy: boolean }
export const useBtPrinter = create<BtState>(() => ({ busy: false }));

/** Returns a reason when Web Bluetooth can't be used here, otherwise null. */
export function bluetoothUnsupported(): string | null {
  if (!('bluetooth' in navigator)) return 'Browser ini tidak mendukung Bluetooth. Gunakan Chrome atau Edge (bukan iOS Safari/Firefox). Cetak lewat browser dipakai sebagai gantinya.';
  if (!window.isSecureContext) return 'Bluetooth butuh HTTPS. Cetak lewat browser dipakai sebagai gantinya.';
  return null;
}

async function attach(device: BluetoothDevice) {
  const server = await device.gatt!.connect();
  for (const svc of await server.getPrimaryServices()) {
    for (const ch of await svc.getCharacteristics()) {
      if (ch.properties.write || ch.properties.writeWithoutResponse) {
        device.addEventListener('gattserverdisconnected', () => useBtPrinter.setState({ char: undefined }), { once: true });
        useBtPrinter.setState({ device, char: ch, name: device.name ?? 'Printer' });
        return device;
      }
    }
  }
  throw new Error('Printer tidak punya karakteristik yang bisa ditulis.');
}

export async function connectPrinter() {
  const why = bluetoothUnsupported();
  if (why) throw new Error(why);
  useBtPrinter.setState({ busy: true });
  try {
    const device = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: SERVICES });
    return await attach(device);
  } finally { useBtPrinter.setState({ busy: false }); }
}

/** Reconnect a remembered printer without the chooser, where the browser supports getDevices(). */
export async function reconnectPrinter(deviceId?: string) {
  if (!deviceId || bluetoothUnsupported() || !navigator.bluetooth.getDevices) return false;
  const device = (await navigator.bluetooth.getDevices()).find((d) => d.id === deviceId);
  if (!device) return false;
  try { await attach(device); return true; } catch { return false; }
}

export function disconnectPrinter() {
  useBtPrinter.getState().device?.gatt?.disconnect();
  useBtPrinter.setState({ device: undefined, char: undefined, name: undefined });
}

export async function writeBytes(bytes: Uint8Array) {
  const { char } = useBtPrinter.getState();
  if (!char) throw new Error('Printer belum terhubung.');
  const CHUNK = 100;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const part = bytes.slice(i, i + CHUNK);
    if (char.properties.writeWithoutResponse) await char.writeValueWithoutResponse(part);
    else await char.writeValueWithResponse(part);
    await new Promise((r) => setTimeout(r, 30)); // small gap so cheap printers don't drop bytes
  }
}
