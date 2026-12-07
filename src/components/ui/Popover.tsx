import * as P from '@radix-ui/react-popover';
import type { ReactNode } from 'react';

interface Props { trigger: ReactNode; children: ReactNode; open?: boolean; onOpenChange?: (o: boolean) => void; align?: 'start' | 'center' | 'end'; width?: number }

export function Popover({ trigger, children, open, onOpenChange, align = 'start', width = 280 }: Props) {
  return (
    <P.Root open={open} onOpenChange={onOpenChange}>
      <P.Trigger asChild>{trigger}</P.Trigger>
      <P.Portal>
        <P.Content align={align} sideOffset={8} collisionPadding={12} style={{ width }}
          className="anim-fade-in scroll-thin z-50 max-h-(--radix-popover-content-available-height) overflow-y-auto rounded-card border border-line bg-white p-4 shadow-pop outline-none [&_input]:border-0 [&_input]:bg-gray-100">
          {children}
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}
