import { APP_NAME } from '../config';
import { db } from '../db/schema';

/** Seam for a future cloud backup. v1 ships the local file provider only. */
export interface BackupProvider {
  save(data: Blob, filename: string): Promise<void>;
}

export const localFileProvider: BackupProvider = {
  async save(data, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(data);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
};

const BLOB = '__blob__';
const toDataUrl = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(b); });

export async function encode(v: unknown): Promise<unknown> {
  if (v instanceof Blob) return { [BLOB]: await toDataUrl(v) };
  if (Array.isArray(v)) return Promise.all(v.map(encode));
  if (v && typeof v === 'object') return Object.fromEntries(await Promise.all(Object.entries(v).map(async ([k, x]) => [k, await encode(x)])));
  return v;
}
export async function decode(v: unknown): Promise<unknown> {
  if (v && typeof v === 'object' && !Array.isArray(v) && BLOB in v) return (await fetch((v as Record<string, string>)[BLOB])).blob();
  if (Array.isArray(v)) return Promise.all(v.map(decode));
  if (v && typeof v === 'object') return Object.fromEntries(await Promise.all(Object.entries(v).map(async ([k, x]) => [k, await decode(x)])));
  return v;
}

export async function exportBackup(provider: BackupProvider = localFileProvider) {
  const tables: Record<string, unknown> = {};
  for (const t of db.tables) tables[t.name] = await encode(await t.toArray());
  const json = JSON.stringify({ app: APP_NAME, version: 1, exportedAt: new Date().toISOString(), tables });
  await provider.save(new Blob([json], { type: 'application/json' }), `${APP_NAME.toLowerCase().replace(/\s+/g, '-')}-backup-${new Date().toISOString().slice(0, 10)}.json`);
}

/** Replaces all data with the backup. Validates before touching the database. */
export async function importBackup(file: File) {
  let parsed: { app?: string; tables?: Record<string, unknown[]> };
  try { parsed = JSON.parse(await file.text()); } catch { throw new Error('File bukan backup yang valid.'); }
  if (!parsed.tables || typeof parsed.tables !== 'object' || !Array.isArray(parsed.tables.settings)) throw new Error('File bukan backup yang valid.');
  const known = new Set(db.tables.map((t) => t.name));
  const data: Record<string, unknown[]> = {};
  for (const [name, rows] of Object.entries(parsed.tables)) {
    if (!known.has(name) || !Array.isArray(rows)) continue;
    data[name] = (await decode(rows)) as unknown[];
  }
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) { await t.clear(); if (data[t.name]?.length) await t.bulkAdd(data[t.name]); }
  });
}

export async function wipeAll() {
  await db.transaction('rw', db.tables, async () => { for (const t of db.tables) await t.clear(); });
}
