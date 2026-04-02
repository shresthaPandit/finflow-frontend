'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { TrendingUp, LayoutDashboard, FileText, Users, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/records',   icon: FileText,        label: 'Records'   },
  { href: '/users',     icon: Users,           label: 'Users', adminOnly: true },
];

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth();
  const pathname = usePathname();

  const visible = NAV.filter(n => !n.adminOnly || isAdmin);

  return (
    <aside className="w-56 h-screen sticky top-0 flex flex-col border-r"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>

      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--accent)' }}>
          <TrendingUp size={14} className="text-white" strokeWidth={2.5} />
        </div>
        <span className="font-bold text-base tracking-tight" style={{ color: 'var(--text)' }}>FinFlow</span>
      </div>

      {/* Label */}
      <div className="px-5 pt-5 pb-2">
        <p className="text-xs font-semibold tracking-widest uppercase mono"
          style={{ color: 'var(--text-subtle)', letterSpacing: '0.1em' }}>
          Navigation
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5">
        {visible.map(({ href, icon: Icon, label }) => {
          const active = pathname.startsWith(href);
          return (
            <Link key={href} href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                active ? '' : 'hover:bg-white/5'
              )}
              style={active
                ? { background: 'var(--accent-dim)', color: 'var(--accent)', borderLeft: '2px solid var(--accent)', paddingLeft: 10 }
                : { color: 'var(--text-muted)' }}>
              <Icon size={15} strokeWidth={active ? 2.2 : 1.8} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t p-3" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1"
          style={{ background: 'var(--surface-2)' }}>
          <div className="w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0 mono"
            style={{ background: 'var(--accent)', color: '#fff' }}>
            {user?.name?.[0]?.toUpperCase() ?? '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: 'var(--text)' }}>{user?.name}</p>
            <p className="text-xs truncate mono" style={{ color: 'var(--text-subtle)' }}>{user?.role}</p>
          </div>
        </div>
        <button onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs transition-all hover:bg-red-500/8 font-medium"
          style={{ color: 'var(--text-subtle)' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-subtle)')}>
          <LogOut size={13} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
