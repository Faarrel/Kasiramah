import * as D from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cx } from './cx';
import { IconButton } from './IconButton';

interface Props {
  open: boolean; onOpenChange: (o: boolean) => void;
  title: ReactNode; description?: ReactNode; children: ReactNode; footer?: ReactNode;
  width?: number; className?: string; hideClose?: boolean;
}

/** White panel, radius 28. On phones it docks to the bottom as a sheet. */
export function Dialog({ open, onOpenChange, title, description, children, footer, width = 480, className, hideClose }: Props) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="anim-fade-in fixed inset-0 z-40 bg-shell-base/50" />
        <D.Content
          aria-describedby={description ? undefined : undefined}
          className={cx('fixed z-50 flex max-h-[92dvh] flex-col bg-white shadow-pop outline-none',
            'inset-x-0 bottom-0 rounded-t-panel anim-dialog',
            'md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-panel', className)}
          style={{ width: undefined, ['--w' as string]: `${width}px` }}
        >
          <div className="md:w-[min(var(--w),calc(100vw-32px))] flex max-h-[92dvh] flex-col">
            <div className="flex items-start gap-3 px-5 pt-5 pb-3">
              <div className="min-w-0 flex-1">
                <D.Title className="text-lg font-bold">{title}</D.Title>
                {description ? <D.Description className="mt-1 text-sm font-medium text-ink-500">{description}</D.Description> : <D.Description className="sr-only">{typeof title === 'string' ? title : ''}</D.Description>}
              </div>
              {!hideClose && <D.Close asChild><IconButton label="Tutup" tone="gray" size={36}><X size={16} strokeWidth={1.75} /></IconButton></D.Close>}
            </div>
            <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-5 pb-4">{children}</div>
            {footer && <div className="flex gap-3 border-t border-gray-100 px-5 py-4 pb-[max(16px,env(safe-area-inset-bottom))]">{footer}</div>}
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
