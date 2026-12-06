import { padRow, wrap, type RLine } from '../receipt';

const ESC = 0x1b, GS = 0x1d;

/** Thermal printers want plain ASCII; anything else becomes '?'. */
const ascii = (s: string) => Array.from(s.normalize('NFD').replace(/[̀-ͯ]/g, ''), (c) => (c.charCodeAt(0) < 128 ? c.charCodeAt(0) : 63));

export function toEscPos(lines: RLine[], width: number): Uint8Array {
  const out: number[] = [ESC, 0x40];
  const text = (s: string) => out.push(...ascii(s), 0x0a);
  for (const l of lines) {
    if (l.t === 'div') { out.push(ESC, 0x61, 0); text('-'.repeat(width)); continue; }
    if (l.t === 'feed') { out.push(ESC, 0x64, 3); continue; }
    if (l.t === 'row') {
      out.push(ESC, 0x61, 0, ESC, 0x45, l.bold ? 1 : 0);
      padRow(l.left, l.right, width).forEach(text);
      out.push(ESC, 0x45, 0);
      continue;
    }
    out.push(ESC, 0x61, l.align === 'center' ? 1 : l.align === 'right' ? 2 : 0, ESC, 0x45, l.bold ? 1 : 0);
    if (l.big) out.push(GS, 0x21, 0x11);
    wrap(l.text, l.big ? Math.floor(width / 2) : width).forEach(text);
    if (l.big) out.push(GS, 0x21, 0x00);
    out.push(ESC, 0x45, 0);
  }
  out.push(ESC, 0x64, 2, GS, 0x56, 0x42, 0x00);
  return new Uint8Array(out);
}
