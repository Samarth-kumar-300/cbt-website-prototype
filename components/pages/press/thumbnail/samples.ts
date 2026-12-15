import type { Release } from '../content';

/**
 * Thumbnails to review and to test. The first four are what a good release looks like, one per kind. The rest are the awkward
 * input an editor could type, or a CMS could send. The kit page (/kit/press-thumbnail) draws all of them and a browser test
 * checks that none leaves its zone.
 */
export type StressCase = { id: string; label: string; release: Pick<Release, 'headline' | 'thumbnail'> };

const WORDS_62 = 'Weekly progress summaries now reach every therapy centre today'; // 62 characters, just inside the 64 limit

export const STRESS_CASES: readonly StressCase[] = [
  { id: 'news', label: 'News, paper plane', release: { headline: 'x', thumbnail: { kind: 'news', headline: 'CognitiveBotics opens its Dubai office', highlight: 'Dubai office', subline: 'Now serving centres across the Gulf' } } },
  { id: 'product', label: 'Product, waving', release: { headline: 'x', thumbnail: { kind: 'product', headline: 'Weekly progress summaries for centres', highlight: 'Weekly progress summaries', subline: 'A one-page view of each child’s practice' } } },
  { id: 'event', label: 'Event, family', release: { headline: 'x', thumbnail: { kind: 'event', headline: 'Free webinars for parents', highlight: 'Free webinars', subline: 'Four live sessions from January 14' } } },
  { id: 'insight', label: 'Insight, reading', release: { headline: 'x', thumbnail: { kind: 'insight', headline: 'What 24 weeks of practice shows', highlight: '24 weeks', subline: 'New findings from our study' } } },
  { id: 'short', label: 'Very short headline', release: { headline: 'x', thumbnail: { headline: 'Launch day' } } },
  { id: 'at-limit', label: 'Headline just inside the 64 character limit', release: { headline: 'x', thumbnail: { headline: WORDS_62, highlight: 'therapy centre', subline: 'At the limit' } } },
  { id: 'over-limit', label: 'Headline far over the limit', release: { headline: 'x', thumbnail: { headline: `${WORDS_62}, with a very long second half that nobody should put on a poster`, highlight: 'Weekly' } } },
  { id: 'long-word', label: 'One very long word', release: { headline: 'x', thumbnail: { headline: 'Antidisestablishmentarianismoflongwords announced today', subline: 'Supercalifragilisticexpialidocious' } } },
  { id: 'long-subline', label: 'Very long sub-line', release: { headline: 'x', thumbnail: { headline: 'Short headline', subline: 'This supporting line goes on and on and on, far longer than anyone should ever put under a poster headline, to see where it stops' } } },
  { id: 'no-subline', label: 'No sub-line', release: { headline: 'x', thumbnail: { kind: 'product', headline: 'Weekly progress summaries', highlight: 'progress summaries' } } },
  { id: 'highlight-missing', label: 'Highlight not in the headline', release: { headline: 'x', thumbnail: { headline: 'Weekly progress summaries', highlight: 'monthly reports' } } },
  { id: 'highlight-all', label: 'Whole headline highlighted', release: { headline: 'x', thumbnail: { headline: 'Everything is highlighted', highlight: 'Everything is highlighted' } } },
  { id: 'photo', label: 'Photo on the right', release: { headline: 'x', thumbnail: { kind: 'news', headline: 'A new partnership for schools', highlight: 'partnership', subline: 'Working together on inclusion', art: 'photo', image: '/images/careers/careers-hero-children-holding-hands.webp' } } },
  { id: 'photo-missing', label: 'Photo chosen, no image given', release: { headline: 'x', thumbnail: { headline: 'A new partnership for schools', art: 'photo' } } },
  { id: 'plain', label: 'Quiet brand mark', release: { headline: 'x', thumbnail: { kind: 'insight', headline: 'Research update', subline: 'Nothing to show, just the words', art: 'plain' } } },
  { id: 'no-data', label: 'No thumbnail data (falls back to the release headline)', release: { headline: 'CognitiveBotics announces a free webinar series for parents and caregivers' } },
  { id: 'empty-headline', label: 'Empty headline (falls back to the release headline)', release: { headline: 'Fallback headline taken from the release title', thumbnail: { headline: '   ' } } },
  { id: 'bad-values', label: 'Values the template does not know', release: { headline: 'Unknown kind and art', thumbnail: { kind: 'bogus', art: 'nonsense', headline: 'Unknown kind and art' } as never } },
];

/** The light look, for comparison and for the same geometry checks. The four good ones plus the three that stress it most. */
const LIGHT_IDS = ['news', 'product', 'event', 'insight', 'long-word', 'photo', 'plain'];
export const LIGHT_CASES: readonly StressCase[] = STRESS_CASES.filter((c) => LIGHT_IDS.includes(c.id)).map((c) => ({ ...c, id: `light-${c.id}`, label: `${c.label} (light)` }));
