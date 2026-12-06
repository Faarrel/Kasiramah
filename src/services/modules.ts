import type { AppSettings, BusinessSettings, BusinessType, ItemNoun, ModuleName, Modules, OrderType } from '../types';

const off: Modules = { tables: false, orderTypes: false, openBill: false, kitchen: false, options: false, stock: false, barcode: false, weight: false, members: false, service: false, staff: false };

export const PRESETS: Record<BusinessType, { label: string; desc: string; noun: ItemNoun; modules: Modules }> = {
  cafe: { label: 'Kafe / Restoran', desc: 'Meja, pesanan dapur, nomor antrian', noun: 'Menu', modules: { ...off, tables: true, orderTypes: true, kitchen: true, options: true, stock: true, members: true, service: true } },
  warung: { label: 'Warung / Kedai', desc: 'Makan di tempat atau bungkus', noun: 'Menu', modules: { ...off, orderTypes: true, kitchen: true, options: true, stock: true, barcode: true, weight: true, members: true } },
  toko: { label: 'Toko / Retail', desc: 'Barcode, stok, timbangan', noun: 'Produk', modules: { ...off, options: true, stock: true, barcode: true, weight: true, members: true } },
  jasa: { label: 'Jasa', desc: 'Barbershop, salon, laundry', noun: 'Layanan', modules: { ...off, options: true, members: true, staff: true } },
  custom: { label: 'Custom', desc: 'Pilih sendiri modulnya', noun: 'Produk', modules: { ...off, options: true, members: true } },
};

export const MODULE_INFO: Record<ModuleName, { label: string; desc: string }> = {
  tables: { label: 'Meja', desc: 'Daftar meja, pindah dan gabung bon' },
  orderTypes: { label: 'Jenis Pesanan', desc: 'Dine In, Take Away, Delivery' },
  openBill: { label: 'Simpan Bon', desc: 'Bon terbuka, bayar belakangan (default mati: pesanan langsung bayar)' },
  kitchen: { label: 'Dapur', desc: 'Status pesanan, nomor antrian, struk dapur' },
  options: { label: 'Opsi / Varian', desc: 'Ukuran, level gula, topping' },
  stock: { label: 'Stok', desc: 'Catat stok dan pergerakannya' },
  barcode: { label: 'Barcode', desc: 'Kolom barcode dan scan kamera' },
  weight: { label: 'Satuan Desimal', desc: 'Jual per kg, liter, meter' },
  members: { label: 'Member & Poin', desc: 'Poin belanja dan tukar poin' },
  service: { label: 'Service Charge', desc: 'Biaya layanan per transaksi' },
  staff: { label: 'Petugas', desc: 'Catat petugas per transaksi' },
};

export function presetBusiness(type: BusinessType) {
  const p = PRESETS[type];
  return { type, modules: { ...p.modules }, itemNoun: p.noun };
}

/** Applies dependencies: tables needs orderTypes (tables are for dine in). */
export function setModule(m: Modules, name: ModuleName, on: boolean): Modules {
  const next = { ...m, [name]: on };
  if (name === 'tables' && on) next.orderTypes = true;
  if (name === 'orderTypes' && !on) next.tables = false;
  return next;
}

export const ORDER_TYPES: OrderType[] = ['dine_in', 'take_away', 'delivery'];

/** Order types the store offers, in fixed order. One type (take away) when the module is off. */
export function enabledTypes(b: BusinessSettings): OrderType[] {
  if (!b.modules.orderTypes) return ['take_away'];
  const picked = ORDER_TYPES.filter((t) => b.orderTypes?.includes(t));
  return picked.length >= 2 ? picked : ORDER_TYPES;
}

export const isModuleOn = (s: Pick<AppSettings, 'business'> | undefined, name: ModuleName) => !!s?.business.modules[name];
