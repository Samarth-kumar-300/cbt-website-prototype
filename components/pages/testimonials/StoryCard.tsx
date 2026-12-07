'use client';

import { useCallback, useRef, useState, type Ref } from 'react';
import { storyAriaLabel, storyMeta, storyName, storyRole, type CardStory } from '@/lib/testimonial-stories';
import { InlinePlayer } from './InlinePlayer';
import { AudioMedia, toneAt, WrittenMedia } from './StoryMedia';
import { StoryDialog } from './StoryDialog';
import { useModalPage } from './useModalPage';

/**
 * One story, as a single button. Every card has the same width and height whatever its type or text: a 16:9
 * media zone, then a body whose lines are all reserved (one for the name, 2 for the role, the meta row at the
 * bottom). The card is a container, so the meta row reserves a second line only when the card is too narrow
 * for the longest meta text. Pressing it opens the viewer; nothing loads or plays before that.
 * `featured` lays the same anatomy out with more room: sideways from lg, stacked below.
 * `position` picks the tint of an audio card's panel, so neighbours differ.
 */
export function StoryCard({ story, featured = false, large = false, position = 0, ref }: { story: CardStory; featured?: boolean; /** Bigger text, for the Home and Pricing row. */ large?: boolean; position?: number; ref?: Ref<HTMLButtonElement> }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement | null>(null);
  const close = useCallback(() => setOpen(false), []);
  useModalPage(open, button);
  const name = storyName(story);
  const role = storyRole(story);
  const headline = featured && story.kind === 'video' ? story.headline : undefined;

  const shell = `group @container m-0 flex w-full flex-col overflow-hidden rounded-[20px] border-[1.5px] border-[#e4ded4] bg-white text-left shadow-[0px_6px_20px_0px_rgba(15,74,77,0.05)] ${featured ? 'lg:flex-row' : ''}`;
  const mediaWrap = `block w-full ${featured ? 'lg:w-[55%] lg:shrink-0' : ''}`;
  const setRef = (el: HTMLButtonElement | null) => {
    button.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  const body = (
    <span className={`flex min-w-0 flex-1 flex-col px-5 pb-5 pt-4 lg:px-6 ${featured ? 'lg:justify-center lg:px-10 lg:py-8' : ''}`}>
      {headline ? <span className="mb-3 block font-heading text-[20px] font-semibold leading-[28px] text-content-brand lg:text-[24px] lg:leading-[32px]">{headline}</span> : null}
      <span data-slot="name" className="flex min-w-0 items-center gap-2">
        <span className={`min-w-0 truncate font-heading font-bold ${large ? 'text-[18px] leading-[28px]' : 'text-[14px] leading-[21px]'} ${featured ? 'text-text-default' : 'text-brand-teal'}`}>{name}</span>
        {story.kind === 'audio' && story.sample ? <span className="shrink-0 rounded-full bg-[#f1ece3] px-2 text-[14px] leading-[21px] text-[#646871]">Sample</span> : null}
      </span>
      <span data-slot="role" className={`mb-4 line-clamp-2 ${large ? 'min-h-[48px] text-[16px] leading-[24px]' : 'min-h-[42px] text-[14px] leading-[21px]'} text-[#646871] ${featured ? 'lg:min-h-0' : ''}`}>{role}</span>
      <span data-slot="meta" className={`block border-t border-[#efeae1] pt-3 ${featured ? 'mt-1' : 'mt-auto'}`}>
        <span className={`line-clamp-2 ${large ? 'text-[16px] leading-[24px]' : 'text-[14px] leading-[22px]'} text-[#646871] ${featured ? '' : 'min-h-[44px] @[300px]:min-h-[22px]'}`}>{storyMeta(story)}</span>
      </span>
    </span>
  );

  // Video plays inside its own card, so the card is not one button: the picture is the play button.
  if (story.kind === 'video') {
    return (
      <div data-story-card={story.id} tabIndex={-1} className={`${shell} focus:outline-none`}>
        <span className={mediaWrap}>
          <InlinePlayer story={story} featured={featured} playRef={setRef} label={storyAriaLabel(story)} />
        </span>
        {body}
      </div>
    );
  }

  return (
    <>
      <button
        ref={setRef}
        type="button"
        data-story-card={story.id}
        aria-haspopup="dialog"
        aria-label={storyAriaLabel(story)}
        onClick={() => setOpen(true)}
        className={`${shell} cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal`}
      >
        <span className={mediaWrap}>
          {story.kind === 'quote' ? <WrittenMedia story={story} featured={featured} /> : null}
          {story.kind === 'audio' ? <AudioMedia tone={toneAt(position)} /> : null}
        </span>
        {body}
      </button>
      {open ? <StoryDialog story={story} onClose={close} /> : null}
    </>
  );
}
