import { describe, expect, it } from 'vitest';
import { PAGE_SIZE, PAGE_SIZE_PHONE, pageSizeFor, pageStories, splitFeatured } from '@/components/pages/testimonials/storyList';
import type { Story } from '@/lib/testimonial-stories';

const v = (id: string, lead = false): Story => ({ kind: 'video', id, audience: 'parent', name: id, role: 'r', src: '/x.mp4', poster: '/x.webp', alt: 'a', seconds: 60, language: 'English', ...(lead ? { lead } : {}) });
const a = (id: string, lead = false): Story => ({ kind: 'audio', id, audience: 'parent', name: id, role: 'r', src: '/a.m4a', seconds: 30, language: 'English', ...(lead ? { lead } : {}) });
const ids = (s: readonly Story[]) => s.map((x) => x.id);

describe('splitFeatured', () => {
  it('features nothing when no story is flagged and there are several', () => {
    const { featured, rest } = splitFeatured([v('a'), v('b'), v('c')]);
    expect(featured).toBeUndefined();
    expect(ids(rest)).toEqual(['a', 'b', 'c']);
  });
  it('features the flagged story and keeps the others in order', () => {
    const { featured, rest } = splitFeatured([v('a'), v('b', true), v('c')]);
    expect(featured?.id).toBe('b');
    expect(ids(rest)).toEqual(['a', 'c']);
  });
  it('features the only story in a block, flagged or not', () => {
    expect(splitFeatured([v('a')]).featured?.id).toBe('a');
    expect(splitFeatured([v('a', true)]).featured?.id).toBe('a');
    expect(splitFeatured([v('a')]).rest).toEqual([]);
  });
  it('features only the first of two flagged stories, and the second stays in the grid', () => {
    const { featured, rest } = splitFeatured([v('a'), v('b', true), v('c', true)]);
    expect(featured?.id).toBe('b');
    expect(ids(rest)).toEqual(['a', 'c']);
  });
  it('returns nothing for no stories', () => {
    expect(splitFeatured([])).toEqual({ rest: [] });
  });
  it('flags work on every card kind', () => {
    const quote: Story = { kind: 'quote', id: 'q', audience: 'parent', lead: true, quote: { id: 'q', name: 'n', role: 'r', audience: 'parent', avatar: 'boy', color: '#000000', text: 't' } };
    expect(splitFeatured([v('a'), quote]).featured?.id).toBe('q');
  });
  it('never features audio, flagged or alone', () => {
    const { featured, rest } = splitFeatured([a('x', true), v('b')]);
    expect(featured?.id).toBe('b');
    expect(ids(rest)).toEqual(['x']);
    expect(splitFeatured([a('x', true)])).toEqual({ rest: [a('x', true)] });
  });
  it('features the one card story beside audio, and keeps the audio in the grid', () => {
    const { featured, rest } = splitFeatured([a('x'), v('b'), a('y')]);
    expect(featured?.id).toBe('b');
    expect(ids(rest)).toEqual(['x', 'y']);
  });
});

describe('pageStories', () => {
  const list = (n: number) => Array.from({ length: n }, (_, i) => i);
  it('shows everything up to the page size, with nothing hidden', () => {
    expect(PAGE_SIZE).toBe(6);
    expect(pageStories(list(0), false)).toEqual({ shown: [], hidden: 0 });
    expect(pageStories(list(6), false)).toEqual({ shown: list(6), hidden: 0 });
  });
  it('shows the first 6 and counts the rest', () => {
    expect(pageStories(list(7), false)).toEqual({ shown: list(6), hidden: 1 });
    expect(pageStories(list(25), false).hidden).toBe(19);
  });
  it('shows all of them once expanded', () => {
    expect(pageStories(list(25), true)).toEqual({ shown: list(25), hidden: 0 });
  });
  it('uses the phone page size when one is given: 3 shown, the rest counted', () => {
    expect(pageStories(list(3), false, 3)).toEqual({ shown: list(3), hidden: 0 });
    expect(pageStories(list(8), false, 3)).toEqual({ shown: list(3), hidden: 5 });
  });
});

describe('pageSizeFor', () => {
  it('shows 3 cards on a phone and 6 on a tablet or desktop', () => {
    expect(pageSizeFor(true)).toBe(PAGE_SIZE_PHONE);
    expect(PAGE_SIZE_PHONE).toBe(3);
    expect(pageSizeFor(false)).toBe(PAGE_SIZE);
  });
});
