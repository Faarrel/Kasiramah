import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ConfirmHost } from '../components/ui/Confirm';
import { defaultSettings } from '../db/repositories/settings';
import { db } from '../db/schema';
import { SettingsContext } from '../hooks/useSettings';
import { presetBusiness } from '../services/modules';
import { useCart } from '../store/cart';
import { useSession } from '../store/session';
import type { AppSettings, BusinessType, Modules, Product } from '../types';

export const product = (p: Partial<Product> & { id: string; name: string }): Product => ({
  categoryId: 'c1', price: 20000, costPrice: 8000, unit: 'pcs', favorite: false, active: true, trackStock: false, stock: 0, minStock: 0, allowDecimal: false, optionGroups: [], ...p,
});

/** Fresh DB with an owner, one category, the given products and module flags. */
export async function setup(opts: { type?: BusinessType; modules?: Partial<Modules>; products?: Product[]; tax?: number } = {}) {
  await Promise.all(db.tables.map((t) => t.clear()));
  const base = defaultSettings(opts.type ?? 'cafe');
  const settings: AppSettings = { ...base, setupDone: true, business: { ...presetBusiness(opts.type ?? 'cafe'), modules: { ...presetBusiness(opts.type ?? 'cafe').modules, ...opts.modules } }, tax: { ...base.tax, rate: opts.tax ?? 0 } };
  await db.settings.put(settings);
  await db.users.add({ id: 'u1', name: 'Pemilik', role: 'owner', pin: '123456' });
  await db.categories.add({ id: 'c1', name: 'Kopi', sortOrder: 0 });
  await db.products.bulkAdd(opts.products ?? [product({ id: 'p1', name: 'Espresso', price: 15000 }), product({ id: 'p2', name: 'Nasi Goreng', price: 32000, trackStock: true, stock: 10 })]);
  useSession.setState({ userId: 'u1' });
  useCart.getState().clear();
  return settings;
}

export function renderApp(ui: ReactNode, settings: AppSettings) {
  return render(<SettingsContext.Provider value={settings}><MemoryRouter>{ui}<ConfirmHost /></MemoryRouter></SettingsContext.Provider>);
}
