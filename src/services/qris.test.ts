import { describe, expect, it } from 'vitest';
import { crc16, qrisWithAmount, readQris } from './qris';

// A static QRIS shaped like real ones: 00 version, 01=11 static, 26 merchant account, 52/53/58/59/60, 63 CRC.
const f = (id: string, v: string) => id + String(v.length).padStart(2, '0') + v;
const body = f('00', '01') + f('01', '11') + f('26', f('00', 'ID.CO.EXAMPLE.WWW') + f('01', 'ABC12345')) + f('52', '5812') + f('53', '360') + f('58', 'ID') + f('59', 'Toko Ani') + f('60', 'JAKARTA') + '6304';
const STATIC = body + crc16(body);

describe('qris', () => {
  it('computes CRC-16/CCITT-FALSE', () => expect(crc16('123456789')).toBe('29B1'));

  it('reads a valid static QRIS and rejects a corrupted one', () => {
    expect(readQris(STATIC)).toEqual({ payload: STATIC, merchantName: 'Toko Ani' });
    expect(readQris(STATIC.replace('Toko Ani', 'Toko Anu'))).toBeNull();
    expect(readQris('https://example.com')).toBeNull();
  });

  it('stamps the amount as single-use, keeps the merchant, and stays valid', () => {
    const d = qrisWithAmount(STATIC, 25000);
    expect(readQris(d)).not.toBeNull();
    expect(d).toContain('010212');
    expect(d).not.toContain('010211');
    expect(d).toContain('54052500058'); // amount sits before country code 58
    expect(d).toContain('0017ID.CO.EXAMPLE.WWW');
    // Re-stamping replaces the amount instead of adding a second one.
    const again = qrisWithAmount(d, 7000);
    expect(again).not.toContain('540525000');
    expect(again).toContain('540470005802ID');
  });
});
