import { describe, expect, it } from 'vitest';
import { db } from '../db/schema';
import { decode, encode, exportBackup, importBackup } from './backup';

describe('backup', () => {
  it('export then import restores data, including blobs', async () => {
    await db.categories.add({ id: 'c1', name: 'Kopi', sortOrder: 0 });
    await db.settings.put({ id: 'app' } as never);
    await db.products.add({ id: 'p1', name: 'Espresso', categoryId: 'c1', price: 15000, unit: 'gelas', favorite: false, active: true, trackStock: false, stock: 0, minStock: 0, allowDecimal: false, optionGroups: [] });
    let saved: Blob | undefined;
    await exportBackup({ save: async (b) => { saved = b; } });
    await db.products.clear();
    await db.categories.clear();
    await importBackup(new File([await saved!.text()], 'b.json'));
    expect(await db.categories.get('c1')).toMatchObject({ name: 'Kopi' });
    const p = await db.products.get('p1');
    expect(p?.price).toBe(15000);
  });
  it('blobs survive encode and decode', async () => {
    const enc = await encode({ a: [{ photo: new Blob(['abc'], { type: 'text/plain' }) }] });
    const back = (await decode(JSON.parse(JSON.stringify(enc)))) as { a: { photo: Blob }[] };
    expect(await back.a[0].photo.text()).toBe('abc');
  });
  it('rejects junk', async () => {
    await expect(importBackup(new File(['{"x":1}'], 'b.json'))).rejects.toThrow('valid');
  });
});
