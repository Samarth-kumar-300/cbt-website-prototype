'use client';

import { useEffect, useRef, useState } from 'react';
import { SECONDARY_HOVER } from '@/components/shared/Button';
import type { JumpLink } from './sections';

// Same look as the design system's outline and solid buttons (components/shared/Button.tsx).
const BASE =
  'inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full border-[1.5px] px-5 text-[16px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal';
const OUTLINE = `border-brand-teal bg-transparent text-content-brand ${SECONDARY_HOVER}`;
const CURRENT = 'border-brand-teal bg-brand-teal text-content-knockout hover:bg-[#0f4548]';

/** Space below the bar, so a section counts as current once its heading is comfortably on screen. */
const SETTLE_PX = 24;

/**
 * Anchor links to each group. It sits just under the fixed header. The group in view fills in, so a
 * visitor can see where they are, and the bar reads as navigation rather than as a filter. One group needs no bar.
 */
export function JumpBar({ links }: { links: readonly JumpLink[] }) {
  const [current, setCurrent] = useState(links[0]?.id);
  const bar = useRef<HTMLElement>(null);
  const ids = links.map((l) => l.id).join('|');

  useEffect(() => {
    const order = ids ? ids.split('|') : [];
    if (order.length < 2) return;
    let frame = 0;
    const update = () => {
      const headerPx = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;
      const line = headerPx + (bar.current?.offsetHeight ?? 0) + SETTLE_PX;
      let next = order[0];
      for (const id of order) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) next = id;
      }
      setCurrent(next);
    };
    // Scheduled, not run at once: a state change inside the effect body would re-render before paint.
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ids]);

  if (links.length < 2) return null;
  return (
    <nav
      ref={bar}
      aria-label="Jump to a group"
      className="sticky top-[var(--header-h)] z-20 -mx-5 flex gap-2 overflow-x-auto mt-1 bg-white px-5 pb-3 pt-2 lg:mt-0 lg:py-3 [scrollbar-width:none] lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {links.map((l) => {
        const on = l.id === current;
        return (
          <a
            key={l.id}
            href={`#${l.id}`}
            aria-current={on ? 'true' : undefined}
            onClick={() => setCurrent(l.id)}
            className={`${BASE} ${on ? CURRENT : OUTLINE}`}
          >
            {l.label}
          </a>
        );
      })}
    </nav>
  );
}
