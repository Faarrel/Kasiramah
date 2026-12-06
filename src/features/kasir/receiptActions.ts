import { toast, toastError } from '../../components/ui/Toast';
import { db } from '../../db/schema';
import { blobUrl, printLines } from '../../services/printing';
import { customerReceipt, kitchenTicket, toHtml, toText, type ReceiptCtx } from '../../services/receipt';
import { downloadReceiptPng } from '../../services/share';
import { waLink } from '../../services/whatsapp';
import type { Order } from '../../types';

async function ctx(o: Order): Promise<ReceiptCtx> {
  const settings = (await db.settings.get('app'))!;
  const [cashier, table, staff] = await Promise.all([
    db.users.get(o.cashierId), o.tableId ? db.diningTables.get(o.tableId) : undefined, o.staffId ? db.staff.get(o.staffId) : undefined,
  ]);
  return { settings, cashierName: cashier?.name ?? o.cashierName, tableName: table?.name, staffName: staff?.name, showType: settings.business.modules.orderTypes };
}

export async function printReceipt(o: Order) {
  try {
    const c = await ctx(o);
    const used = await printLines(customerReceipt(o, c), c.settings, true);
    if (used === 'bluetooth') toast('Struk dicetak');
  } catch (e) { toastError(e); }
}

export async function printKitchen(o: Order) {
  try {
    const c = await ctx(o);
    const used = await printLines(kitchenTicket(o, c), c.settings);
    if (used === 'bluetooth') toast('Struk dapur dicetak');
  } catch (e) { toastError(e); }
}

export async function receiptText(o: Order) {
  return toText(customerReceipt(o, await ctx(o)));
}

export async function sendWhatsApp(o: Order, phone: string) {
  if (phone.replace(/\D/g, '').length < 8) return toast('Isi nomor WhatsApp yang benar', 'error');
  window.open(waLink(phone, await receiptText(o)), '_blank', 'noopener');
}

export async function downloadPng(o: Order) {
  try {
    const c = await ctx(o);
    await downloadReceiptPng(toHtml(customerReceipt(o, c), c.settings.printer.paperWidth, blobUrl(c.settings.store.logo)), `struk-${o.id}.png`);
  } catch (e) { toastError(e); }
}
