/** QRIS (EMVCo merchant QR) helpers: read a store's static QRIS and stamp the bill amount on it. */
type Tlv = [id: string, value: string];

/** CRC-16/CCITT-FALSE, as QRIS tag 63 requires. */
export function crc16(s: string) {
  let crc = 0xffff;
  for (let i = 0; i < s.length; i++) {
    crc ^= s.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function parse(s: string): Tlv[] | null {
  const out: Tlv[] = [];
  for (let i = 0; i < s.length;) {
    const id = s.slice(i, i + 2), len = s.slice(i + 2, i + 4);
    if (!/^\d\d$/.test(id) || !/^\d\d$/.test(len) || i + 4 + +len > s.length) return null;
    out.push([id, s.slice(i + 4, i + 4 + +len)]);
    i += 4 + +len;
  }
  return out;
}
const build = (t: Tlv[]) => t.map(([id, v]) => id + String(v.length).padStart(2, '0') + v).join('');

/** The payload and merchant name of a valid QRIS, or null. The CRC check rejects misread scans and non-QRIS codes. */
export function readQris(text: string) {
  const s = text.trim();
  const t = parse(s);
  if (!t || t[0]?.[0] !== '00' || t.at(-1)?.[0] !== '63' || crc16(s.slice(0, -4)) !== s.slice(-4).toUpperCase()) return null;
  return { payload: s, merchantName: t.find(([id]) => id === '59')?.[1] ?? '' };
}

/** Same merchant, marked single-use (tag 01 = 12) with the amount in tag 54, and a fresh CRC. */
export function qrisWithAmount(payload: string, amount: number) {
  const t = (parse(payload) ?? []).filter(([id]) => !['01', '54', '63'].includes(id));
  t.push(['01', '12'], ['54', String(Math.round(amount))]);
  t.sort((a, b) => a[0].localeCompare(b[0]));
  const body = build(t) + '6304';
  return body + crc16(body);
}

/** Reads the QR text from an image file; undefined when no QR is found. */
export async function decodeQrImage(file: Blob) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height)); // big phone photos make jsQR slow
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const ctx = c.getContext('2d')!;
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  const { default: jsQR } = await import('jsqr');
  return jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data;
}
