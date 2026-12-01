'use client';

import { useSyncExternalStore } from 'react';
import { PAGE_SIZE, pageSizeFor } from './storyList';

// Below the sm breakpoint (640 px) the grid is one column, so the page size is smaller.
const PHONE_QUERY = '(max-width: 639.98px)';

// Browsers and test environments without matchMedia fall back to the tablet and desktop size.
const hasMedia = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function';

function subscribe(onChange: () => void) {
  if (!hasMedia()) return () => {};
  const query = window.matchMedia(PHONE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function getSnapshot() {
  return pageSizeFor(hasMedia() && window.matchMedia(PHONE_QUERY).matches);
}

// The server cannot know the screen, so it renders the tablet and desktop size. The browser then corrects it on phones.
function getServerSnapshot() {
  return PAGE_SIZE;
}

/** How many cards a block's grid shows before Show more: 3 on phones, 6 otherwise. Updates when the screen is resized. */
export function usePageSize(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
