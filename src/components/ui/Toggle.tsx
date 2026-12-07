import { cx } from './cx';

export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className={cx('press relative h-7 w-12 shrink-0 rounded-pill transition-colors disabled:opacity-40', checked ? 'bg-ink-900' : 'bg-ink-400/60')}>
      <span className={cx('absolute top-1 h-5 w-5 rounded-pill bg-white transition-all', checked ? 'left-6' : 'left-1')} />
    </button>
  );
}
