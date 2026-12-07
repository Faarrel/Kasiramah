import type { ReactNode } from 'react';
import { cx } from '../ui/cx';
import { HeaderTools } from './TopBar';

/** Header row of the white panel (design.md 6.4): title left, page actions and the shared tools right. */
export function PageHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <div className="flex min-h-16 flex-wrap items-center gap-3 px-4 pt-3 md:px-6 md:pt-4 short:min-h-0 short:pt-2">
      <h1 className="text-xl font-bold tracking-[-0.02em] md:text-[28px] short:text-lg">{title}</h1>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        {actions}
        <span className="hidden md:contents"><HeaderTools /></span>
      </div>
    </div>
  );
}

/** Standard screen: white panel with the header, an optional tab row, and a scrolling body. */
export function Page({ title, actions, tabs, children, className }: { title: string; actions?: ReactNode; tabs?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className="main-surf flex h-full flex-col overflow-hidden rounded-panel">
      <PageHeader title={title} actions={actions} />
      {tabs && <div className="flex px-4 pt-2 md:px-6">{tabs}</div>}
      <div className={cx('scroll-thin min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-4 md:px-6 md:pb-6', className)}>{children}</div>
    </section>
  );
}
