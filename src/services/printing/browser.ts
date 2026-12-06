import { RECEIPT_CSS } from '../receipt';

/** Prints an HTML fragment in a hidden iframe so the app UI never shows on paper. */
export function browserPrint(html: string, page: '58mm' | '80mm' | 'A4') {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  Object.assign(frame.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  const size = page === 'A4' ? 'A4' : `${page} auto`;
  doc.open();
  doc.write(`<!doctype html><html><head><meta charset="utf-8"><style>@page{size:${size};margin:${page === 'A4' ? '12mm' : '0'}}body{margin:0}${RECEIPT_CSS}
table{border-collapse:collapse;width:100%;font:11px system-ui,sans-serif}td,th{border-bottom:1px solid #ddd;padding:4px;text-align:left}h1,h2{font:700 16px system-ui,sans-serif;margin:12px 0 6px}</style></head><body>${html}</body></html>`);
  doc.close();
  const go = () => {
    frame.contentWindow!.focus();
    frame.contentWindow!.print();
    setTimeout(() => frame.remove(), 1000);
  };
  const imgs = Array.from(doc.images);
  if (imgs.every((i) => i.complete)) setTimeout(go, 50);
  else Promise.all(imgs.map((i) => new Promise((r) => { i.onload = i.onerror = r; }))).then(go);
}
