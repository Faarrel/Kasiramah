import { APP_NAME } from '../../config';

/** App mark (resized from public/Lapakasir Logo.png, like the favicon and PWA icons) plus the wordmark. */
export function Logo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <img src="/logo-192.png" width={36} height={36} alt="" />
      <span className={`text-lg font-bold tracking-[-0.02em] ${dark ? 'text-ink-900' : 'text-on-shell'}`}>{APP_NAME}</span>
    </div>
  );
}
