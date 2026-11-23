'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SECONDARY_HOVER } from '@/components/shared/Button';
import { isValidEmail } from '@/lib/contact-form';

type Props = { href: string; onClose: () => void };

const COPY = {
  title: 'Get the research paper',
  body: 'Enter your email and the PDF opens in a new tab.',
  label: 'Email address',
  placeholder: 'name@example.com',
  submit: 'Open research paper',
  emptyError: 'Enter your email address',
  invalidError: 'Enter a valid email address, like name@example.com',
  successTitle: 'Your research paper is open in a new tab',
  successBody: 'To save a copy, use the download button in the PDF viewer. If the tab did not open, use the link below.',
  openPdf: 'Open PDF',
  close: 'Close',
} as const;

// Same selector and trap as ApplyDialog and VideoDialog. Kept as a local copy so the existing dialogs are untouched.
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
const PRIMARY =
  'flex w-full cursor-pointer items-center justify-center rounded-full bg-brand-teal px-6 py-4 text-[18px] font-semibold text-content-knockout transition-colors hover:bg-[#0f4548]';
const SECONDARY = `flex w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] border-brand-teal bg-transparent px-6 py-[14px] text-[18px] font-semibold text-content-brand transition-colors ${SECONDARY_HOVER}`;

export function DownloadPaperDialog({ href, onClose }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const successTitleRef = useRef<HTMLHeadingElement>(null);
  const [view, setView] = useState<'form' | 'success'>('form');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    if (view === 'form') inputRef.current?.focus();
    else successTitleRef.current?.focus();
  }, [view]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!value) return setError(COPY.emptyError);
    if (!isValidEmail(value)) return setError(COPY.invalidError);
    // Open the tab right here, before any await: browsers only allow a new tab straight from the user's submit.
    // The email goes nowhere yet (no backend in this prototype).
    window.open(href, '_blank', 'noopener,noreferrer');
    setView('success');
  };

  return (
    <div
      className="dialog-backdrop-in fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[rgba(10,13,18,0.28)] p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={view === 'form' ? 'paper-title' : 'paper-success-title'}
        className="dialog-panel-in relative w-full max-w-[520px] rounded-[24px] border border-white bg-brand-subtle-bg px-6 py-8 shadow-[0px_20px_48px_rgba(10,13,18,0.18)] lg:px-8"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 flex size-11 cursor-pointer items-center justify-center rounded-full text-brand-teal transition-colors hover:bg-brand-teal-100 focus-visible:bg-brand-teal-100"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        {view === 'form' ? (
          <>
            <h2 id="paper-title" className="pr-10 font-heading text-[24px] font-semibold leading-[32px] text-brand-dark">
              {COPY.title}
            </h2>
            <p id="paper-body" className="mt-3 text-[16px] leading-[24px] text-text-default lg:text-[18px] lg:leading-[27px]">
              {COPY.body}
            </p>
            <form noValidate onSubmit={onSubmit} className="mt-6 flex flex-col gap-5">
              <div className="flex flex-col">
                <label htmlFor="paper-email" className="mb-1 font-heading text-[16px] font-bold text-brand-teal">
                  {COPY.label}
                </label>
                <input
                  ref={inputRef}
                  id="paper-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder={COPY.placeholder}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'paper-email-error' : 'paper-body'}
                  className={`w-full rounded-[8px] border bg-white px-3 py-2 text-[16px] text-text-secondary shadow-[0px_1px_1px_0px_rgba(10,13,18,0.05)] placeholder:text-[#9ca3af] focus:border-brand-teal focus:outline-none ${
                    error ? 'border-error' : 'border-brand-teal-100'
                  }`}
                />
                {error ? (
                  <p id="paper-email-error" role="alert" className="error-in mt-1 text-[14px] text-error">
                    {error}
                  </p>
                ) : null}
              </div>
              <button type="submit" className={PRIMARY}>
                {COPY.submit}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2
              id="paper-success-title"
              ref={successTitleRef}
              tabIndex={-1}
              className="text-balance pr-10 font-heading text-[24px] font-semibold leading-[32px] text-brand-teal focus:outline-none"
            >
              {COPY.successTitle}
            </h2>
            <p className="mt-3 text-[16px] leading-[24px] text-text-default lg:text-[18px] lg:leading-[27px]">{COPY.successBody}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={href} target="_blank" rel="noopener noreferrer" className={PRIMARY}>
                {COPY.openPdf}
              </a>
              <button type="button" onClick={onClose} className={SECONDARY}>
                {COPY.close}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
