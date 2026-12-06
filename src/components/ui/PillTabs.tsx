import type { ReactNode } from 'react';
import { cx } from './cx';

export interface TabItem<K extends string> { key: K; label: ReactNode; count?: number }
interface Props<K extends string> { items: TabItem<K>[]; value: K; onChange: (k: K) => void; label: string; className?: string; size?: 'md' | 'sm'; showAllCounts?: boolean }

/** Glass pill container; active tab is accent with a white count badge. */
export function PillTabs<K extends string>({ items, value, onChange, label, className, size = 'md', showAllCounts }: Props<K>) {
  return (
    <div role="tablist" aria-label={label} className={cx('no-scrollbar flex items-center gap-1 overflow-x-auto rounded-pill bg-glass p-1', size === 'md' ? 'h-11' : 'h-10', className)}>
      {items.map((t) => {
        const active = t.key === value;
        return (
          <button key={t.key} role="tab" type="button" aria-selected={active} onClick={() => onChange(t.key)}
            className={cx('press flex h-full shrink-0 items-center gap-2 rounded-pill text-sm font-semibold transition-colors',
              active ? 'bg-accent-500 pr-1 pl-4' : 'px-4 text-ink-900', active && t.count == null && 'pr-4')}>
            {t.label}
            {t.count != null && (active || showAllCounts) && (
              <span className={cx('tnum flex h-7 min-w-7 items-center justify-center rounded-pill px-1 text-xs font-bold', active ? 'bg-white' : 'bg-glass')}>{t.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
