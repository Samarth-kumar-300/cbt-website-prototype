'use client';

import { useEffect, useRef, useState } from 'react';
import { DownloadIcon } from './DownloadIcon';
import { DownloadPaperDialog } from './DownloadPaperDialog';

type Props = { label: string; href: string };

// The only client island on the research detail page. It looks like the solid Button (md) but is a real button,
// because it opens a dialog instead of navigating.
export function PaperDownloadButton({ label, href }: Props) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Safari does not focus a button on click, so the dialog cannot rely on document.activeElement to return focus.
  useEffect(() => {
    if (wasOpen.current && !open) buttonRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="btn inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-[8px] whitespace-nowrap rounded-full bg-brand-teal px-6 py-[14px] text-[16px] font-semibold text-content-knockout transition-colors hover:bg-[#0f4548] lg:w-auto"
      >
        {label}
        <DownloadIcon />
      </button>
      {open ? <DownloadPaperDialog href={href} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
