'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  GitCompare,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useCompare } from '@/components/providers/CompareProvider';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, favoriteIds } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { compareList } = useCompare();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const dashboardHref =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'owner'
      ? '/dashboard/owner'
      : '/dashboard/seeker';

  const navLinks = [
    { href: '/listings', label: 'Explore', icon: Compass },
    { href: '/match', label: 'Smart Match', icon: Sparkles },
    { href: '/compare', label: 'Compare', icon: GitCompare, badge: compareList.length || null },
    { href: '/favorites', label: 'Wishlist', icon: Heart, badge: favoriteIds.length || null },
  ];

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 dark:bg-[#07141A]/90 backdrop-blur-lg shadow-soft py-2.5 border-b border-slate-200/70 dark:border-slate-800'
          : 'bg-white/70 dark:bg-[#07141A]/75 backdrop-blur-md py-3.5 border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1.5" aria-label="Primary Navigation">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#0F5257]/10 text-[#0F5257] dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B2545] dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{link.label}</span>
                {link.badge ? (
                  <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#14B8A6] px-1.5 text-[11px] font-bold text-white">
                    {link.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-[#14B8A6] hover:text-[#0F5257] dark:border-slate-700 dark:bg-[#0D2029] dark:text-slate-200 dark:hover:border-[#14B8A6]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F5257] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A] dark:hover:bg-[#2DD4BF]"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
                <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wide">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={logout}
                title="Logout"
                aria-label="Logout"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-[#0B2545] transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-[#0F5257] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A] dark:hover:bg-[#2DD4BF]"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#0D2029] dark:text-slate-200"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#0D2029] dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07141A]"
          >
            <div className="space-y-1.5 px-4 py-4">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      active
                        ? 'bg-[#0F5257]/10 text-[#0F5257] dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </span>
                    {link.badge ? (
                      <span className="rounded-full bg-[#14B8A6] px-2 py-0.5 text-xs font-bold text-white">
                        {link.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                {user ? (
                  <>
                    <Link
                      href={dashboardHref}
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#0F5257] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      <User className="h-4 w-4" />
                      Dashboard ({user.role})
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600 dark:border-rose-900 dark:text-rose-400"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold dark:border-slate-700"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/register"
                      className="rounded-xl bg-[#0F5257] px-4 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
