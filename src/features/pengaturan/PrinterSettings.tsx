import { Bluetooth } from 'lucide-react';
import { useContext, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Field, Select } from '../../components/ui/Field';
import { Toggle } from '../../components/ui/Toggle';
import { toastError } from '../../components/ui/Toast';
import { FEATURES } from '../../config';
import { patchSettings } from '../../db/repositories/settings';
import { useSettings } from '../../hooks/useSettings';
import { useBlobUrl } from '../../hooks/useBlobUrl';
import { printLines } from '../../services/printing';
import { bluetoothUnsupported } from '../../services/printing/bluetooth';
import { customerReceipt, RECEIPT_CSS, toHtml } from '../../services/receipt';
import { useCan } from '../../store/session';
import type { Order, PrinterSettings as PS } from '../../types';
import { PrinterStatus } from '../kasir/SuccessDialog';
import { SettingsSaved } from './SettingsForms';

const FIELDS: [string, string][] = [['logo', 'Logo'], ['address', 'Alamat'], ['phone', 'Telepon'], ['cashier', 'Kasir'], ['customer', 'Pelanggan'], ['table', 'Meja'], ['options', 'Opsi item'], ['notes', 'Catatan item'], ['payments', 'Pembayaran']];

const now = new Date().toISOString();
const SAMPLE: Order = {
  id: 'CFE9DE51', queueNo: 12, type: 'dine_in', status: 'completed', customerName: 'Budi', lines: [
    { id: '1', productId: '', name: 'Kopi Susu Gula Aren', unitPrice: 20000, quantity: 2, options: [{ groupName: 'Ukuran', optionName: 'M', priceDelta: 4000 }], note: 'Kurang es' },
    { id: '2', productId: '', name: 'Nasi Goreng Spesial', unitPrice: 32000, quantity: 1, options: [] },
  ], subtotal: 80000, discountAmount: 0, serviceAmount: 0, taxAmount: 8000, roundingAmount: 0, total: 88000,
  payments: [{ id: 'p', method: 'cash', amount: 88000, tendered: 100000, paidAt: now }], paymentStatus: 'paid', cashierId: '', createdAt: now, paidAt: now, updatedAt: now,
};

export function PrinterSettings() {
  const s = useSettings()!;
  const canEdit = useCan('editSettings');
  const [p, setP] = useState<PS>(s.printer);
  const logo = useBlobUrl(s.store.logo);
  const preview = { ...s, printer: p };
  const html = toHtml(customerReceipt(SAMPLE, { settings: preview, cashierName: 'Kasir 1', tableName: 'Meja 3', showType: s.business.modules.orderTypes }), p.paperWidth, p.showFields.logo !== false ? logo : undefined);
  const saved = useContext(SettingsSaved);
  const save = async () => { try { await patchSettings({ printer: p }); saved(); } catch (e) { toastError(e); } };
  const btWhy = bluetoothUnsupported();
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto]">
      <div className="grid content-start gap-3">
        {FEATURES.bluetoothPrinting && <Field label="Printer"><Select value={p.driver} onChange={(v) => setP({ ...p, driver: v as PS['driver'] })}><option value="browser">Cetak lewat browser</option><option value="bluetooth">Printer thermal Bluetooth</option></Select></Field>}
        {p.driver === 'bluetooth' && <div className="grid gap-2 rounded-card bg-gray-100 p-3">
          {btWhy ? <p className="flex gap-2 text-xs font-semibold"><Bluetooth size={14} className="shrink-0" />{btWhy}</p> : <PrinterStatus />}
          <p className="text-xs font-medium text-ink-500">Hanya printer Bluetooth Low Energy (BLE) yang muncul. Printer Bluetooth klasik tidak terbaca oleh browser.</p>
        </div>}
        <Field label="Lebar kertas"><Select value={p.paperWidth} onChange={(v) => setP({ ...p, paperWidth: +v as 58 | 80 })}><option value={58}>58 mm</option><option value={80}>80 mm</option></Select></Field>
        <Field label="Header (satu baris per baris)"><textarea className="min-h-16 rounded-input border border-line bg-white p-3 text-sm font-medium outline-none" value={p.headerLines.join('\n')} onChange={(e) => setP({ ...p, headerLines: e.target.value.split('\n') })} /></Field>
        <Field label="Footer"><textarea className="min-h-16 rounded-input border border-line bg-white p-3 text-sm font-medium outline-none" value={p.footerLines.join('\n')} onChange={(e) => setP({ ...p, footerLines: e.target.value.split('\n') })} /></Field>
        <div className="grid grid-cols-2 gap-2">{FIELDS.map(([k, l]) => <label key={k} className="flex items-center justify-between gap-2 rounded-input bg-gray-100 px-3 py-2 text-xs font-semibold">{l}<Toggle label={l} checked={p.showFields[k] !== false} onChange={(v) => setP({ ...p, showFields: { ...p.showFields, [k]: v } })} /></label>)}</div>
        <div className="flex gap-2">
          <Button variant="white" className="flex-1 bg-gray-100" onClick={async () => { try { await printLines(customerReceipt(SAMPLE, { settings: preview, cashierName: 'Kasir 1', tableName: 'Meja 3', showType: true }), preview, true); } catch (e) { toastError(e); } }}>Cetak Tes</Button>
          {canEdit && <Button className="flex-1" onClick={save}>Simpan</Button>}
        </div>
      </div>
      <div className="justify-self-center rounded-card bg-gray-100 p-3">
        <p className="mb-2 text-center text-xs font-semibold text-ink-500">Pratinjau</p>
        <style>{RECEIPT_CSS}</style>
        <div className="shadow-card" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}
