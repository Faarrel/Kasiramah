import * as T from '@radix-ui/react-tooltip';
import { Info } from 'lucide-react';
import type { Card } from './cards';

export function StatCard({ card: c }: { card: Card }) {
  const Icon = c.icon;
  return (
    <div className="flex flex-col gap-2 rounded-card border border-line bg-white p-3">
      <div className="flex items-center gap-1">
        <span className="text-xs font-semibold text-ink-600">{c.label}</span>
        <T.Root>
          <T.Trigger asChild><button type="button" aria-label={`Info ${c.label}`} className="relative flex h-5 w-5 items-center justify-center text-ink-500 before:absolute before:-inset-2.5 before:content-['']"><Info size={13} /></button></T.Trigger>
          <T.Portal><T.Content sideOffset={6} className="z-50 max-w-60 rounded-input bg-ink-900 px-3 py-2 text-xs font-medium text-white shadow-pop">{c.tip}</T.Content></T.Portal>
        </T.Root>
        <span className="ml-auto flex h-8 w-8 items-center justify-center rounded-pill bg-accent-300 text-accent-700"><Icon size={15} /></span>
      </div>
      <span className="tnum truncate text-lg font-bold">{c.value}</span>
      {c.sub && <span className="-mt-1 text-xs font-semibold text-danger-400">{c.sub}</span>}
    </div>
  );
}
