import type { ReactNode } from 'react';
import { cx } from './cx';

export type ChipTone = 'info' | 'highlight' | 'sky' | 'danger' | 'done' | 'gray' | 'accent' | 'white' | 'ink';
const T: Record<ChipTone, string> = {
  // design.md 7.10: soft status backgrounds, blue tint for good, red-50 for errors, gray for neutral.
  info: 'bg-media text-ink-900', sky: 'bg-accent-300 text-ink-900', highlight: 'bg-accent-500 text-on-accent',
  danger: 'bg-danger-50 text-danger-400', done: 'bg-media text-ink-500', gray: 'bg-gray-100 text-ink-900',
  accent: 'bg-accent-300 text-ink-900', white: 'border border-line bg-white text-ink-900', ink: 'bg-ink-900 text-white',
};

export function Chip({ tone = 'gray', children, className, small }: { tone?: ChipTone; children: ReactNode; className?: string; small?: boolean }) {
  return <span className={cx('inline-flex shrink-0 items-center justify-center gap-1 truncate rounded-pill font-semibold', small ? 'h-6 px-2 text-[11px]' : 'h-6 px-2.5 text-xs', T[tone], className)}>{children}</span>;
}
