import { ChevronRight, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import * as D from '@radix-ui/react-dialog';
import { PageHeader } from '../../components/layout/Page';
import { useMedia } from '../../hooks/useMedia';
import { useSettings } from '../../hooks/useSettings';
import { totalsFor } from '../../db/repositories/orders';
import { formatRp } from '../../services/money';
import { useCart } from '../../store/cart';
import { MenuSection } from './MenuSection';
import { OrderPanel } from './OrderPanel';

export function KasirPage() {
  const wide = useMedia('(min-width: 560px)');
  return (
    // One white panel (design.md 6.2): menu left, gray side panel right. Phones keep the panel in a bottom sheet.
    <section className="main-surf flex h-full flex-col overflow-hidden rounded-panel">
      <div className="max-md:sr-only"><PageHeader title="Kasir" /></div>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-5 px-4 pt-4 md:grid-cols-[minmax(0,1fr)_280px] md:px-6 md:pt-2 md:pb-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_clamp(340px,30vw,420px)] short:pt-3 short:pb-3">
        <MenuSection />
        {wide ? <aside className="min-h-0"><OrderPanel /></aside> : <MobileCheckout />}
      </div>
    </section>
  );
}

/** Phone: floating bar opens the order panel as a bottom sheet. */
function MobileCheckout() {
  const [open, setOpen] = useState(false);
  const s = useSettings();
  const c = useCart();
  if (!s) return null;
  const total = totalsFor(c, s).total;
  return (
    <D.Root open={open} onOpenChange={setOpen}>
      <D.Trigger className="press fixed inset-x-3 bottom-[76px] z-30 flex h-14 items-center gap-3 rounded-pill bg-accent-500 px-4 text-on-accent shadow-pop">
        <span className="relative"><ShoppingCart size={20} strokeWidth={1.75} />{c.lines.length > 0 && <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-pill bg-on-accent px-1 text-[11px] font-bold text-accent-500">{c.lines.length}</span>}</span>
        <span className="text-sm font-semibold">{c.lines.length} Item</span>
        <span className="tnum ml-auto text-sm font-bold">{formatRp(total)}</span>
        <span className="flex items-center gap-1 text-sm font-bold">Checkout<ChevronRight size={16} /></span>
      </D.Trigger>
      <D.Portal>
        <D.Overlay className="anim-fade-in fixed inset-0 z-40 bg-shell-base/50" />
        <D.Content className="anim-sheet-up fixed inset-x-0 bottom-0 z-40 h-[92dvh] outline-none" aria-describedby={undefined}>
          <D.Title className="sr-only">Detail Pesanan</D.Title>
          <span aria-hidden className="absolute top-2 left-1/2 z-10 h-1 w-9 -translate-x-1/2 rounded-pill bg-gray-200" />
          <OrderPanel onClose={() => setOpen(false)} />
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
