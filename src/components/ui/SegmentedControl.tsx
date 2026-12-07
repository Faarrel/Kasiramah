import { cx } from './cx';

interface Props<K extends string> { items: { key: K; label: string }[]; value: K; onChange: (k: K) => void; label: string }

export function SegmentedControl<K extends string>({ items, value, onChange, label }: Props<K>) {
  return (
    <div role="tablist" aria-label={label} className="flex h-10 rounded-pill border border-line bg-white p-1">
      {items.map((i) => (
        <button key={i.key} type="button" role="tab" aria-selected={i.key === value} onClick={() => onChange(i.key)}
          className={cx('press flex-1 rounded-pill text-xs font-semibold transition-colors', i.key === value ? 'bg-accent-500 text-on-accent' : 'text-ink-500')}>
          {i.label}
        </button>
      ))}
    </div>
  );
}
