import * as M from '@radix-ui/react-dropdown-menu';
import { ChevronsUpDown, Clock, LogOut, UserRound, Users } from 'lucide-react';
import { useState } from 'react';
import { ShiftDialog } from '../../features/shift/ShiftDialog';
import { logout, useCurrentUser } from '../../store/session';

const item = 'flex h-10 cursor-pointer items-center gap-2 rounded-[10px] px-3 text-sm font-semibold outline-none data-[highlighted]:bg-gray-100';

export function UserMenu() {
  const user = useCurrentUser();
  const [shift, setShift] = useState(false);
  return (
    <>
      <M.Root>
        <M.Trigger className="press flex h-10 shrink-0 items-center gap-1 rounded-pill pr-1" aria-label={`Menu pengguna, ${user?.name ?? ''}`} title={user?.name}>
          <span className="flex h-9 w-9 items-center justify-center rounded-pill bg-accent-500 text-sm font-bold text-on-accent">{user?.name.slice(0, 1).toUpperCase()}</span>
          <ChevronsUpDown size={16} strokeWidth={1.75} />
        </M.Trigger>
        <M.Portal>
          <M.Content align="end" sideOffset={8} className="anim-fade-in z-50 w-52 rounded-card border border-line bg-white p-2 text-ink-900 shadow-pop">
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
