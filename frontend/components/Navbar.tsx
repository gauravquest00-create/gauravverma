'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Download, Menu, X } from 'lucide-react';
import { ResumeRecord, SiteSettings } from '@/lib/types';
import { resolveMediaUrl } from '@/lib/api';
import { ThemeToggle } from '@/components/ThemeToggle';

const NAV_ITEMS = [
  { href: '/projects', label: 'Projects' },
  { href: '/architecture', label: 'Architecture' },
  { href: '/tech-stack', label: 'Tech Stack' },
  { href: '/builds', label: 'Builds' }
];

export function Navbar({
  settings,
  activeResume
}: {
  settings: SiteSettings;
  activeResume: ResumeRecord | null;
}) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [menuOrigin, setMenuOrigin] = useState<{ x: string; y: string }>({
    x: 'calc(100% - 40px)',
    y: '36px'
  });
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      const isTop = currentY < 28;
      setAtTop(isTop);

      if (isTop) {
        setHidden(false);
      } else if (currentY > lastScrollY.current + 8 && currentY > 90) {
        setHidden(true);
      } else if (currentY < lastScrollY.current - 6) {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openMenu = () => {
    if (menuBtnRef.current) {
      const rect = menuBtnRef.current.getBoundingClientRect();
      setMenuOrigin({
        x: `${Math.round(rect.left + rect.width / 2)}px`,
        y: `${Math.round(rect.top + rect.height / 2)}px`
      });
    }
    setOpen(true);
  };

  const resumeHref = activeResume ? resolveMediaUrl(activeResume.url) : '/resume';
  const resumeExternal = Boolean(activeResume?.url);

  const activeHref =
    NAV_ITEMS.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.href ||
    null;

  const pillTargetHref = hoveredHref ?? activeHref;

  const headerClass = [
    'nav-wrap',
    atTop ? 'nav-transparent' : 'nav-scrolled',
    hidden && !open ? 'nav-hidden' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header className={headerClass}>
        <div className="container nav-bar">
          <Link href="/" className="brand-link">
            <span className="brand-mark">{settings.brandInitials || 'GV'}</span>
            <span>{settings.name}</span>
          </Link>

          <nav
            className="nav-links"
            aria-label="Primary"
            onMouseLeave={() => setHoveredHref(null)}
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeHref === item.href;
              const hasPill = pillTargetHref === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  className={`nav-link${isActive ? ' active' : ''}`}
                >
                  {hasPill && (
                    <motion.span
                      layoutId="nav-tab-pill"
                      className="nav-tab-pill"
                      aria-hidden="true"
                      transition={
                        prefersReduced
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 420, damping: 32, mass: 0.65 }
                      }
                    />
                  )}
                  <span className="nav-link-label">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="nav-actions">
            <ThemeToggle />
            {settings.resumeDownloadEnabled && (
              <Link
                href={resumeHref}
                target={resumeExternal ? '_blank' : undefined}
                rel={resumeExternal ? 'noopener noreferrer' : undefined}
                className="nav-resume-btn btn-liquid"
              >
                <Download size={14} />
                <span>{settings.resumeButtonLabel || 'Resume'}</span>
              </Link>
            )}
            <Link href="/contact" className="nav-hire-btn btn-liquid btn-liquid-primary">
              <span>Hire Me</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="mobile-controls">
            <ThemeToggle />
            {settings.resumeDownloadEnabled && (
              <Link
                href={resumeHref}
                target={resumeExternal ? '_blank' : undefined}
                rel={resumeExternal ? 'noopener noreferrer' : undefined}
                className="icon-circle-btn"
                aria-label="Download Resume"
              >
                <Download size={16} />
              </Link>
            )}
            <button
              ref={menuBtnRef}
              type="button"
              className="icon-circle-btn"
              aria-label="Open menu"
              onClick={openMenu}
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-drawer"
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { clipPath: `circle(0px at ${menuOrigin.x} ${menuOrigin.y})`, opacity: 0.85 }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { clipPath: `circle(155% at ${menuOrigin.x} ${menuOrigin.y})`, opacity: 1 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { clipPath: `circle(0px at ${menuOrigin.x} ${menuOrigin.y})`, opacity: 0 }
            }
            transition={{ duration: prefersReduced ? 0.15 : 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="nav-bar">
              <Link href="/" className="brand-link" onClick={() => setOpen(false)}>
                <span className="brand-mark">{settings.brandInitials || 'GV'}</span>
                <span>{settings.name}</span>
              </Link>
              <button
                type="button"
                className="icon-circle-btn"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mobile-drawer-links">
              {[
                { href: '/', label: 'Home' },
                ...NAV_ITEMS,
                { href: '/resume', label: 'Resume' },
                { href: '/contact', label: 'Contact & Hire Me' }
              ].map((item, idx) => {
                const isCurrent =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <motion.div
                    key={item.href}
                    initial={prefersReduced ? false : { opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.24, delay: prefersReduced ? 0 : 0.05 + idx * 0.035 }}
                  >
                    <Link
                      href={item.href}
                      className={`mobile-drawer-link${isCurrent ? ' active' : ''}`}
                      onClick={() => setOpen(false)}
                    >
                      <span>{item.label}</span>
                      <ArrowRight size={16} />
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
