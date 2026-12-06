import * as S from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { Children, forwardRef, isValidElement, type InputHTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { cx } from './cx';

/** Labelled control. `required` adds a red star; the form itself still has to block saving. */
export function Field({ label, children, hint, error, className, required }: { label: ReactNode; children: ReactNode; hint?: ReactNode; error?: ReactNode; className?: string; required?: boolean }) {
  return (
    <label className={cx('flex flex-col gap-1', className)}>
      <span className="text-xs font-semibold text-ink-600">{label}{required && <><span aria-hidden className="ml-0.5 text-danger-400">*</span><span className="sr-only"> (wajib)</span></>}</span>
      {children}
      {hint && <span className="text-xs font-medium text-ink-500">{hint}</span>}
      {error && <span role="alert" className="rounded-input bg-danger-400/25 px-3 py-1 text-xs font-semibold text-ink-900">{error}</span>}
    </label>
  );
}

/** Full width unless the caller sets a width. */
const withWidth = (c?: string) => (c && /(^|\s)(w-|min-w-|flex-1)/.test(c) ? c : cx('w-full', c));

export const inputCls = 'h-11 rounded-input border border-line bg-white px-3 text-sm font-medium text-ink-900 placeholder:text-ink-500 outline-none focus-visible:outline-2 disabled:opacity-60';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...p }, ref) {
  return <input ref={ref} className={cx(inputCls, withWidth(className))} {...p} />;
});

const EMPTY = '__empty__'; // Radix reserves '' for "nothing selected", but our filters use '' for "all"
const enc = (v: string) => (v === '' ? EMPTY : v);
type OptionProps = { value?: string | number; children?: ReactNode };

/** Custom dropdown. Takes <option> children like a native select; onChange gets the chosen value. */
export function Select({ value, onChange, children, className, disabled, placeholder = 'Pilih', 'aria-label': ariaLabel }: { value: string | number; onChange: (v: string) => void; children: ReactNode; className?: string; disabled?: boolean; placeholder?: string; 'aria-label'?: string }) {
  const opts = Children.toArray(children).filter(isValidElement).map((o) => {
    const p = (o as ReactElement<OptionProps>).props;
    return { value: String(p.value ?? p.children), label: p.children };
  });
  return (
    // Radix shows the placeholder for value ''; keep '' as a real choice when an option uses it.
    <S.Root value={String(value) === '' && !opts.some((o) => o.value === '') ? '' : enc(String(value))} onValueChange={(v) => onChange(v === EMPTY ? '' : v)} disabled={disabled}>
      <S.Trigger aria-label={ariaLabel} className={cx(inputCls, 'flex items-center justify-between gap-2 text-left data-[placeholder]:text-ink-500', withWidth(className))}>
        <span className="truncate"><S.Value placeholder={placeholder} /></span>
        <S.Icon className="shrink-0 text-ink-500"><ChevronDown size={16} /></S.Icon>
      </S.Trigger>
      <S.Portal>
        <S.Content position="popper" sideOffset={6} collisionPadding={12}
          className="anim-fade-in z-50 max-h-[min(320px,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-card bg-white p-1.5 shadow-pop">
          <S.Viewport>
            {opts.map((o) => (
              <S.Item key={o.value} value={enc(o.value)}
                className="flex h-10 cursor-pointer select-none items-center gap-3 rounded-input px-3 text-sm font-semibold outline-none data-[highlighted]:bg-gray-100 data-[state=checked]:text-accent-700">
                <S.ItemText>{o.label}</S.ItemText>
                <S.ItemIndicator className="ml-auto"><Check size={16} /></S.ItemIndicator>
              </S.Item>
            ))}
          </S.Viewport>
        </S.Content>
      </S.Portal>
    </S.Root>
  );
}
