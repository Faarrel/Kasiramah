import type { ReactNode } from 'react';
import { cx } from './cx';

export type ChipTone = 'info' | 'highlight' | 'sky' | 'danger' | 'done' | 'gray' | 'accent' | 'white' | 'ink';
const T: Record<ChipTone, string> = {
  info: 'bg-info-100 text-ink-900', sky: 'bg-info-300 text-ink-900', highlight: 'bg-highlight-400 text-ink-900',
  danger: 'bg-danger-400 text-ink-900', done: 'bg-gray-chip text-ink-500', gray: 'bg-gray-100 text-ink-900',
  accent: 'bg-accent-300 text-accent-700', white: 'bg-white text-ink-900', ink: 'bg-ink-900 text-white',
};

export function Chip({ tone = 'gray', children, className, small }: { tone?: ChipTone; children: ReactNode; className?: string; small?: boolean }) {
  return <span className={cx('inline-flex shrink-0 items-center justify-center gap-1 truncate rounded-pill font-semibold', small ? 'h-6 px-2 text-[11px]' : 'h-7 px-3 text-xs', T[tone], className)}>{children}</span>;
}
