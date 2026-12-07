import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from './cx';

type Variant = 'primary' | 'white' | 'outline' | 'glass' | 'accent' | 'danger' | 'ghost';
const V: Record<Variant, string> = {
  // design.md 7.9: primary is a brand-blue pill; secondary actions are white outline pills.
  primary: 'bg-accent-500 text-on-accent hover:bg-accent-400 h-12 rounded-pill px-6 disabled:bg-gray-200 disabled:text-ink-400 disabled:opacity-100',
  white: 'border border-line bg-white text-ink-900 h-12 rounded-pill px-5',
  accent: 'bg-accent-500 text-on-accent hover:bg-accent-400 h-12 rounded-pill px-5',
  danger: 'bg-danger-400 text-on-accent h-12 rounded-pill px-5',
  outline: 'border border-line bg-white text-ink-900 h-9 rounded-pill px-3 text-xs',
  glass: 'border border-line bg-white text-ink-900 h-10 rounded-pill px-4 text-sm',
  ghost: 'bg-transparent text-ink-900 h-10 rounded-pill px-3 text-sm underline-offset-2',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant; icon?: ReactNode; block?: boolean }

export function Button({ variant = 'primary', icon, block, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={cx('press inline-flex min-h-10 items-center justify-center gap-2 font-bold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40',
      variant === 'outline' || variant === 'glass' || variant === 'ghost' ? 'font-semibold' : 'text-[15px]', V[variant], block && 'w-full', className)} {...rest}>
      {icon}{children}
    </button>
  );
}
