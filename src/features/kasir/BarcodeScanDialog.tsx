import { useEffect, useRef, useState } from 'react';
import { Dialog } from '../../components/ui/Dialog';

interface Detector { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> }
declare global { interface Window { BarcodeDetector?: new (o?: { formats: string[] }) => Detector } }

export const canScanCamera = () => typeof window !== 'undefined' && !!window.BarcodeDetector && !!navigator.mediaDevices?.getUserMedia;

export function BarcodeScanDialog({ open, onOpenChange, onCode }: { open: boolean; onOpenChange: (o: boolean) => void; onCode: (c: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (!open || !window.BarcodeDetector) return;
    let stream: MediaStream | undefined;
    let stop = false;
    const det = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code'] });
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (stop) return;
        video.current!.srcObject = stream;
        await video.current!.play();
        while (!stop) {
          const codes = await det.detect(video.current!).catch(() => []);
          if (codes[0]) { onCode(codes[0].rawValue); onOpenChange(false); return; }
          await new Promise((r) => setTimeout(r, 250));
        }
      } catch { setErr('Kamera tidak bisa dibuka. Izinkan akses kamera atau pakai scanner.'); }
    })();
    return () => { stop = true; stream?.getTracks().forEach((t) => t.stop()); };
  }, [open, onCode, onOpenChange]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Scan Barcode" description="Arahkan kamera ke barcode." width={440}>
      {err ? <p role="alert" className="rounded-input bg-danger-400/25 p-3 text-sm font-semibold">{err}</p>
        : <video ref={video} muted playsInline className="aspect-[4/3] w-full rounded-card bg-ink-900 object-cover" />}
    </Dialog>
  );
}
