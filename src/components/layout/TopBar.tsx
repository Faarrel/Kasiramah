import { Moon, Settings, Sun, WifiOff } from 'lucide-react';
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSettings, useTerms } from '../../hooks/useSettings';
import { useOnline } from '../../hooks/useOnline';
import { cx } from '../ui/cx';
import { IconButton } from '../ui/IconButton';
import { Logo } from './Logo';
import { navItems } from './navItems';
import { UserMenu } from './UserMenu';

export function TopBar() {
  const s = useSettings();
  const t = useTerms();
  const online = useOnline();
  const nav = useNavigate();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggleTheme = () => { document.documentElement.classList.toggle('dark', !dark); localStorage.theme = dark ? 'light' : 'dark'; setDark(!dark); };
  return (
    <header className="flex h-11 shrink-0 items-center gap-2 lg:gap-3">
      <Logo />
      <nav aria-label="Navigasi utama" className="no-scrollbar ml-1 hidden h-11 min-w-0 items-center gap-1 overflow-x-auto rounded-pill bg-ink-800 p-1 md:flex">
        {navItems(s?.business.modules, t).map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end aria-label={label} title={label}
            className={({ isActive }) => cx('press group flex h-9 shrink-0 items-center gap-2 rounded-pill px-3 text-sm font-semibold', isActive ? 'bg-accent-500 text-ink-900' : 'text-on-shell/85')}>
            {({ isActive }) => <><Icon size={18} strokeWidth={1.75} /><span className={cx('short:hidden', !isActive && 'hidden xl:inline')}>{label}</span></>}
          </NavLink>
        ))}
      </nav>
      <div className="flex-1" />
      {!online && <span className="flex h-8 items-center gap-1 rounded-pill bg-danger-400 px-3 text-xs font-semibold text-ink-900"><WifiOff size={14} />Offline</span>}
      <IconButton label={dark ? 'Mode terang' : 'Mode gelap'} tone="dark" size={44} onClick={toggleTheme}>{dark ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}</IconButton>
      <IconButton label="Pengaturan" tone="dark" size={44} onClick={() => nav('/pengaturan')} className="hidden md:inline-flex"><Settings size={18} strokeWidth={1.75} /></IconButton>
      <UserMenu />
    </header>
  );
}
