import { APP_NAME } from '../../config';

export function Logo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden>
        <circle cx="18" cy="18" r="18" fill="#1f332c" />
        <path d="M11 11.5l7.5 6.5-7.5 6.5z M18 11.5l7.5 6.5-7.5 6.5z" fill="#6ee7b7" />
      </svg>
      <span className={`text-lg font-extrabold ${dark ? 'text-ink-900' : 'text-on-shell short:hidden'}`}>{APP_NAME}</span>
    </div>
  );
}
