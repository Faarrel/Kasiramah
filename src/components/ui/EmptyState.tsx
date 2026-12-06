import type { ReactNode } from 'react';
export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-pill bg-white/70 text-ink-600">{icon}</div>
      <p className="text-sm font-bold">{title}</p>
      {text && <p className="max-w-xs text-xs font-medium text-ink-900/75">{text}</p>}
      {action}
    </div>
  );
}
