import { RECEIPT_CSS } from './receipt';

export function downloadBlob(data: Blob | string, filename: string) {
  const a = document.createElement('a');
  a.href = typeof data === 'string' ? data : URL.createObjectURL(data);
  a.download = filename;
  a.click();
  if (typeof data !== 'string') setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** Renders receipt HTML off screen and downloads it as PNG. */
export async function downloadReceiptPng(html: string, filename: string) {
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;background:#fff';
  host.innerHTML = `<style>${RECEIPT_CSS}</style>${html}`;
  document.body.appendChild(host);
  try {
    const { toPng } = await import('html-to-image');
    const url = await toPng(host.querySelector('.rcpt') as HTMLElement, { pixelRatio: 2, backgroundColor: '#ffffff' });
    downloadBlob(url, filename);
  } finally { host.remove(); }
}
