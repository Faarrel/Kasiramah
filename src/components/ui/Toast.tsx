import { Check, X } from 'lucide-react';
import { create } from 'zustand';
import { cx } from './cx';

interface ToastItem { id: number; text: string; tone: 'ok' | 'error' }
const useToasts = create<{ items: ToastItem[] }>(() => ({ items: [] }));
let n = 0;

export function toast(text: string, tone: ToastItem['tone'] = 'ok') {
  const id = ++n;
  useToasts.setState((s) => ({ items: [...s.items, { id, text, tone }] }));
  setTimeout(() => useToasts.setState((s) => ({ items: s.items.filter((t) => t.id !== id) })), tone === 'error' ? 5000 : 2600);
}
export const toastError = (e: unknown) => toast(e instanceof Error ? e.message : String(e), 'error');

export function ToastViewport() {
  const items = useToasts((s) => s.items);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4">
      {items.map((t) => (
        <div key={t.id} role="status" className={cx('anim-fade-in flex max-w-md items-center gap-2 rounded-pill px-4 py-2.5 text-sm font-semibold shadow-pop', t.tone === 'error' ? 'bg-danger-400 text-ink-900' : 'bg-ink-900 text-white')}>
          {t.tone === 'error' ? <X size={16} /> : <Check size={16} />}{t.text}
        </div>
      ))}
    </div>
  );
}
