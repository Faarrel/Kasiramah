import type { Category, Product } from '../types';
import { downloadBlob } from './share';

export type Sheet = { name: string; rows: Record<string, string | number | undefined>[] };

export async function exportXlsx(sheets: Sheet[], filename: string) {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();
  for (const s of sheets) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(s.rows.length ? s.rows : [{ '-': 'Tidak ada data' }]), s.name.slice(0, 31));
  XLSX.writeFile(wb, filename);
}

export async function exportCsv(rows: Sheet['rows'], filename: string) {
  const XLSX = await import('xlsx');
  const csv = XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(rows));
  downloadBlob(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), filename);
}

const COLS = ['nama', 'kategori', 'harga', 'modal', 'sku', 'barcode', 'satuan', 'lacak_stok', 'stok', 'stok_minimum', 'desimal', 'aktif'] as const;

export function productsToRows(products: Product[], cats: Category[]) {
  return products.map((p) => ({
    nama: p.name, kategori: cats.find((c) => c.id === p.categoryId)?.name ?? '', harga: p.price, modal: p.costPrice ?? 0,
    sku: p.sku ?? '', barcode: p.barcode ?? '', satuan: p.unit, lacak_stok: p.trackStock ? 1 : 0, stok: p.stock, stok_minimum: p.minStock,
    desimal: p.allowDecimal ? 1 : 0, aktif: p.active ? 1 : 0,
  }));
}

export type ImportRow = Partial<Record<(typeof COLS)[number], string>>;

/** Parses a product CSV (header row with the export column names). */
export async function parseProductCsv(file: File): Promise<ImportRow[]> {
  const XLSX = await import('xlsx');
  const wb = XLSX.read(await file.text(), { type: 'string', raw: true });
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: false });
  return rows.map((r) => Object.fromEntries(COLS.map((c) => [c, String(r[c] ?? '').trim()]))).filter((r) => r.nama);
}
