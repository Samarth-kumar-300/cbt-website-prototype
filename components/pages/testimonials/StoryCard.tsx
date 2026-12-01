'use client';

import { useCallback, useRef, useState, type Ref } from 'react';
import { VideoDialog } from '@/components/shared/VideoDialog';
import { storyAriaLabel, storyMeta, storyName, storyRole, type CardStory } from '@/lib/testimonial-stories';
import { AudioMedia, toneAt, VideoMedia, WrittenMedia } from './StoryMedia';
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
export function StoryCard({ story, featured = false, position = 0, ref }: { story: CardStory; featured?: boolean; position?: number; ref?: Ref<HTMLButtonElement> }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement | null>(null);
  const close = useCallback(() => setOpen(false), []);
  useModalPage(open, button);
  const name = storyName(story);
  const role = storyRole(story);
  const headline = featured && story.kind === 'video' ? story.headline : undefined;

  return (
    <>
      <button
        ref={(el) => {
          button.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
        }}
        type="button"
        data-story-card={story.id}
        aria-haspopup="dialog"
        aria-label={storyAriaLabel(story)}
        onClick={() => setOpen(true)}
        className={`group @container m-0 flex w-full cursor-pointer flex-col overflow-hidden rounded-[20px] border-[1.5px] border-[#e4ded4] bg-white text-left shadow-[0px_6px_20px_0px_rgba(15,74,77,0.05)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal ${featured ? 'lg:flex-row' : ''}`}
      >
        <span className={`block w-full ${featured ? 'lg:w-[55%] lg:shrink-0' : ''}`}>
          {story.kind === 'video' ? <VideoMedia story={story} featured={featured} /> : null}
          {story.kind === 'quote' ? <WrittenMedia story={story} featured={featured} /> : null}
          {story.kind === 'audio' ? <AudioMedia tone={toneAt(position)} /> : null}
        </span>
        <span className={`flex min-w-0 flex-1 flex-col px-5 pb-5 pt-4 lg:px-6 ${featured ? 'lg:justify-center lg:px-10 lg:py-8' : ''}`}>
          {headline ? <span className="mb-3 block font-heading text-[20px] font-semibold leading-[28px] text-content-brand lg:text-[24px] lg:leading-[32px]">{headline}</span> : null}
          <span data-slot="name" className="flex min-w-0 items-center gap-2">
            <span className={`min-w-0 truncate font-heading text-[14px] font-bold leading-[21px] ${featured ? 'text-text-default' : 'text-brand-teal'}`}>{name}</span>
            {story.kind === 'audio' && story.sample ? <span className="shrink-0 rounded-full bg-[#f1ece3] px-2 text-[14px] leading-[21px] text-[#646871]">Sample</span> : null}
          </span>
          <span data-slot="role" className={`mb-4 line-clamp-2 min-h-[42px] text-[14px] leading-[21px] text-[#646871] ${featured ? 'lg:min-h-0' : ''}`}>{role}</span>
          <span data-slot="meta" className={`block border-t border-[#efeae1] pt-3 ${featured ? 'mt-1' : 'mt-auto'}`}>
            <span className={`line-clamp-2 text-[14px] leading-[22px] text-[#646871] ${featured ? '' : 'min-h-[44px] @[300px]:min-h-[22px]'}`}>{storyMeta(story)}</span>
          </span>
        </span>
      </button>
      {open && story.kind === 'video' ? <VideoDialog src={story.src} poster={story.poster} title={`${name}, ${role}`} onClose={close} /> : null}
      {open && story.kind !== 'video' ? <StoryDialog story={story} onClose={close} /> : null}
    </>
  );
}
