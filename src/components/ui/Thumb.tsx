import { useBlobUrl } from '../../hooks/useBlobUrl';
import { cx } from './cx';

/** Product photo, or initials, on the light gray media tile (design.md 7.2). */
export function Thumb({ name, photo, size, className }: { name: string; photo?: Blob; size?: number; className?: string }) {
  const url = useBlobUrl(photo);
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <div className={cx('flex shrink-0 items-center justify-center overflow-hidden rounded-thumb bg-media text-lg font-bold text-ink-500', className)}
      style={size ? { width: size, height: size } : undefined}>
      {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : initials}
    </div>
  );
}
