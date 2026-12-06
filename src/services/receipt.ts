import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { APP_NAME } from '../config';
import type { AppSettings, Order, PayMethod } from '../types';
import { discountValue, formatQty, formatRp, lineGross } from './money';

/** One receipt model, rendered as text (WhatsApp), HTML (print, PNG) and ESC/POS (Bluetooth). */
export type RLine =
  | { t: 'text'; text: string; align?: 'left' | 'center' | 'right'; bold?: boolean; big?: boolean }
  | { t: 'row'; left: string; right: string; bold?: boolean }
  | { t: 'div' }
  | { t: 'feed' };

export const METHOD_LABEL: Record<PayMethod, string> = { cash: 'Tunai', qris: 'QRIS', transfer: 'Transfer', kasbon: 'Kasbon', points: 'Poin' };
export const TYPE_LABEL = { dine_in: 'Dine In', take_away: 'Take Away', delivery: 'Delivery' } as const;
export const fmtDateTime = (iso: string) => format(new Date(iso), 'd MMM yyyy HH:mm', { locale: localeId });

export interface ReceiptCtx { settings: AppSettings; cashierName?: string; tableName?: string; staffName?: string; showType: boolean }

const show = (s: AppSettings, k: string) => s.printer.showFields[k] !== false;

export function customerReceipt(o: Order, c: ReceiptCtx): RLine[] {
  const s = c.settings;
  const L: RLine[] = [{ t: 'text', text: s.store.name || APP_NAME, align: 'center', bold: true, big: true }];
  if (show(s, 'address') && s.store.address) L.push({ t: 'text', text: s.store.address, align: 'center' });
  if (show(s, 'phone') && s.store.phone) L.push({ t: 'text', text: s.store.phone, align: 'center' });
  for (const h of s.printer.headerLines.filter(Boolean)) L.push({ t: 'text', text: h, align: 'center' });
  L.push({ t: 'div' }, { t: 'row', left: `#${o.id}`, right: fmtDateTime(o.paidAt ?? o.createdAt) });
  if (show(s, 'cashier') && c.cashierName) L.push({ t: 'row', left: 'Kasir', right: c.cashierName });
  if (c.staffName) L.push({ t: 'row', left: 'Petugas', right: c.staffName });
  if (c.showType) L.push({ t: 'row', left: 'Jenis', right: TYPE_LABEL[o.type] });
  if (show(s, 'table') && c.tableName) L.push({ t: 'row', left: 'Meja', right: c.tableName });
  if (show(s, 'customer') && o.customerName) L.push({ t: 'row', left: 'Pelanggan', right: o.customerName });
  L.push({ t: 'div' });
  for (const l of o.lines) {
    const g = lineGross(l);
    L.push({ t: 'text', text: l.name, bold: true });
    L.push({ t: 'row', left: `  ${formatQty(l.quantity, l.unit)} x ${formatRp(g / l.quantity)}`, right: formatRp(g) });
    if (show(s, 'options')) for (const op of l.options) L.push({ t: 'text', text: `  + ${op.optionName}` });
    if (show(s, 'notes') && l.note) L.push({ t: 'text', text: `  * ${l.note}` });
    if (l.discount) L.push({ t: 'row', left: `  Diskon ${l.discount.type === 'percent' ? l.discount.value + '%' : ''}`.trimEnd(), right: '-' + formatRp(discountValue(g, l.discount)) });
  }
  L.push({ t: 'div' }, { t: 'row', left: 'Subtotal', right: formatRp(o.subtotal) });
  const orderDisc = o.discountAmount - o.lines.reduce((sum, l) => sum + discountValue(lineGross(l), l.discount), 0);
  if (orderDisc > 0) L.push({ t: 'row', left: o.voucherCode ? `Diskon (${o.voucherCode})` : 'Diskon', right: '-' + formatRp(orderDisc) });
  if (o.serviceAmount) L.push({ t: 'row', left: s.tax.serviceName, right: '+' + formatRp(o.serviceAmount) });
  if (o.taxAmount) L.push({ t: 'row', left: `${s.tax.name} (${s.tax.rate}%)`, right: '+' + formatRp(o.taxAmount) });
  if (o.roundingAmount) L.push({ t: 'row', left: 'Pembulatan', right: formatRp(o.roundingAmount) });
  L.push({ t: 'row', left: 'TOTAL', right: formatRp(o.total), bold: true });
  if (show(s, 'payments') && o.payments.length) {
    L.push({ t: 'div' });
    let change = 0;
    for (const p of o.payments) {
      L.push({ t: 'row', left: METHOD_LABEL[p.method], right: formatRp(p.tendered ?? p.amount) });
      change += (p.tendered ?? p.amount) - p.amount;
    }
    L.push({ t: 'row', left: 'Kembalian', right: formatRp(change) });
  } else if (o.paymentStatus === 'unpaid') L.push({ t: 'text', text: 'BELUM DIBAYAR', align: 'center', bold: true });
  if (o.note) L.push({ t: 'text', text: `Catatan: ${o.note}` });
  L.push({ t: 'div' });
  for (const f of s.printer.footerLines.filter(Boolean)) L.push({ t: 'text', text: f, align: 'center' });
  L.push({ t: 'text', text: `Dibuat dengan ${APP_NAME}`, align: 'center' }, { t: 'feed' });
  return L;
}

