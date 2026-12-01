'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { storyName, storyRole, type AudioStory, type QuoteStory } from '@/lib/testimonial-stories';

/**
 * The viewer for written and audio stories, with the same chrome as VideoDialog: a portal on <body>, a
 * backdrop, a close button above the panel, Escape and backdrop to close, and a page that does not scroll
 * behind it. The panel is never taller than the screen minus the close button's room, so the button stays on
 * screen in landscape; a long quote or transcript scrolls inside the panel.
 * An audio story plays from here: opening the dialog is the press that starts it, and closing it pauses it.
 */
export function StoryDialog({ story, onClose }: { story: QuoteStory | AudioStory; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const transcriptId = useId();
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const name = storyName(story);
  const role = storyRole(story);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  useEffect(() => {
    // Only the press that opened this dialog may start the clip. A blocked start leaves the native controls to do it.
    const el = audio.current;
    if (!el) return;
    Promise.resolve(el.play()).catch(() => {});
    return () => el.pause();
  }, []);

  return createPortal(
    <div className="dialog-backdrop-in fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-3 sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={`${name}, ${role}`} className="dialog-panel-in relative w-full max-w-[640px]">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute -top-12 right-0 flex size-11 items-center justify-center rounded-full bg-white text-content-brand hover:bg-brand-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 5l14 14M19 5 5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <div className="max-h-[calc(100svh-96px)] overflow-y-auto rounded-[16px] bg-white p-5 sm:p-8">
          {story.kind === 'quote' ? (
            <>
              <blockquote className="m-0 text-[18px] leading-[28px] text-text-default">{story.quote.text}</blockquote>
              <div className="mt-6 flex items-center gap-3">
                <Image src={`/images/homepage/avatars/${story.quote.avatar}.webp`} alt="" width={48} height={48} className="size-12 shrink-0 rounded-full" />
                <Person name={name} role={role} />
              </div>
            </>
          ) : (
            <>
              <Person name={name} role={role} />
              <audio
                ref={audio}
                src={story.src}
                controls
                preload="auto"
                onError={() => setFailed(true)}
                aria-label={`Audio, ${name}`}
                className="mt-5 w-full"
              />
              {failed ? (
                <p role="alert" className="m-0 mt-4 rounded-[12px] bg-brand-subtle-bg px-4 py-3 text-[14px] leading-[22px] text-text-default">
                  This audio isn’t loading. Check your connection and try again.
                </p>
              ) : null}
              {story.transcript ? (
                <div className="mt-6 border-t border-[#efeae1] pt-4">
                  <button
                    type="button"
                    aria-expanded={transcriptOpen}
                    aria-controls={transcriptId}
                    onClick={() => setTranscriptOpen((v) => !v)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-full px-3 text-[14px] font-semibold text-content-brand hover:bg-brand-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal"
                  >
                    Transcript
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={transcriptOpen ? 'rotate-180' : ''}>
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  <div id={transcriptId} hidden={!transcriptOpen} className="mt-3">
                    <p className="m-0 text-[16px] leading-[26px] text-text-default">{story.transcript}</p>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Person({ name, role }: { name: string; role: string }) {
  return (
    <div className="flex flex-col">
      <span className="font-heading text-[16px] font-bold leading-[24px] text-brand-teal">{name}</span>
      <span className="text-[14px] leading-[21px] text-[#646871]">{role}</span>
    </div>
  );
}
