'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { RevealStagger } from '@/components/shared/RevealStagger';
import type { Story } from '@/lib/testimonial-stories';
import { StoryCard } from './StoryCard';
import { ShowMoreButton } from './ShowMoreButton';
import { pageStories, splitFeatured } from './storyList';
import { usePageSize } from './usePageSize';

/**
 * One block of stories: the featured story (if any) full width above, then a grid of fixed-size cards.
 * Video, written and audio stories are all cards in the same grid. The grid shows 3 cards on a phone and 6
 * otherwise; Show more reveals the rest at once and moves focus to the first new card. Audio is never featured.
 */
export function StoryBlock({ stories }: { stories: readonly Story[] }) {
  const { featured, rest } = splitFeatured(stories);
  const [expanded, setExpanded] = useState(false);
  const size = usePageSize();
  const { shown, hidden } = pageStories(rest, expanded, size);
  const gridId = useId();
  const grid = useRef<HTMLDivElement>(null);
  // Index of the first card that Show more adds. Set when the button is pressed, used once the cards exist.
  const focusIndex = useRef<number | null>(null);

  useEffect(() => {
    if (focusIndex.current === null) return;
    grid.current?.querySelectorAll<HTMLElement>('[data-story-card]')[focusIndex.current]?.focus();
    focusIndex.current = null;
  }, [expanded]);

  return (
    <div className="flex flex-col gap-6">
      {featured ? (
        <RevealStagger className="w-full">
          <div data-story-featured>
            <StoryCard story={featured} featured />
          </div>
        </RevealStagger>
      ) : null}
      {shown.length > 0 ? (
        <div id={gridId} ref={grid} data-story-grid>
          <RevealStagger className="grid w-full grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((s, i) => (
              <StoryCard key={s.id} story={s} position={i} />
            ))}
          </RevealStagger>
        </div>
      ) : null}
      {hidden > 0 ? (
        <ShowMoreButton
          hidden={hidden}
          controls={gridId}
          onPress={() => {
            focusIndex.current = shown.length;
            setExpanded(true);
          }}
        />
      ) : null}
    </div>
  );
}
