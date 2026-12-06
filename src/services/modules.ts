import type { AppSettings, BusinessType, ItemNoun, ModuleName, Modules } from '../types';

const off: Modules = { tables: false, orderTypes: false, openBill: false, kitchen: false, options: false, stock: false, barcode: false, weight: false, kasbon: false, members: false, service: false, staff: false };

export const PRESETS: Record<BusinessType, { label: string; desc: string; noun: ItemNoun; modules: Modules }> = {
  cafe: { label: 'Kafe / Restoran', desc: 'Meja, pesanan dapur, open bill', noun: 'Menu', modules: { ...off, tables: true, orderTypes: true, openBill: true, kitchen: true, options: true, stock: true, kasbon: true, members: true, service: true } },
  warung: { label: 'Warung / Kedai', desc: 'Makan di tempat atau bungkus', noun: 'Menu', modules: { ...off, orderTypes: true, openBill: true, kitchen: true, options: true, stock: true, barcode: true, weight: true, kasbon: true, members: true } },
  toko: { label: 'Toko / Retail', desc: 'Barcode, stok, timbangan', noun: 'Produk', modules: { ...off, options: true, stock: true, barcode: true, weight: true, kasbon: true, members: true } },
  jasa: { label: 'Jasa', desc: 'Barbershop, salon, laundry', noun: 'Layanan', modules: { ...off, openBill: true, options: true, kasbon: true, members: true, staff: true } },
  custom: { label: 'Custom', desc: 'Pilih sendiri modulnya', noun: 'Produk', modules: { ...off, options: true, kasbon: true, members: true } },
};

export const MODULE_INFO: Record<ModuleName, { label: string; desc: string }> = {
  tables: { label: 'Meja', desc: 'Daftar meja, pindah dan gabung bon' },
  orderTypes: { label: 'Jenis Pesanan', desc: 'Dine In, Take Away, Delivery' },
  openBill: { label: 'Simpan Bon', desc: 'Bon terbuka, bayar belakangan' },
  kitchen: { label: 'Dapur', desc: 'Status pesanan, nomor antrian, struk dapur' },
  options: { label: 'Opsi / Varian', desc: 'Ukuran, level gula, topping' },
  stock: { label: 'Stok', desc: 'Catat stok dan pergerakannya' },
  barcode: { label: 'Barcode', desc: 'Kolom barcode dan scan kamera' },
  weight: { label: 'Satuan Desimal', desc: 'Jual per kg, liter, meter' },
  kasbon: { label: 'Kasbon', desc: 'Bayar nanti dan daftar piutang' },
  members: { label: 'Member & Poin', desc: 'Poin belanja dan tukar poin' },
  service: { label: 'Service Charge', desc: 'Biaya layanan per transaksi' },
  staff: { label: 'Petugas', desc: 'Catat petugas per transaksi' },
};

export function presetBusiness(type: BusinessType) {
  const p = PRESETS[type];
  return { type, modules: { ...p.modules }, itemNoun: p.noun };
}

/** Applies dependencies: tables needs orderTypes and openBill. */
export function setModule(m: Modules, name: ModuleName, on: boolean): Modules {
  const next = { ...m, [name]: on };
  if (name === 'tables' && on) Object.assign(next, { orderTypes: true, openBill: true });
  if ((name === 'orderTypes' || name === 'openBill') && !on) next.tables = false;
  return next;
}

export const isModuleOn = (s: Pick<AppSettings, 'business'> | undefined, name: ModuleName) => !!s?.business.modules[name];
