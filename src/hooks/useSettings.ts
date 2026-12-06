import { createContext, useContext } from 'react';
import { enabledTypes } from '../services/modules';
import { terms } from '../services/terms';
import type { AppSettings, ModuleName } from '../types';

/** Loaded once in App with a live query, so screens get settings on their first render. */
export const SettingsContext = createContext<AppSettings | undefined>(undefined);

export const useSettings = () => useContext(SettingsContext);

/** The single UI guard for modules. */
export function useModule(name: ModuleName): boolean {
  return !!useSettings()?.business.modules[name];
}

export function useOrderTypes() {
  const s = useSettings();
  return s ? enabledTypes(s.business) : [];
}

export function useTerms() {
  return terms(useSettings()?.business.itemNoun ?? 'Menu');
}
