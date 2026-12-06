import { ChevronRight, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import * as D from '@radix-ui/react-dialog';
import { useMedia } from '../../hooks/useMedia';
import { useModule, useSettings } from '../../hooks/useSettings';
import { totalsFor } from '../../db/repositories/orders';
import { formatRp } from '../../services/money';
import { useCart } from '../../store/cart';
import { MenuSection } from './MenuSection';
import { OrderLineSection } from './OrderLineSection';
import { OrderPanel } from './OrderPanel';

export function KasirPage() {
  const openBill = useModule('openBill');
  const wide = useMedia('(min-width: 560px)');
  return (
    <div className="grid h-full gap-3 md:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_clamp(320px,26vw,380px)]">
      <section className="main-surf flex min-h-0 flex-col overflow-hidden rounded-panel">
        {openBill && <OrderLineSection />}
        <MenuSection />
      </section>
      {wide ? <aside className="min-h-0"><OrderPanel /></aside> : <MobileCheckout />}
    </div>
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
      <D.Trigger className="press fixed inset-x-3 bottom-[76px] z-30 flex h-14 items-center gap-3 rounded-pill bg-ink-900 px-4 text-white shadow-pop">
        <span className="relative"><ShoppingCart size={20} />{c.lines.length > 0 && <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-pill bg-accent-500 px-1 text-[11px] font-bold text-ink-900">{c.lines.length}</span>}</span>
        <span className="text-sm font-semibold">{c.lines.length} Item</span>
        <span className="tnum ml-auto text-sm font-bold">{formatRp(total)}</span>
        <span className="flex items-center gap-1 text-sm font-bold">Checkout<ChevronRight size={16} /></span>
      </D.Trigger>
      <D.Portal>
        <D.Overlay className="anim-fade-in fixed inset-0 z-40 bg-shell-base/50" />
        <D.Content className="anim-sheet-up fixed inset-x-0 bottom-0 z-40 h-[92dvh] outline-none" aria-describedby={undefined}>
          <D.Title className="sr-only">Order Details</D.Title>
          <OrderPanel />
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
