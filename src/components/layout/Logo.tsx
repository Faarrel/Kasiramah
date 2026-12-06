import { APP_NAME } from '../../config';

/** App mark (public/icon.svg, shared with the favicon and PWA icon) plus the app name. */
export function Logo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <img src="/icon.svg" width={36} height={36} alt="" className="rounded-[10px]" />
      <span className={`text-lg font-extrabold ${dark ? 'text-ink-900' : 'text-on-shell short:hidden'}`}>{APP_NAME}</span>
    </div>
  );
}
