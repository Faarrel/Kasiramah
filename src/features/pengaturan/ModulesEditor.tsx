import { Check } from 'lucide-react';
import { confirm } from '../../components/ui/Confirm';
import { cx } from '../../components/ui/cx';
import { Field, Select } from '../../components/ui/Field';
import { Toggle } from '../../components/ui/Toggle';
import { patchSettings } from '../../db/repositories/settings';
import { useSettings } from '../../hooks/useSettings';
import { enabledTypes, MODULE_INFO, ORDER_TYPES, PRESETS, presetBusiness, setModule } from '../../services/modules';
import { TYPE_LABEL } from '../../services/receipt';
import type { BusinessType, ItemNoun, ModuleName } from '../../types';

/** Which order types the store offers; at least two stay on. */
function TypePicker() {
  const b = useSettings()!.business;
  const on = enabledTypes(b);
  return (
    <div role="group" aria-label="Jenis pesanan yang dipakai" className="mt-3 flex flex-wrap gap-2">
      {ORDER_TYPES.map((t) => {
        const checked = on.includes(t);
        const locked = checked && on.length <= 2;
        return (
          <button key={t} type="button" aria-pressed={checked} disabled={locked} title={locked ? 'Minimal 2 jenis pesanan' : undefined}
            onClick={() => patchSettings({ business: { ...b, orderTypes: checked ? on.filter((x) => x !== t) : ORDER_TYPES.filter((x) => x === t || on.includes(x)) } })}
            className={cx('press flex h-9 items-center gap-1.5 rounded-pill px-3 text-xs font-semibold disabled:cursor-not-allowed', checked ? 'bg-accent-500 text-on-accent' : 'bg-white')}>
            {checked && <Check size={14} strokeWidth={2.5} />}{TYPE_LABEL[t]}
          </button>
        );
      })}
    </div>
  );
}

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
            <button key={k} type="button" aria-pressed={b.type === k} className={cx('press rounded-card p-3 text-left text-sm font-bold', b.type === k ? 'bg-accent-500 text-on-accent' : 'bg-gray-100')}
              onClick={async () => { if (k !== b.type && (await confirm({ title: `Ganti ke ${PRESETS[k].label}?`, message: 'Modul dan sebutan diatur ulang sesuai jenis usaha. Data tidak dihapus.' }))) await patchSettings({ business: presetBusiness(k) }); }}>
              {PRESETS[k].label}
            </button>
          ))}
        </div>
      </div>
      <Field label="Sebutan item"><Select value={b.itemNoun} onChange={(v) => patchSettings({ business: { ...b, itemNoun: v as ItemNoun } })}>{['Menu', 'Produk', 'Layanan'].map((n) => <option key={n}>{n}</option>)}</Select></Field>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {(Object.keys(MODULE_INFO) as ModuleName[]).map((k) => (
          <div key={k} className="rounded-card bg-gray-100 p-3">
            <label className="flex items-center gap-3">
              <span className="flex-1"><span className="block text-sm font-bold">{MODULE_INFO[k].label}</span><span className="text-xs font-medium text-ink-500">{k === 'orderTypes' && b.modules.orderTypes ? 'Pilih minimal 2 jenis' : MODULE_INFO[k].desc}</span></span>
              <Toggle label={MODULE_INFO[k].label} checked={b.modules[k]} onChange={(v) => patchSettings({ business: { ...b, modules: setModule(b.modules, k, v) } })} />
            </label>
            {k === 'orderTypes' && b.modules.orderTypes && <TypePicker />}
          </div>
        ))}
      </div>
    </div>
  );
}
