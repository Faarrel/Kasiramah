import { useLiveQuery } from 'dexie-react-hooks';
import { Bluetooth, Check, Download, MessageCircle, Printer, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Input } from '../../components/ui/Field';
import { IconButton } from '../../components/ui/IconButton';
import { toastError } from '../../components/ui/Toast';
import { FEATURES } from '../../config';
import { db } from '../../db/schema';
import { useModule } from '../../hooks/useSettings';
import { formatRp } from '../../services/money';
import { connectPrinter, disconnectPrinter, useBtPrinter } from '../../services/printing/bluetooth';
import { patchSettings } from '../../db/repositories/settings';
import { useSettings } from '../../hooks/useSettings';
import type { Order } from '../../types';
import { downloadPng, printKitchen, printReceipt, sendWhatsApp } from './receiptActions';

export function PrinterStatus() {
  const s = useSettings();
  const name = useBtPrinter((x) => (x.char ? x.name : undefined));
  if (!FEATURES.bluetoothPrinting || s?.printer.driver !== 'bluetooth') return <p className="flex items-center gap-2 text-sm font-semibold"><Printer size={16} />Cetak lewat browser</p>;
  return name ? (
    <div className="flex items-center gap-2 text-sm font-semibold"><Bluetooth size={16} />Terhubung: {name}
      <IconButton className="ml-auto" label="Putuskan printer" tone="white" size={28} onClick={disconnectPrinter}><X size={14} /></IconButton></div>
  ) : (
    <div className="flex items-center gap-2 text-sm font-semibold"><Bluetooth size={16} className="text-ink-500" />Printer belum terhubung
      <Button variant="outline" className="ml-auto" onClick={async () => { try { const d = await connectPrinter(); await patchSettings((cur) => ({ printer: { ...cur.printer, deviceId: d.id, deviceName: d.name } })); } catch (e) { toastError(e); } }}>Hubungkan</Button></div>
  );
}

export function SuccessDialog({ order: o, change, onClose }: { order: Order; change: number; onClose: () => void }) {
  const kitchen = useModule('kitchen');
  const cashier = useLiveQuery(() => db.users.get(o.cashierId), [o.cashierId]);
  const customer = useLiveQuery(() => (o.customerId ? db.customers.get(o.customerId) : undefined), [o.customerId]);
  const [phone, setPhone] = useState<string>();
  const wa = phone ?? o.phone ?? customer?.phone ?? '';
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()} title="Transaksi Berhasil!" width={460} hideClose
      footer={<Button block onClick={onClose}>Selesai</Button>}>
      <div className="grid gap-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-pill bg-accent-500 text-on-accent"><Check size={30} strokeWidth={2.5} /></div>
        <div className="rounded-card bg-accent-300 p-4 text-center">
          <p className="text-xs font-semibold text-ink-600">Total Pembayaran</p>
          <p className="tnum text-2xl font-bold">{formatRp(o.total)}</p>
          <p className="text-sm font-semibold">Kembalian: {formatRp(change)}</p>
        </div>
        <div className="grid gap-1 text-sm">
          <div className="flex justify-between"><span className="font-medium text-ink-500">Kasir</span><span className="font-semibold">{cashier?.name ?? o.cashierName}</span></div>
          <div className="flex justify-between"><span className="font-medium text-ink-500">ID Transaksi</span><span className="font-semibold">#{o.id}</span></div>
        </div>
        <section className="grid gap-2">
          <h3 className="text-sm font-bold">Bagikan Struk</h3>
          <Input inputMode="tel" placeholder="Isi nomor WA untuk kirim struk teks" aria-label="Nomor WhatsApp" value={wa} onChange={(e) => setPhone(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <Button variant="white" className="h-11 bg-gray-100 text-sm" icon={<MessageCircle size={16} />} onClick={() => sendWhatsApp(o, wa)}>Kirim WhatsApp</Button>
            <Button variant="white" className="h-11 bg-gray-100 text-sm" icon={<Download size={16} />} onClick={() => downloadPng(o)}>Download PNG</Button>
          </div>
        </section>
        <section className="grid gap-2">
          <h3 className="text-sm font-bold">Opsi Lainnya</h3>
          <div className="rounded-input bg-gray-100 px-3 py-2"><PrinterStatus /></div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="white" className="h-11 bg-gray-100 text-sm" icon={<Printer size={16} />} onClick={() => printReceipt(o)}>Cetak Struk</Button>
            {kitchen && <Button variant="white" className="h-11 bg-gray-100 text-sm" icon={<Printer size={16} />} onClick={() => printKitchen(o)}>Cetak Dapur</Button>}
          </div>
        </section>
      </div>
    </Dialog>
  );
}
