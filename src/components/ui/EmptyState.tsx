import type { ReactNode } from 'react';
export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
      <div className="text-ink-400 [&_svg]:h-10 [&_svg]:w-10 [&_svg]:stroke-[1.5]">{icon}</div>
      <p className="text-[15px] font-semibold">{title}</p>
      {text && <p className="max-w-xs text-[13px] text-ink-500">{text}</p>}
      {action}
    </div>
  );
}
