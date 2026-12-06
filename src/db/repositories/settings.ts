import { APP_NAME } from '../../config';
import { presetBusiness } from '../../services/modules';
import type { AppSettings, BusinessType } from '../../types';
import { db } from '../schema';

export function defaultSettings(type: BusinessType = 'cafe'): AppSettings {
  return {
    id: 'app', setupDone: false, demo: false,
    business: presetBusiness(type),
    store: { name: APP_NAME, address: '', phone: '' },
    tax: { name: 'Pajak', rate: 0, serviceName: 'Service', serviceRate: 0, taxOnService: false, rounding: 0 },
    bank: { bankName: '', accountNo: '', accountName: '' },
    qris: { merchantName: '' },
    loyalty: { spendPerPoint: 10000, pointValue: 100, minRedeem: 10 },
    printer: { driver: 'browser', paperWidth: 58, headerLines: [], footerLines: ['Terima kasih!'], showFields: {} },
    quickNotes: ['Tanpa gula', 'Kurang es', 'Pedas', 'Dibungkus'],
    noteCategories: ['Bahan Baku', 'Gaji', 'Sewa', 'Listrik', 'Lainnya'],
    compact: false,
  };
}

/** Deep-ish patch of the single settings row. */
export async function patchSettings(patch: Partial<AppSettings> | ((s: AppSettings) => Partial<AppSettings>)) {
  const cur = (await db.settings.get('app')) ?? defaultSettings();
  await db.settings.put({ ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) });
}
