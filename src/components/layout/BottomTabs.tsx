import { NavLink } from 'react-router-dom';
import { useSettings } from '../../hooks/useSettings';
import { cx } from '../ui/cx';
import { bottomItems } from './navItems';

export function BottomTabs() {
  const s = useSettings();
  return (
    <nav aria-label="Navigasi utama" className="flex shrink-0 gap-1 rounded-pill bg-ink-800 p-1 md:hidden">
      {bottomItems(s?.business.modules).map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end className={({ isActive }) => cx('press flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-pill text-[11px] font-semibold', isActive ? 'bg-accent-500 text-ink-900' : 'text-on-shell/85')}>
          <Icon size={18} strokeWidth={1.75} />{label}
        </NavLink>
      ))}
    </nav>
  );
}
