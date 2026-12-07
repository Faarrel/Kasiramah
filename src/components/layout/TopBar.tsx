import { Moon, Settings, Sun, WifiOff } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOnline } from '../../hooks/useOnline';
import { cx } from '../ui/cx';
import { IconButton } from '../ui/IconButton';
import { Logo } from './Logo';
import { UserMenu } from './UserMenu';

/** Right side of every header (design.md 6.4): offline flag, theme, settings, current user. `onShell` is the black phone bar. */
export function HeaderTools({ onShell }: { onShell?: boolean }) {
  const online = useOnline();
  const nav = useNavigate();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggleTheme = () => { document.documentElement.classList.toggle('dark', !dark); localStorage.theme = dark ? 'light' : 'dark'; setDark(!dark); };
  const tone = onShell ? 'dark' : 'glass';
  return (
    <div className={cx('flex shrink-0 items-center gap-2', onShell ? 'text-on-shell' : 'text-ink-900')}>
      {!online && <span className="flex h-8 items-center gap-1 rounded-pill bg-danger-400 px-3 text-xs font-semibold text-on-accent"><WifiOff size={14} />Offline</span>}
      <IconButton label={dark ? 'Mode terang' : 'Mode gelap'} tone={tone} onClick={toggleTheme}>{dark ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}</IconButton>
      {!onShell && <IconButton label="Pengaturan" tone={tone} onClick={() => nav('/pengaturan')}><Settings size={18} strokeWidth={1.75} /></IconButton>}
      <UserMenu />
    </div>
  );
}

/** Phone header on the black shell: wordmark plus the tools. Wider screens use the sidebar and page headers. */
export function TopBar() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 px-1 md:hidden">
      <Logo />
      <span className="flex-1" />
      <HeaderTools onShell />
    </header>
  );
}
