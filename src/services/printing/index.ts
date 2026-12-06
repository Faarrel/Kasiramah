import { FEATURES } from '../../config';
import type { AppSettings } from '../../types';
import { charsFor, toHtml, type RLine } from '../receipt';
import { browserPrint } from './browser';
import { toEscPos } from './escpos';
import { useBtPrinter, writeBytes } from './bluetooth';

export const blobUrl = (b?: Blob) => (b ? URL.createObjectURL(b) : undefined);

/** Prints with the configured driver. Falls back to browser print when Bluetooth is off or not connected. Returns the driver used. */
export async function printLines(lines: RLine[], s: AppSettings, withLogo = false): Promise<'bluetooth' | 'browser'> {
  const p = s.printer;
  if (FEATURES.bluetoothPrinting && p.driver === 'bluetooth' && useBtPrinter.getState().char) {
    await writeBytes(toEscPos(lines, charsFor(p.paperWidth)));
    return 'bluetooth';
  }
  const logo = withLogo && p.showFields.logo !== false ? blobUrl(s.store.logo) : undefined;
  browserPrint(toHtml(lines, p.paperWidth, logo), p.paperWidth === 58 ? '58mm' : '80mm');
  return 'browser';
}
