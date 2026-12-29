'use client';

import { Activity, Menu, X, LogOut, LayoutDashboard, User, Globe, Sun, Moon } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { Link, usePathname } from '@/i18n/routing';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/courses', key: 'nav.courses' },
  { href: '/workshops', key: 'nav.workshops' },
  { href: '/news', key: 'nav.news' },
  { href: '/jobs', key: 'nav.jobs' },
  { href: '/articles', key: 'nav.knowledgeBase' },
  { href: '/pricing', key: 'nav.pricing' },
] as const;

function Brand() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="PhysioAI.online">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <Activity className="h-5 w-5" strokeWidth={2.5} />
      </span>
      <span className="text-lg font-bold tracking-tight text-foreground">
        Physio<span className="text-primary">AI</span>
        <span className="font-normal text-muted-foreground">.online</span>
      </span>
    </Link>
  );
}

function UserDropdown({ name, email }: { name?: string | null; email?: string | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const t = useTranslations('header');
  const initial = (name || email || 'U').charAt(0).toUpperCase();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full border border-border bg-background px-2 py-1.5 text-sm font-medium transition-colors hover:bg-accent"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {initial}
        </span>
        <span className="hidden max-w-[120px] truncate sm:inline">{name || email}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute ltr:right-0 rtl:left-0 z-50 mt-2 w-52 rounded-xl border bg-popover p-1.5 shadow-lift"
        >
          <div className="truncate border-b px-3 py-2 text-xs text-muted-foreground">{email}</div>
          <Link
            href="/dashboard"
            role="menuitem"
            className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent"
            onClick={() => setOpen(false)}
          >
            <LayoutDashboard className="h-4 w-4" />
            {t('dashboard')}
          </Link>
          <Link
            href="/dashboard/profile"
            role="menuitem"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent"
            onClick={() => setOpen(false)}
          >
            <User className="h-4 w-4" />
            {t('profile')}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              signOut({ callbackUrl: '/' });
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" />
            {t('signOut')}
          </button>
        </div>
      )}
    </div>
  );
}

function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const otherLocale = locale === 'en' ? 'ar' : 'en';
  const label = locale === 'en' ? 'العربية' : 'English';

  return (
    <Link
      href={pathname}
      locale={otherLocale}
      className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      aria-label={locale === 'en' ? 'Switch to Arabic' : 'Switch to English'}
    >
      <Globe className="h-3.5 w-3.5" />
      {label}
    </Link>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <span className="inline-flex h-9 w-9" aria-hidden="true" />;

  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: session, status } = useSession();
  const isLoggedIn = status === 'authenticated';
  const t = useTranslations('header');
  const pathname = usePathname();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 w-full shrink-0 border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Brand />

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive(item.href)
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
              )}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-1 lg:flex">
          <ThemeToggle />
          <LanguageSwitcher />
          <span className="mx-1.5 hidden h-5 w-px bg-border xl:block" aria-hidden="true" />
          {status === 'loading' ? (
            <span className="inline-flex h-9 w-24" aria-hidden="true" />
          ) : isLoggedIn ? (
            <UserDropdown name={session?.user?.name} email={session?.user?.email} />
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                {t('login')}
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              >
                {t('signup')}
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent lg:hidden"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileMenuOpen ? 'Close menu' : t('openMenu')}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border/70 bg-background shadow-lift lg:hidden"
        >
          <nav className="container-page space-y-1 py-4" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={cn(
                  'block rounded-lg px-3 py-2.5 text-base font-medium transition-colors',
                  isActive(item.href)
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                {t(item.key)}
              </Link>
            ))}

            <div className="mt-3 flex items-center justify-between border-t pt-3">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>

            <div className="mt-3 space-y-2 border-t pt-4">
              {status === 'loading' ? null : isLoggedIn ? (
                <>
                  <div className="flex items-center gap-2 px-1 py-2 text-sm font-medium">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {(session?.user?.name || session?.user?.email || 'U').charAt(0).toUpperCase()}
                    </span>
                    <span className="truncate">{session?.user?.name || session?.user?.email}</span>
                  </div>
                  <Link
                    href="/dashboard"
                    className="flex h-10 w-full items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors hover:bg-accent"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    {t('dashboard')}
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="flex h-10 w-full items-center gap-2 rounded-lg border px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                  >
                    <LogOut className="h-4 w-4" />
                    {t('signOut')}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="flex h-10 w-full items-center justify-center rounded-lg border text-sm font-medium transition-colors hover:bg-accent"
                  >
                    {t('login')}
                  </Link>
                  <Link
                    href="/register"
                    className="flex h-10 w-full items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    {t('signup')}
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
