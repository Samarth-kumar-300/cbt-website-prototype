'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Button, SECONDARY_HOVER } from './Button';
import { Logo } from './Logo';
import { DRAWER_LINKS, HEADER_BG_IMAGE, HEADER_SCROLLED_BG } from './nav-config.generated';
import { PARENT_SIGN_IN, SIGN_IN_MENU } from './sign-in-links';
import { expandIn, staggerIn, useIsoLayoutEffect } from './motion';
import { CHEVRON_TURN, killTweens, MobileNavMenu, NavMenu, resetPanel, revealPanel, RowHighlight, ROW_HOVER, useMenuRows } from './NavMenu';
import { buildPrimaryNav, isActivePath, type NavItem } from './nav-links';

function Chevron({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const NAV = buildPrimaryNav();
const DRAWER_ITEMS: NavItem[] = [
  ...NAV,
  ...DRAWER_LINKS.map((l) => ({ kind: 'link' as const, label: l.label, href: l.href })),
];

export function Header() {
  // The drawer is open only for the route it was opened on, so any navigation (a nav link, the logo,
  // Demo, the back button) closes it without an effect.
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [signIn, setSignIn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname() ?? '';
  const drawer = drawerPath === pathname;
  const closeDrawer = () => setDrawerPath(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const signInRef = useRef<HTMLDivElement>(null);
  const signInRows = useMenuRows();
  const signInEl = useRef<HTMLDivElement | null>(null);
  const { setBox } = signInRows;
  const setSignInMenu = useCallback(
    (el: HTMLDivElement | null) => {
      signInEl.current = el;
      setBox(el);
    },
    [setBox],
  );

  // Enter-only motion for the mobile drawer and its Sign in accordion. Closing is still an instant unmount
  // (and the cleanup stops anything still running); reduced motion skips the whole thing.
  useIsoLayoutEffect(() => {
    const nav = drawerRef.current;
    if (!drawer || !nav) return;
    expandIn(nav, { duration: 0.42 });
    staggerIn(Array.from(nav.children), { y: 10, stagger: 0.03, delay: 0.05 });
    return () => killTweens([nav, ...Array.from(nav.children)]);
  }, [drawer]);
  useIsoLayoutEffect(() => {
    const list = signInRef.current;
    if (!signIn || !list) return;
    expandIn(list, { duration: 0.36 });
    staggerIn(Array.from(list.children), { y: 0, x: -8, stagger: 0.05, delay: 0.08, duration: 0.35 });
    return () => killTweens([list, ...Array.from(list.children)]);
  }, [signIn]);
  // The desktop Sign in menu clip-reveals like the mega panel. It mounts only while open, so mounting is the cue.
  useIsoLayoutEffect(() => {
    const menuEl = signInEl.current;
    if (!menu || !menuEl) return;
    const rows = Array.from(menuEl.querySelectorAll('[role="menuitem"]'));
    revealPanel(menuEl, rows, '16px');
    return () => resetPanel(menuEl, rows);
  }, [menu]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerPath(null);
        setMenu(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, []);

  // The drawer is mobile-only (xl:hidden): close it when the viewport reaches xl so
  // body scroll is restored and the hidden burger does not keep aria-expanded=true.
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 1280px)');
    const onChange = (e: { matches: boolean }) => {
      if (e.matches) setDrawerPath(null);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!drawer) setSignIn(false);
    document.body.style.overflow = drawer ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawer]);

  return (
    <div className="fixed inset-x-0 top-0 z-50 flex flex-col items-center">
      <div
        data-testid="header-pill"
        style={
          {
            '--header-bg': HEADER_BG_IMAGE,
            ...(scrolled ? { backgroundColor: HEADER_SCROLLED_BG } : {}),
          } as CSSProperties
        }
        // Below xl the glass bar is inset 16px and flush with the top, open or closed. `relative` anchors the Inside CognitiveBotics mega menu.
        className={`relative has-[[data-menu-open=true]]:rounded-b-none has-[[data-menu-open=true]]:bg-white! mx-4 flex w-[calc(100%-2rem)] items-center justify-between rounded-b-[16px] rounded-t-none border-[1.5px] border-white/65 bg-[image:var(--header-bg)] px-4 py-3 backdrop-blur-[14px] transition-[background-color,border-radius,box-shadow] duration-300 ease-[var(--ease-out)] motion-reduce:transition-none xl:mx-0 xl:w-full xl:px-16 min-[1440px]:px-[calc((100%-1392px)/2+40px)] ${
          scrolled
            ? 'shadow-[0px_12px_34px_-8px_rgba(16,73,76,0.22)]'
            : 'shadow-[0px_12px_34px_-8px_rgba(214,251,254,0.16)]'
        }`}
      >
        <Link href="/" aria-label="CognitiveBotics home" onClick={closeDrawer} className="hit relative h-[21px] w-[145px] shrink-0 xl:h-[31px] xl:w-[213px]">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center justify-center gap-1.5 min-[1440px]:gap-3 xl:flex">
          {NAV.map((item, i) => (
            <span key={item.label} className="flex items-center gap-1.5 min-[1440px]:gap-3">
              {i > 0 ? <span aria-hidden="true" className="h-4 w-px bg-brand-teal/28" /> : null}
              {item.kind === 'menu' ? (
                <NavMenu item={item} pathname={pathname} />
              ) : (
                <Link
                  href={item.href}
                  aria-current={isActivePath(pathname, item.href) ? 'page' : undefined}
                  className={`nav-link inline-block whitespace-nowrap text-[12px] uppercase tracking-[0.3px] transition-colors min-[1440px]:text-[13px] min-[1440px]:tracking-[0.6px] ${
                    isActivePath(pathname, item.href)
                      ? 'font-bold text-content-brand-secondary'
                      : 'font-semibold text-content-brand hover:text-brand-dark'
                  }`}
                >
                  {item.label}
                </Link>
              )}
            </span>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <div ref={menuRef} className="relative">
            <div className="flex items-stretch rounded-full border-[1.5px] border-brand-teal text-content-brand">
              <Link
                href={PARENT_SIGN_IN.href}
                className={`rounded-l-full py-[11px] pl-5 pr-3 text-[14px] font-semibold tracking-[0.5px] transition-colors ${SECONDARY_HOVER}`}
              >
                Sign in
              </Link>
              <button
                type="button"
                aria-label="Sign in options"
                aria-haspopup="menu"
                aria-expanded={menu}
                onClick={() => setMenu((m) => !m)}
                className={`flex items-center rounded-r-full border-l-[1.5px] border-brand-teal pl-2.5 pr-3.5 transition-colors ${SECONDARY_HOVER}`}
              >
                <Chevron className={`${CHEVRON_TURN} ${menu ? 'rotate-180' : ''}`} />
              </button>
            </div>
            {menu ? (
              <div ref={setSignInMenu} role="menu" {...signInRows.boxProps} className="absolute right-0 top-full mt-2 min-w-[220px] rounded-2xl bg-white p-2 shadow-[0px_0px_20px_rgba(10,13,18,0.14)]">
                <RowHighlight thumbRef={signInRows.thumbRef} />
                {SIGN_IN_MENU.map((it) =>
                  it.href.startsWith('/') ? (
                    <Link key={it.href} role="menuitem" href={it.href} onClick={() => setMenu(false)} {...signInRows.rowProps} className={`relative z-10 block rounded-xl px-4 py-3 text-[14px] font-semibold text-content-brand ${ROW_HOVER}`}>
                      {it.label}
                    </Link>
                  ) : (
                    <a key={it.href} role="menuitem" href={it.href} target="_blank" rel="noopener noreferrer" {...signInRows.rowProps} className={`relative z-10 block rounded-xl px-4 py-3 text-[14px] font-semibold text-content-brand ${ROW_HOVER}`}>
                      {it.label}
                    </a>
                  ),
                )}
              </div>
            ) : null}
          </div>
          <Button href="/try-demo" size="nav">
            Demo
          </Button>
        </div>

        <button
          type="button"
          aria-label={drawer ? 'Close menu' : 'Open menu'}
          aria-expanded={drawer}
          aria-controls="mobile-nav"
          onClick={() => setDrawerPath((p) => (p === pathname ? null : pathname))}
          className="-mr-2 -my-2 flex size-11 shrink-0 flex-col items-center justify-center gap-[5px] text-content-brand xl:hidden"
        >
          {drawer ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 5l14 14M19 5 5 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          ) : (
            <>
              <span className="h-[2px] w-[18px] shrink-0 rounded-[2px] bg-current" />
              <span className="h-[2px] w-[18px] shrink-0 rounded-[2px] bg-current" />
              <span className="h-[2px] w-[18px] shrink-0 rounded-[2px] bg-current" />
            </>
          )}
        </button>
      </div>

      {drawer ? (
        <nav
          ref={drawerRef}
          id="mobile-nav"
          aria-label="Mobile"
          className="mx-4 mt-2 flex max-h-[calc(100dvh-110px)] w-[calc(100%-2rem)] max-w-[1392px] flex-col gap-1 overflow-y-auto rounded-3xl bg-white p-4 shadow-[0px_0px_20px_rgba(10,13,18,0.14)] xl:hidden"
        >
          {DRAWER_ITEMS.map((item) =>
            item.kind === 'menu' ? (
              <MobileNavMenu key={item.label} item={item} pathname={pathname} onNavigate={closeDrawer} />
            ) : (
              <Link
                key={item.href + item.label}
                href={item.href}
                onClick={closeDrawer}
                aria-current={isActivePath(pathname, item.href) ? 'page' : undefined}
                className={`rounded-xl px-4 py-3 text-[16px] uppercase tracking-[0.6px] transition-colors hover:bg-brand-subtle-bg active:bg-brand-subtle-bg ${
                  isActivePath(pathname, item.href) ? 'font-bold text-content-brand-secondary' : 'font-semibold text-content-brand'
                }`}
              >
                {item.label}
              </Link>
            ),
          )}
          <div className="mx-4 my-2 h-px bg-brand-teal-100" aria-hidden="true" />
          <div className="flex flex-col gap-1 px-2">
            <div className="flex min-h-[48px] items-stretch rounded-full border-[1.5px] border-brand-teal text-content-brand">
              <Link
                href={PARENT_SIGN_IN.href}
                onClick={closeDrawer}
                className={`flex flex-1 items-center justify-center rounded-l-full px-6 text-[16px] font-semibold uppercase tracking-[0.6px] transition-colors ${SECONDARY_HOVER}`}
              >
                Sign in
              </Link>
              <button
                type="button"
                aria-label="Sign in options"
                aria-expanded={signIn}
                onClick={() => setSignIn((v) => !v)}
                className={`flex items-center rounded-r-full border-l-[1.5px] border-brand-teal px-4 transition-colors ${SECONDARY_HOVER}`}
              >
                <span className={`${CHEVRON_TURN} ${signIn ? 'rotate-180' : ''}`}>
                  <Chevron />
                </span>
              </button>
            </div>
            {signIn ? (
              <div ref={signInRef} className="flex flex-col gap-1">
                {SIGN_IN_MENU.map((it) =>
                  it.href.startsWith('/') ? (
                    <Link key={it.href} href={it.href} onClick={closeDrawer} className="rounded-xl px-4 py-3 text-center text-[15px] font-semibold text-content-brand hover:bg-brand-subtle-bg">
                      {it.label}
                    </Link>
                  ) : (
                    <a key={it.href} href={it.href} target="_blank" rel="noopener noreferrer" className="rounded-xl px-4 py-3 text-center text-[15px] font-semibold text-content-brand hover:bg-brand-subtle-bg">
                      {it.label}
                    </a>
                  ),
                )}
              </div>
            ) : null}
          </div>
          <div className="px-2 pb-2 pt-1" onClick={closeDrawer}>
            <Button href="/try-demo" size="md" className="w-full uppercase tracking-[0.6px]">
              Demo
            </Button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
