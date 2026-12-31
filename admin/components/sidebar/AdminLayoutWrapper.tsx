'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
import {
  BookOpen,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  X
} from 'lucide-react';
import { apiRequest, getStoredToken } from '@/lib/api';
import { ThemeToggle } from '@/components/ThemeToggle';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/media', label: 'Media Library', icon: ImageIcon },
  { href: '/readme', label: 'README Editor', icon: BookOpen },
  { href: '/resume', label: 'Resume', icon: FileText },
  { href: '/enquiries', label: 'Enquiries', icon: Inbox },
  { href: '/settings', label: 'Site Settings', icon: Settings },
  { href: '/account', label: 'Account', icon: Shield }
];

const BOTTOM_ITEMS = NAV_ITEMS.slice(0, 5);
const PUBLIC_ADMIN_ROUTES = ['/login', '/offline'];

export function AdminLayoutWrapper({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authState, setAuthState] = useState<'checking' | 'authed' | 'guest'>('checking');
  const [authTick, setAuthTick] = useState(0);

  const isPublicRoute = PUBLIC_ADMIN_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  useEffect(() => {
    const saved = localStorage.getItem('gv_admin_sidebar_collapsed');
    if (saved === 'true') setCollapsed(true);

    const onAuthChanged = () => {
      const token = getStoredToken();
      setAuthState(token ? 'authed' : 'guest');
      setAuthTick((t) => t + 1);
    };
    window.addEventListener('gv-auth-changed', onAuthChanged);
    return () => window.removeEventListener('gv-auth-changed', onAuthChanged);
  }, []);

  // Verify session when entering protected routes; never bounce if freshly authed via Bearer token
  useEffect(() => {
    if (isPublicRoute) {
      return;
    }

    let active = true;
    const hasToken = Boolean(getStoredToken());

    if (authState === 'authed' && hasToken) {
      return;
    }

    apiRequest('/auth/me')
      .then(() => {
        if (active) setAuthState('authed');
      })
      .catch(() => {
        if (active) {
          setAuthState('guest');
          router.replace('/login');
        }
      });

    return () => {
      active = false;
    };
  }, [isPublicRoute, pathname, authTick, router]);

  function toggleSidebar() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('gv_admin_sidebar_collapsed', String(next));
      return next;
    });
  }

  async function handleLogout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      setAuthState('guest');
      router.replace('/login');
    }
  }

  if (isPublicRoute) {
    return <>{children}</>;
  }

  if (authState !== 'authed') {
    return (
      <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', color: 'var(--text-secondary)' }}>
        Verifying admin session...
      </div>
    );
  }

  return (
    <div className={`admin-shell${collapsed ? ' sidebar-collapsed' : ''}`}>
      {/* Fixed Persistent Desktop Sidebar (Never reloads on route switch) */}
      <aside className={`admin-sidebar${collapsed ? ' collapsed' : ''}`}>
        <div className="sidebar-head">
          <Link href="/dashboard" className="sidebar-brand" prefetch={true}>
            <span className="brand-badge">GV</span>
            {!collapsed && <span>GAURAV CMS</span>}
          </Link>
          <button
            type="button"
            className="collapse-toggle-btn mono"
            onClick={toggleSidebar}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? '>' : '<'}
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`sidebar-link${active ? ' active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div style={{ marginBottom: 8, display: 'flex', justifyContent: collapsed ? 'center' : 'flex-start', paddingLeft: collapsed ? 0 : 4 }}>
            <ThemeToggle />
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-link"
            style={{ width: '100%', background: 'transparent', border: 'none', color: '#FCA5A5' }}
            title="Logout"
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="mobile-topbar">
          <button
            type="button"
            className="btn"
            style={{ padding: 8 }}
            aria-label="Open navigation drawer"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={18} />
          </button>
          <Link href="/dashboard" className="sidebar-brand" prefetch={true}>
            <span className="brand-badge" style={{ width: 28, height: 28, fontSize: 12 }}>GV</span>
            <span>GAURAV Admin</span>
          </Link>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <ThemeToggle />
            <button type="button" className="btn" style={{ padding: 8 }} onClick={handleLogout} aria-label="Logout">
              <LogOut size={16} />
            </button>
          </div>
        </header>

        <main className="admin-content">{children}</main>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setMobileOpen(false)}>
          <div className="mobile-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span className="sidebar-brand">
                <span className="brand-badge">GV</span>
                <span>GAURAV CMS</span>
              </span>
              <button type="button" className="btn" style={{ padding: 6 }} onClick={() => setMobileOpen(false)}>
                <X size={16} />
              </button>
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={`sidebar-link${active ? ' active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        {BOTTOM_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              className={`bottom-nav-item${active ? ' active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
