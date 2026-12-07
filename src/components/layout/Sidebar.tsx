import { LogOut, PanelLeftClose, PanelLeftOpen, Settings } from 'lucide-react';
import { Fragment, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useSettings, useTerms } from '../../hooks/useSettings';
import { logout } from '../../store/session';
import { cx } from '../ui/cx';
import { navGroups } from './navItems';

const KEY = 'sidebar-wide';

/** Black sidebar (design.md 6.3): logo, icon groups split by dividers, logout pinned at the bottom.
 * A toggle widens it to show labels; the choice is remembered on this device. */
export function Sidebar() {
  const s = useSettings();
  const t = useTerms();
  const [wide, setWide] = useState(() => localStorage.getItem(KEY) === '1');
  const toggle = () => { localStorage.setItem(KEY, wide ? '0' : '1'); setWide(!wide); };
  const groups = [...navGroups(s?.business.modules, t), [{ to: '/pengaturan', label: 'Pengaturan', icon: Settings }]];
  const item = cx('press flex h-11 shrink-0 items-center rounded-[12px] whitespace-nowrap', wide ? 'w-full gap-3 px-3 text-sm font-semibold' : 'w-11 justify-center');
  // Labels are visible when wide, so the name only goes in aria-label/title when slim.
  const name = (label: string) => (wide ? {} : { 'aria-label': label, title: label });
  const Toggle = wide ? PanelLeftClose : PanelLeftOpen;
  return (
    // Same 14px inset in both widths so icons stay at x=36 when toggling; only the labels appear.
    <nav aria-label="Navigasi utama" className={cx('no-scrollbar hidden shrink-0 flex-col items-stretch gap-2 overflow-x-hidden overflow-y-auto px-[14px] py-4 md:flex', wide ? 'w-[208px]' : 'w-[72px]')}>
      <div className="mb-2 flex items-center gap-2.5 pl-0.5">
        <img src="/logo-192.png" width={40} height={40} alt="Lapakasir" className="shrink-0" />
        {wide && <span className="text-lg font-bold tracking-[-0.02em] text-on-shell">Lapakasir</span>}
      </div>
      {groups.map((g, i) => (
        <Fragment key={i}>
          {i > 0 && <span aria-hidden className={cx('my-1 h-px shrink-0 bg-on-shell/15', wide ? 'w-full' : 'ml-2.5 w-6')} />}
          {g.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end {...name(label)}
              className={({ isActive }) => cx(item, isActive ? 'bg-accent-500 text-on-accent' : 'text-side-icon hover:bg-on-shell/10 hover:text-on-shell')}>
              <Icon size={20} strokeWidth={1.75} className="shrink-0" />{wide && label}
            </NavLink>
          ))}
        </Fragment>
      ))}
      <span className="flex-1" />
      <button type="button" onClick={toggle} aria-expanded={wide} {...name('Tampilkan nama menu')} className={cx(item, 'text-side-icon hover:bg-on-shell/10 hover:text-on-shell')}>
        <Toggle size={20} strokeWidth={1.75} className="shrink-0" />{wide && 'Ciutkan'}
      </button>
      <button type="button" onClick={logout} {...name('Keluar')} className={cx(item, 'text-danger-400 hover:bg-on-shell/10')}>
        <LogOut size={20} strokeWidth={1.75} className="shrink-0" />{wide && 'Keluar'}
      </button>
    </nav>
  );
}
