import { Check, X } from 'lucide-react';
import { create } from 'zustand';
import { cx } from './cx';

interface ToastItem { id: number; text: string; tone: 'ok' | 'error' }
const useToasts = create<{ items: ToastItem[] }>(() => ({ items: [] }));
let n = 0;

export function toast(text: string, tone: ToastItem['tone'] = 'ok') {
  const id = ++n;
  useToasts.setState((s) => ({ items: [...s.items, { id, text, tone }] }));
  setTimeout(() => useToasts.setState((s) => ({ items: s.items.filter((t) => t.id !== id) })), tone === 'error' ? 5000 : 3500);
}
export const toastError = (e: unknown) => toast(e instanceof Error ? e.message : String(e), 'error');

export function ToastViewport() {
  const items = useToasts((s) => s.items);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4">
      {/* Black pill that drops in, so a save is hard to miss (design.md 7.12). */}
      {items.map((t) => (
        <div key={t.id} role="status" className={cx('anim-toast-in flex min-w-72 max-w-md items-center gap-3 rounded-pill py-2 pr-5 pl-2 text-sm font-semibold shadow-pop',
          t.tone === 'error' ? 'bg-danger-400 text-on-accent' : 'bg-ink-900 text-white')}>
          <span className={cx('flex h-8 w-8 shrink-0 items-center justify-center rounded-pill', t.tone === 'error' ? 'bg-white text-danger-400' : 'bg-accent-500 text-on-accent')}>
            {t.tone === 'error' ? <X size={20} strokeWidth={2.5} /> : <Check size={20} strokeWidth={2.5} />}
          </span>
          {t.text}
        </div>
      ))}
    </div>
  );
}
