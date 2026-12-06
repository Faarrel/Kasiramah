import * as M from '@radix-ui/react-dropdown-menu';
import { Clock, LogOut, UserRound, Users } from 'lucide-react';
import { useState } from 'react';
import { ShiftDialog } from '../../features/shift/ShiftDialog';
import { logout, useCurrentUser } from '../../store/session';

const item = 'flex h-10 cursor-pointer items-center gap-2 rounded-input px-3 text-sm font-semibold outline-none data-[highlighted]:bg-gray-100';

export function UserMenu() {
  const user = useCurrentUser();
  const [shift, setShift] = useState(false);
  return (
    <>
      <M.Root>
        <M.Trigger className="press flex h-11 shrink-0 items-center gap-2 rounded-pill bg-ink-800 pr-1.5 pl-4 text-on-shell short:pl-1.5" aria-label="Menu pengguna">
          <span className="hidden text-left leading-tight sm:block short:hidden">
            <span className="block text-sm font-semibold">{user?.name}</span>
            <span className="block text-[11px] font-medium text-on-shell/60">{user?.role === 'owner' ? 'Pemilik' : 'Kasir'}</span>
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-pill bg-accent-500 text-sm font-bold text-ink-900">{user?.name.slice(0, 1).toUpperCase()}</span>
        </M.Trigger>
        <M.Portal>
          <M.Content align="end" sideOffset={8} className="anim-fade-in z-50 w-52 rounded-card bg-white p-1.5 shadow-pop">
            <M.Item className={item} onSelect={() => setShift(true)}><Clock size={16} />Shift</M.Item>
            <M.Item className={item} onSelect={logout}><Users size={16} />Ganti Pengguna</M.Item>
            <M.Item className={item} onSelect={logout}><LogOut size={16} />Keluar</M.Item>
            <div className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-ink-500"><UserRound size={14} />{user?.name}</div>
          </M.Content>
        </M.Portal>
      </M.Root>
      <ShiftDialog open={shift} onOpenChange={setShift} />
    </>
  );
}
