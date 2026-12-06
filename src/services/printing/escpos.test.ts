import { describe, expect, it } from 'vitest';
import { toEscPos } from './escpos';
import { padRow, toText, type RLine } from '../receipt';

const sample: RLine[] = [
  { t: 'text', text: 'ANTRIAN 7', align: 'center', bold: true, big: true },
  { t: 'div' },
  { t: 'row', left: 'Kopi', right: 'Rp20.000' },
  { t: 'feed' },
];

describe('escpos', () => {
  it('builds the expected bytes', () => {
    const b = Array.from(toEscPos(sample, 32));
    expect(b.slice(0, 2)).toEqual([0x1b, 0x40]);
    // center, bold, double size, text
    expect(b.slice(2, 11)).toEqual([0x1b, 0x61, 1, 0x1b, 0x45, 1, 0x1d, 0x21, 0x11]);
    expect(String.fromCharCode(...b.slice(11, 20))).toBe('ANTRIAN 7');
    expect(String.fromCharCode(...b)).toContain('-'.repeat(32));
    expect(String.fromCharCode(...b)).toContain('Kopi' + ' '.repeat(32 - 4 - 8) + 'Rp20.000');
    expect(b.slice(-4)).toEqual([0x1d, 0x56, 0x42, 0]);
  });
  it('replaces non-ascii', () => {
    const b = toEscPos([{ t: 'text', text: 'Stok ∞ café' }], 32);
    expect(String.fromCharCode(...b)).toContain('Stok ? cafe');
  });
  it('pads and wraps rows', () => {
    expect(padRow('a', 'b', 5)).toEqual(['a   b']);
    expect(padRow('Nasi Goreng Spesial Pakai Telur', 'Rp32.000', 20).at(-1)!.endsWith('Rp32.000')).toBe(true);
  });
  it('text receipt', () => {
    expect(toText(sample)).toContain('*ANTRIAN 7*');
    expect(toText(sample)).toContain('Kopi: Rp20.000');
  });
});
