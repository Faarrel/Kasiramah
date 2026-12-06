/** Downscales a photo so IndexedDB and backups stay small. JPEGs stay JPEG; anything else (PNG logos) stays PNG to keep transparency. */
export async function shrinkImage(file: Blob, max = 480): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
  return new Promise((res) => c.toBlob((b) => res(b ?? file), type, 0.85));
}
