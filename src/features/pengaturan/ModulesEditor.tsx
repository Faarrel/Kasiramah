import { confirm } from '../../components/ui/Confirm';
import { cx } from '../../components/ui/cx';
import { Field, Select } from '../../components/ui/Field';
import { Toggle } from '../../components/ui/Toggle';
import { patchSettings } from '../../db/repositories/settings';
import { useSettings } from '../../hooks/useSettings';
import { MODULE_INFO, PRESETS, presetBusiness, setModule } from '../../services/modules';
import type { BusinessType, ItemNoun, ModuleName } from '../../types';

/** Jenis Usaha dan Modul. Turning a module off hides it; data stays. */
export function ModulesEditor() {
  const s = useSettings()!;
  const b = s.business;
  return (
    <div className="grid gap-4">
      <div>
        <p className="mb-2 text-xs font-semibold text-ink-600">Jenis usaha</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(Object.keys(PRESETS) as BusinessType[]).map((k) => (
            <button key={k} type="button" aria-pressed={b.type === k} className={cx('press rounded-card p-3 text-left text-sm font-bold', b.type === k ? 'bg-ink-900 text-white' : 'bg-gray-100')}
              onClick={async () => { if (k !== b.type && (await confirm({ title: `Ganti ke ${PRESETS[k].label}?`, message: 'Modul dan sebutan diatur ulang sesuai jenis usaha. Data tidak dihapus.' }))) await patchSettings({ business: presetBusiness(k) }); }}>
              {PRESETS[k].label}
            </button>
          ))}
        </div>
      </div>
      <Field label="Sebutan item"><Select value={b.itemNoun} onChange={(v) => patchSettings({ business: { ...b, itemNoun: v as ItemNoun } })}>{['Menu', 'Produk', 'Layanan'].map((n) => <option key={n}>{n}</option>)}</Select></Field>
      <div className="grid gap-2 sm:grid-cols-2">
        {(Object.keys(MODULE_INFO) as ModuleName[]).map((k) => (
          <label key={k} className="flex items-center gap-3 rounded-card bg-gray-100 p-3">
            <span className="flex-1"><span className="block text-sm font-bold">{MODULE_INFO[k].label}</span><span className="text-xs font-medium text-ink-500">{MODULE_INFO[k].desc}</span></span>
            <Toggle label={MODULE_INFO[k].label} checked={b.modules[k]} onChange={(v) => patchSettings({ business: { ...b, modules: setModule(b.modules, k, v) } })} />
          </label>
        ))}
      </div>
    </div>
  );
}
