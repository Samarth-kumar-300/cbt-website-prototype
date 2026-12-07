'use client';

import { useId, useState } from 'react';
import type { Film } from '@/lib/films';
import { FilmPlayer } from './FilmPlayer';
import { Reveal } from './Reveal';
import { TextReveal } from './TextReveal';

type Props = { heading: string; body: string; label: string; film: Film };

function ArrowRight() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14m0 0-6-6m6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Lavender film band: heading, line of copy and a watch button on the left, the film on the right. The button starts the film in place. */
export function FilmFeature({ heading, body, label, film }: Props) {
  const headingId = useId();
  const [signal, setSignal] = useState(0);
  return (
    <section aria-labelledby={headingId} style={{ background: '#f4e6f2' }} className="[overflow-wrap:anywhere]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-14 lg:flex-row lg:items-center lg:gap-16 lg:px-24 lg:py-[84px]">
        <div className="flex flex-col items-start gap-4 lg:w-[38%] lg:shrink-0 lg:gap-5">
          <TextReveal
            as="h2"
            split="words"
            trigger="scroll"
            id={headingId}
            className="font-heading text-[24px] font-semibold leading-[32px] text-brand-teal lg:text-[40px] lg:leading-[48px]"
          >
            {heading}
          </TextReveal>
          <p className="max-w-[420px] text-[14px] leading-[22px] text-text-default lg:text-[18px] lg:leading-[27px]">{body}</p>
          <button
            type="button"
            onClick={() => setSignal((n) => n + 1)}
            className="btn mt-2 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand-teal px-6 py-[14px] text-[16px] font-semibold text-content-knockout transition-colors hover:bg-[#0f4548]"
          >
            {label}
            <ArrowRight />
          </button>
        </div>
        <Reveal className="w-full lg:flex-1">
          <FilmPlayer film={film} startSignal={signal} />
        </Reveal>
      </div>
    </section>
  );
}
