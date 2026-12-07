import type { ReactNode } from 'react';
import { cx } from './cx';

export interface TabItem<K extends string> { key: K; label: ReactNode; count?: number }
interface Props<K extends string> { items: TabItem<K>[]; value: K; onChange: (k: K) => void; label: string; className?: string; size?: 'md' | 'sm' }

/** Outline pill tabs (design.md 7.1); the active tab is white with a blue count badge. Weight stays the same so tabs never change width on select. */
export function PillTabs<K extends string>({ items, value, onChange, label, className, size = 'md' }: Props<K>) {
  return (
    <div role="tablist" aria-label={label} className={cx('no-scrollbar flex items-center gap-2 overflow-x-auto', size === 'md' ? 'h-10' : 'h-9', className)}>
      {items.map((t) => {
        const active = t.key === value;
        return (
          <button key={t.key} role="tab" type="button" aria-selected={active} onClick={() => onChange(t.key)}
            className={cx('press flex h-full shrink-0 items-center gap-2 rounded-pill border text-sm font-semibold transition-colors',
              active ? 'border-ink-900/20 bg-white text-ink-900' : 'border-line text-ink-500', t.count == null ? 'px-3.5' : 'pr-1.5 pl-3.5')}>
            {t.label}
            {t.count != null && (
              <span className={cx('tnum flex h-[22px] min-w-7 items-center justify-center rounded-pill px-2 text-xs font-semibold transition-colors', active ? 'bg-accent-500 text-on-accent' : 'bg-media text-ink-500')}>{t.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
