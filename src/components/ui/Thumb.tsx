import { useBlobUrl } from '../../hooks/useBlobUrl';
import { cx } from './cx';

const TINTS = ['bg-accent-300', 'bg-info-100', 'bg-highlight-400/60', 'bg-info-300/60', 'bg-danger-400/40', 'bg-gray-200'];

/** Product photo, or a flat tinted tile with initials. */
export function Thumb({ name, photo, size, className }: { name: string; photo?: Blob; size?: number; className?: string }) {
  const url = useBlobUrl(photo);
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const tint = TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
  return (
    <div className={cx('flex shrink-0 items-center justify-center overflow-hidden rounded-thumb border-[3px] border-white text-lg font-extrabold text-ink-600', !url && tint, className)}
      style={size ? { width: size, height: size } : undefined}>
      {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : initials}
    </div>
  );
}
