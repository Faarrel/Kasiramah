import * as D from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconButton } from './IconButton';

interface Props { open: boolean; onOpenChange: (o: boolean) => void; title: ReactNode; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode }

/** Right-side drawer (full screen on phones). */
export function Drawer({ open, onOpenChange, title, subtitle, children, footer }: Props) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="anim-fade-in fixed inset-0 z-40 bg-shell-base/50" />
        <D.Content className="anim-drawer-in fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-accent-500 shadow-pop outline-none md:w-[440px] md:rounded-l-panel">
          <div className="flex items-start gap-3 p-5 pb-3">
            <div className="min-w-0 flex-1">
              <D.Title className="text-lg font-bold">{title}</D.Title>
              <D.Description className="text-xs font-medium text-ink-600">{subtitle ?? ''}</D.Description>
            </div>
            <D.Close asChild><IconButton label="Tutup" tone="white" size={36}><X size={16} strokeWidth={1.75} /></IconButton></D.Close>
          </div>
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-5 pb-4">{children}</div>
          {footer && <div className="flex flex-wrap gap-2 p-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]">{footer}</div>}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
