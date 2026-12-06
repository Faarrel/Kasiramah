import { useEffect, useState } from 'react';
import { formatRp } from '../../services/money';
import { qrisWithAmount } from '../../services/qris';

/** The store's QRIS redrawn with this amount filled in. The QR carries its own white margin, so it scans in dark mode too. */
export function QrisCode({ payload, amount }: { payload: string; amount: number }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let live = true;
    import('qrcode').then((q) => q.toDataURL(qrisWithAmount(payload, amount), { margin: 3, width: 352, errorCorrectionLevel: 'M' })).then((u) => { if (live) setUrl(u); });
    return () => { live = false; };
  }, [payload, amount]);
  return url ? <img src={url} alt={`QRIS ${formatRp(amount)}`} className="mx-auto w-48 rounded-input" /> : <div className="skeleton mx-auto h-48 w-48 rounded-input" />;
}
