import { describe, expect, it } from 'vitest';
import { buildSections, jumpLinks } from '@/components/pages/testimonials/sections';
import { pageStories, splitFeatured } from '@/components/pages/testimonials/storyList';
import { STORIES, type Audience, type Story } from '@/lib/testimonial-stories';

const v = (id: string, audience: Audience): Story => ({ kind: 'video', id, audience, name: id, role: 'r', src: '/x.mp4', poster: '/x.webp', alt: 'a', seconds: 60, language: 'English' });
const many = (a: Audience, n: number) => Array.from({ length: n }, (_, i) => v(`${a}-${i}`, a));

describe('buildSections with the launch stories', () => {
  const sections = buildSections(STORIES);
  it('makes Parents, Therapists and centres, and Schools three sections at the same level', () => {
    expect(sections.map((s) => s.id)).toEqual(['parents', 'therapists', 'schools']);
    expect(sections.map((s) => s.title)).toEqual(['Parents', 'Therapists and centres', 'Schools']);
  });
  it('gives Schools its own section, not a block inside Therapists and centres', () => {
    expect(sections[1].blocks).toHaveLength(1);
    expect(sections[1].blocks[0].stories.every((s) => s.audience === 'therapist')).toBe(true);
    expect(sections[2].blocks[0].stories.map((s) => s.id)).toEqual(['ram-kamal', 'abhila', 'shama-lakhani']);
  });
  it('lists three jump links, one per section, in the same order', () => {
    expect(jumpLinks(sections)).toEqual([
      { id: 'parents', label: 'Parents' },
      { id: 'therapists', label: 'Therapists and centres' },
      { id: 'schools', label: 'Schools' },
    ]);
  });
  it('puts 14 stories in the Parents block: the reel featured, and 13 grid cards of which 6 show before Show more', () => {
    const { featured, rest } = splitFeatured(sections[0].blocks[0].stories);
    expect(featured?.id).toBe('parent-reel');
    expect(rest).toHaveLength(13);
    expect(rest.filter((s) => s.kind === 'audio').map((s) => s.id)).toEqual(['sample-voice-1', 'sample-voice-2', 'sample-voice-3']);
    expect(pageStories(rest, false)).toMatchObject({ hidden: 7 });
  });
  it('keeps the therapist grid whole (5 cards, no featured story) and the 3 Schools videos side by side, neither featured', () => {
    const therapists = splitFeatured(sections[1].blocks[0].stories);
    expect(therapists.featured).toBeUndefined();
    expect(therapists.rest).toHaveLength(5);
    const schools = splitFeatured(sections[2].blocks[0].stories);
    expect(schools.featured).toBeUndefined();
    expect(schools.rest.map((s) => s.id)).toEqual(['ram-kamal', 'abhila', 'shama-lakhani']);
  });
  it('gives every section a next step', () => {
    expect(sections.flatMap((s) => s.blocks).map((b) => b.next.href)).toEqual(['/parents', '/therapy-centres', '/schools']);
  });
});

describe('buildSections edge cases', () => {
  it('returns nothing for no stories', () => {
    expect(buildSections([])).toEqual([]);
    expect(jumpLinks([])).toEqual([]);
  });
  it('gives every audience its own section, however few stories it has', () => {
    const s = buildSections([v('a', 'parent'), v('b', 'therapist'), v('c', 'school')]);
    expect(s.map((x) => x.id)).toEqual(['parents', 'therapists', 'schools']);
  });
  it('makes one section and one jump link when only one audience has stories', () => {
    const s = buildSections(many('parent', 3));
    expect(s).toHaveLength(1);
    expect(jumpLinks(s)).toHaveLength(1);
  });
  it('keeps a one-story audience as a section of its own, with no fold into a neighbour', () => {
    const s = buildSections([v('a', 'parent'), ...many('therapist', 3)]);
    expect(s.map((x) => x.id)).toEqual(['parents', 'therapists']);
    expect(jumpLinks(s).map((l) => l.id)).toEqual(['parents', 'therapists']);
  });
});
