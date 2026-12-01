import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { sampleAudio, sampleQuote, sampleVideo } from '@/components/pages/testimonials/kit-fixtures';
import type { Story } from '@/lib/testimonial-stories';
import { StoryBlock } from '@/components/pages/testimonials/StoryBlock';

afterEach(cleanup);

/** n card stories, alternating video and written. */
const cards = (n: number, lead: boolean): Story[] =>
  Array.from({ length: n }, (_, i) => {
    const story = i % 2 === 0 ? sampleVideo(i) : sampleQuote(i);
    return i === 0 && lead ? { ...story, lead: true } : story;
  });
const gridCards = () => document.querySelectorAll('[data-story-grid] [data-story-card]');
const gridIds = () => [...gridCards()].map((c) => c.getAttribute('data-story-card'));

describe('StoryBlock', () => {
  it('shows a single story as the featured slot, with no grid', () => {
    render(<StoryBlock stories={[sampleVideo(0)]} />);
    expect(document.querySelector('[data-story-featured] [data-story-card]')).not.toBeNull();
    expect(document.querySelector('[data-story-grid]')).toBeNull();
  });
  it('keeps the featured story out of the grid', () => {
    render(<StoryBlock stories={cards(5, true)} />);
    expect(document.querySelectorAll('[data-story-featured] [data-story-card]')).toHaveLength(1);
    expect(gridCards()).toHaveLength(4);
    expect(document.querySelector('[data-story-featured]')!.querySelector('[data-story-card]')!.getAttribute('data-story-card')).toBe('sample-video-0');
    expect(screen.queryByRole('button', { name: /^Show / })).toBeNull();
  });
  it('shows 6 cards and a Show N more button, wired to the grid', () => {
    render(<StoryBlock stories={cards(13, false)} />);
    expect(gridCards()).toHaveLength(6);
    const more = screen.getByRole('button', { name: 'Show 7 more' });
    expect(more).toHaveAttribute('aria-expanded', 'false');
    expect(more).toHaveAttribute('aria-controls', document.querySelector('[data-story-grid]')!.id);
    expect(more.className).toContain('min-h-[44px]');
  });
  it('counts the hidden cards after taking the featured story out', () => {
    render(<StoryBlock stories={cards(25, true)} />);
    expect(gridCards()).toHaveLength(6);
    expect(screen.getByRole('button', { name: 'Show 18 more' })).toBeInTheDocument();
  });
  it('reveals every card at once, removes the button and focuses the first new card', async () => {
    render(<StoryBlock stories={cards(13, false)} />);
    const before = gridIds();
    await userEvent.click(screen.getByRole('button', { name: 'Show 7 more' }));
    expect(gridCards()).toHaveLength(13);
    expect(screen.queryByRole('button', { name: /^Show / })).toBeNull();
    expect(gridIds().slice(0, 6)).toEqual(before);
    expect(gridCards()[6]).toHaveFocus();
  });
  it('does not offer Show more at exactly 6 cards', () => {
    render(<StoryBlock stories={cards(6, false)} />);
    expect(gridCards()).toHaveLength(6);
    expect(screen.queryByRole('button', { name: /^Show / })).toBeNull();
  });

  describe('audio cards', () => {
    it('draws audio as a card in the grid, in its given order, with no separate group', () => {
      render(<StoryBlock stories={[sampleVideo(0), sampleAudio(1), sampleQuote(2), sampleAudio(3)]} />);
      expect(gridIds()).toEqual(['sample-video-0', 'sample-audio-1', 'sample-quote-2', 'sample-audio-3']);
      expect(document.querySelector('[data-voice-group]')).toBeNull();
      expect(screen.queryByRole('heading', { name: 'Listen' })).toBeNull();
      expect(screen.getByRole('button', { name: /^Listen to Sample voice 1, Parent, / })).toBeInTheDocument();
    });
    it('counts audio cards toward the grid page size, and Show more reveals them too', async () => {
      render(<StoryBlock stories={[sampleAudio(0), sampleAudio(1), sampleAudio(2), sampleAudio(3), sampleAudio(4), sampleAudio(5), sampleAudio(6), sampleAudio(7)]} />);
      expect(gridCards()).toHaveLength(6);
      const more = screen.getByRole('button', { name: 'Show 2 more' });
      await userEvent.click(more);
      expect(gridCards()).toHaveLength(8);
      expect(gridCards()[6]).toHaveFocus();
    });
    it('never features audio, even when flagged or when it is the only story', () => {
      render(<StoryBlock stories={[sampleAudio(1, { lead: true }), sampleQuote(2), sampleQuote(3)]} />);
      expect(document.querySelector('[data-story-featured]')).toBeNull();
      expect(gridIds()).toEqual(['sample-audio-1', 'sample-quote-2', 'sample-quote-3']);
    });
    it('does not feature a lone card story because audio sits beside it as well', () => {
      render(<StoryBlock stories={[sampleVideo(0), sampleAudio(1)]} />);
      expect(document.querySelector('[data-story-featured] [data-story-card]')!.getAttribute('data-story-card')).toBe('sample-video-0');
      expect(gridIds()).toEqual(['sample-audio-1']);
    });
    it('shows a block of audio alone as a grid with no featured slot', () => {
      render(<StoryBlock stories={[sampleAudio(1), sampleAudio(2)]} />);
      expect(document.querySelector('[data-story-featured]')).toBeNull();
      expect(gridIds()).toEqual(['sample-audio-1', 'sample-audio-2']);
    });
    it('gives neighbouring audio cards different panel tints', () => {
      render(<StoryBlock stories={[sampleAudio(1), sampleAudio(2), sampleAudio(3)]} />);
      const tints = [...gridCards()].map((c) => c.children[0].firstElementChild?.getAttribute('style') ?? '');
      expect(new Set(tints).size).toBe(3);
    });
  });
});
