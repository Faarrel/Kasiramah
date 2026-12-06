import type { ReactNode } from 'react';
import { cx } from '../ui/cx';

/** Standard screen surface: gradient panel with a header row and a scrolling body. */
export function Page({ title, actions, tabs, children, className }: { title: string; actions?: ReactNode; tabs?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className="main-surf flex h-full flex-col overflow-hidden rounded-panel">
      <div className="flex flex-wrap items-center gap-3 px-4 pt-4 pb-3 md:px-6 md:pt-5">
        <h1 className="flex min-h-12 items-center text-lg font-bold">{title}</h1>
        {tabs}
        <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>
      </div>
      <div className={cx('scroll-thin min-h-0 flex-1 overflow-y-auto px-4 pb-4 md:px-6 md:pb-6', className)}>{children}</div>
    </section>
  );
}
