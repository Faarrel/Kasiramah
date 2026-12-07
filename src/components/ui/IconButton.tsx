import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from './cx';

type Tone = 'glass' | 'white' | 'dark' | 'accent' | 'black' | 'gray' | 'remove';
const T: Record<Tone, string> = {
  glass: 'border border-line bg-white text-ink-900',
  white: 'border border-line bg-white text-ink-900',
  dark: 'bg-ink-800 text-on-shell',
  black: 'bg-ink-900 text-white',
  accent: 'bg-accent-500 text-on-accent',
  gray: 'bg-gray-100 text-ink-900',
  remove: 'bg-white text-ink-900 border border-line',
};

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { label: string; tone?: Tone; size?: number; children: ReactNode }

/** Circular icon-only button. `label` becomes aria-label. Hit area is at least 40px. */
export function IconButton({ label, tone = 'glass', size = 40, className, children, type = 'button', style, ...rest }: IconButtonProps) {
  return (
    <button type={type} aria-label={label} title={label}
      className={cx('press relative inline-flex shrink-0 items-center justify-center rounded-pill disabled:cursor-not-allowed disabled:opacity-40',
        size < 40 && 'before:absolute before:-inset-[6px] before:content-[""]', T[tone], className)}
      style={{ width: size, height: size, ...style }} {...rest}>
      {children}
    </button>
  );
}
