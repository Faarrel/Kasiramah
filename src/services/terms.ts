import type { ItemNoun } from '../types';

/** All business vocabulary goes through here. */
export function terms(noun: ItemNoun) {
  const lower = noun.toLowerCase();
  return {
    item: noun,
    pick: `Pilih ${noun}`,
    manage: `Kelola ${noun}`,
    search: (barcode: boolean) => (barcode ? `Scan barcode atau cari ${lower}...` : `Cari ${lower}...`),
    best: `${noun} Terlaris`,
    notFound: `${noun} tidak ditemukan`,
    lower,
    /** Option groups are called Varian for retail. */
    option: noun === 'Produk' ? 'Varian' : 'Opsi',
  };
}
export type Terms = ReturnType<typeof terms>;