export function kitchenTicket(o: Order, c: Omit<ReceiptCtx, 'settings'>): RLine[] {
  const L: RLine[] = [
    { t: 'text', text: `ANTRIAN ${o.queueNo}`, align: 'center', bold: true, big: true },
    ...(c.showType ? [{ t: 'text', text: TYPE_LABEL[o.type], align: 'center', bold: true } as RLine] : []),
    { t: 'row', left: c.tableName ? `Meja ${c.tableName}` : o.customerName || '-', right: format(new Date(o.updatedAt), 'HH:mm') },
    { t: 'row', left: `#${o.id}`, right: o.customerName && c.tableName ? o.customerName : '' },
    { t: 'div' },
  ];
  for (const l of o.lines) {
    L.push({ t: 'text', text: `${formatQty(l.quantity, l.unit)} x ${l.name}`, bold: true });
    for (const op of l.options) L.push({ t: 'text', text: `   + ${op.optionName}` });
    if (l.note) L.push({ t: 'text', text: `   * ${l.note}` });
  }
  if (o.note) L.push({ t: 'div' }, { t: 'text', text: `Catatan: ${o.note}`, bold: true });
  L.push({ t: 'feed' });
  return L;
}

export const charsFor = (paper: 58 | 80) => (paper === 58 ? 32 : 48);

export function wrap(text: string, width: number): string[] {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= width) cur += ' ' + w;
    else { out.push(cur); cur = w; }
    while (cur.length > width) { out.push(cur.slice(0, width)); cur = cur.slice(width); }
  }
  return out.length || cur ? [...out, cur] : [''];
}

export function padRow(left: string, right: string, width: number): string[] {
  const room = width - right.length - 1;
  const lefts = wrap(left, Math.max(8, room));
  const last = lefts.pop() ?? '';
  return [...lefts, last + ' '.repeat(Math.max(1, width - last.length - right.length)) + right];
}

/** Plain text for WhatsApp. Bold uses *...*. */
export function toText(lines: RLine[]): string {
  return lines.map((l) => {
    if (l.t === 'div') return '--------------------------';
    if (l.t === 'feed') return '';
    if (l.t === 'row') return l.bold ? `*${l.left}: ${l.right}*` : `${l.left.trim()}: ${l.right}`;
    return l.bold ? `*${l.text.trim()}*` : l.text;
  }).join('\n').trim();
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** HTML body for print and PNG. Styled by .rcpt rules in globals.css (and inlined for PNG). */
export function toHtml(lines: RLine[], paper: 58 | 80, logoUrl?: string): string {
  const body = lines.map((l) => {
    if (l.t === 'div') return '<hr/>';
    if (l.t === 'feed') return '';
    if (l.t === 'row') return `<div class="r${l.bold ? ' b' : ''}"><span>${esc(l.left)}</span><span>${esc(l.right)}</span></div>`;
    return `<div class="${[l.bold && 'b', l.big && 'big'].filter(Boolean).join(' ')}" style="text-align:${l.align ?? 'left'}">${esc(l.text)}</div>`;
  }).join('');
  return `<div class="rcpt" style="width:${paper === 58 ? 48 : 72}mm">${logoUrl ? `<img src="${logoUrl}" alt="" class="logo"/>` : ''}${body}</div>`;
}

export const RECEIPT_CSS = `.rcpt{font:12px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#111;background:#fff;padding:4mm 2mm;box-sizing:border-box}
.rcpt .r{display:flex;justify-content:space-between;gap:8px}.rcpt .b{font-weight:700}.rcpt .big{font-size:20px;line-height:1.2}
.rcpt hr{border:0;border-top:1px dashed #111;margin:4px 0}.rcpt .logo{display:block;max-width:60%;max-height:20mm;margin:0 auto 4px}
.rcpt span:first-child{white-space:pre-wrap}`;
