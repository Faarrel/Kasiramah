/** Photos are stored as files but go into backups as base64 (about a third bigger), so each is kept under this size. */
export const MAX_PHOTO_BYTES = 100 * 1024;

/** Lowers quality, then size, until the encoded image fits maxBytes. Returns the smallest attempt if nothing fits. */
export async function fitUnder(encode: (side: number, quality: number) => Promise<Blob>, side: number, maxBytes: number): Promise<Blob> {
  let best: Blob | undefined;
  for (let s = side; s >= 120; s = Math.round(s * 0.75)) {
    for (const q of [0.82, 0.68, 0.55]) {
      const b = await encode(s, q);
      if (!best || b.size < best.size) best = b;
      if (b.size <= maxBytes) return b;
    }
  }
  return best!;
}

/** Downscales a photo to at most `max` px and `maxBytes`. WebP keeps PNG transparency (logos) at a fraction of the size;
 * browsers that cannot encode WebP keep JPEG as JPEG and everything else as PNG. */
export async function shrinkImage(file: Blob, max = 480, maxBytes = MAX_PHOTO_BYTES): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const webp = document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp');
  const type = webp ? 'image/webp' : file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
  const encode = (side: number, q: number) => {
    const scale = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise<Blob>((res) => c.toBlob((b) => res(b ?? file), type, q));
  };
  return fitUnder(encode, max, maxBytes);
}
