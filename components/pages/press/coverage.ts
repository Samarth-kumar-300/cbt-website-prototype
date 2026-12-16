// Coverage: pieces published on other sites, such as an article by one of our people or a feature about us. They are listed on
// /press in the same grid as the releases, as a card (outlet, date, headline, byline, a summary in our own words) that opens the
// original in a new tab. It does
// not copy the article, and it is not a press release, so it has no release page. Add a new entry at the top of COVERAGE.
// This file has no runtime imports so Playwright specs can read it by relative path.
import type { Thumbnail } from './content';

/** The longest summary, in characters. */
export const SUMMARY_MAX = 200;

export type CoverageItem = {
  slug: string;
  /** The publication, such as "BioSpectrum India". */
  outlet: string;
  /** The original article on the outlet's own site. */
  url: string;
  /** ISO date it was published, YYYY-MM-DD. */
  date: string;
  /** The headline as the outlet published it. */
  headline: string;
  author: string;
  authorRole: string;
  /** One or two sentences in our own words. Never copied from the article. */
  summary: string;
  /** The poster for the card, from the same template as the release thumbnails. */
  thumbnail?: Thumbnail;
  /** Pinned: shown first on /press, ahead of newer releases. */
  featured?: boolean;
  /** Hidden: kept in the data but not shown on /press. Delete this line to show it again. */
  hidden?: boolean;
};

export const COVERAGE: readonly CoverageItem[] = [
  {
    slug: 'indias-next-step-for-neurodivergent-children',
    outlet: 'BioSpectrum India',
    url: 'https://www.biospectrumindia.com/views/81/28980/indias-next-step-for-neurodivergent-children.html',
    date: '2026-12-09',
    headline: 'India’s next step for neurodivergent children',
    author: 'Hunny Agarwal',
    authorRole: 'Chief Business Officer',
    summary: 'Children in India now reach early intervention sooner, but therapy, home, and school support still work apart. Our Chief Business Officer argues for one shared record of progress across all three.',
    featured: true,
    hidden: true,
    thumbnail: {
      kind: 'news',
      headline: 'India’s next step',
      highlight: 'next step',
      subline: 'For neurodivergent children',
      art: 'reading',
    },
  },
];

/** The coverage the site shows: everything except entries marked `hidden`. */
export function visibleCoverage(): CoverageItem[] {
  return COVERAGE.filter((c) => !c.hidden);
}

export function coverageNewestFirst(): CoverageItem[] {
  return visibleCoverage().sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
