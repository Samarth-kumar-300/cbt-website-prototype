// Press release content. DUMMY: both releases are placeholders for design review. Every person, contact detail and
// announcement here is fictional (`draft: true`). Replace them with real releases before launch, then run
// `RELEASE_CHECK=1 npm test` (see tests/unit/press-content.test.ts).
// This file has no imports so Playwright specs can import it by relative path.

export type PressLink = { label: string; href: string };
/**
 * The category of a release, chosen by the owner (December 16, 2026). It sets the label on the card, the second crumb on the release
 * page, and the default mascot. Meanings: `news` is a general company announcement (and the tag for outside coverage), `product` is a
 * new feature or launch, `event` is something with dates such as a webinar, `insight` is findings or thought leadership.
 */
export type ThumbnailKind = 'news' | 'product' | 'event' | 'insight';
/** The look of the thumbnail: dark (the default) or light, the pale gradient the site's page banners use. */
export type ThumbnailTheme = 'dark' | 'light';
/** The art on the right of the thumbnail: four mascot poses, a supplied photo, or a quiet brand mark. */
export type ThumbnailArt = 'plane' | 'wave' | 'reading' | 'family' | 'photo' | 'plain';
/**
 * Everything is optional: a release with no thumbnail data still gets a good thumbnail from its own headline.
 * See docs/superpowers/specs/2026-12-16-press-thumbnail-template-design.md for the authoring rules.
 */
export type Thumbnail = {
  kind?: ThumbnailKind;
  /** The short poster line, not the full title. Best at 40 characters or fewer; cut at 64. */
  headline?: string;
  /** Words from `headline` to show in the accent colour, copied exactly. */
  highlight?: string;
  /** One short supporting line. Cut at 80 characters. */
  subline?: string;
  art?: ThumbnailArt;
  /** `dark` (the default) or `light`. */
  theme?: ThumbnailTheme;
  /** A site path such as /images/..., only for `art: 'photo'`. */
  image?: string;
};

/** A block of Body section 1: a subheading with a paragraph or a plain bulleted list. Dates in a list are written inside the bullet. */
export type ContextBlock = { heading: string; text?: string; bullets?: readonly string[] };
/**
 * The two release formats share one template: text in the main column, the quote on the side.
 * `wire` is text and a quote. `video` adds a video above the quote on the side.
 */
export type ReleaseFormat = 'wire' | 'video';
/** The side video of a `video` release. `src` is a site path such as /media/...; `caption` is plain text under it. */
export type ReleaseVideo = { src: string; title: string; caption: string; poster?: string };
export type Release = {
  slug: string;
  format: ReleaseFormat;
  notice: string;
  /** Under 100 characters. */
  headline: string;
  subheadline: string;
  dateline: { city: string; region: string; country: string };
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** 25 to 50 words: who, what, when, where and why. */
  lead: string;
  /** Body section 1: plain text under subheadings. */
  context: { heading: string; intro?: string; blocks: readonly ContextBlock[] };
  quote: { text: string; name: string; title: string; organisation: string };
  /** Required when `format` is `video`; leave out for `wire`. */
  video?: ReleaseVideo;
  /** 1 or 2 links. */
  nextSteps: { heading: string; paragraphs: readonly string[]; links: readonly PressLink[] };
  metaTitle: string;
  metaDescription: string;
  thumbnail?: Thumbnail;
  /** Hidden: kept in the data but not shown anywhere. It is not in the list and its release page is a 404. Delete this line to show it again. */
  hidden?: boolean;
  /** True while the release is placeholder content. */
  draft?: boolean;
};

export const PRESS_PAGE = {
  title: 'Press releases',
  intro: 'Announcements from CognitiveBotics for journalists, partners, and event organisers.',
  metaTitle: 'Press releases | CognitiveBotics',
  metaDescription: 'Announcements from CognitiveBotics for journalists, partners, and event organisers, with the media contact for interviews and background.',
} as const;

const PLACE = { city: 'Hyderabad', region: 'Telangana', country: 'India' } as const;

export const RELEASES: readonly Release[] = [
  {
    slug: 'weekly-progress-summaries-for-therapy-centres',
    format: 'wire',
    notice: 'For immediate release',
    headline: 'CognitiveBotics adds weekly progress summaries for therapy centres',
    subheadline: 'Therapists get a one-page view of each child’s practice before every session.',
    dateline: PLACE,
    date: '2026-11-18',
    lead: 'CognitiveBotics today introduced weekly progress summaries for therapy centres in Hyderabad, giving therapists a one-page view of each child’s practice, so they can plan the next session with clear evidence instead of memory.',
    context: {
      heading: 'What therapists get',
      intro: 'Each summary turns a week of play-based practice into one page that a therapist can read in a minute.',
      blocks: [
        {
          heading: 'In every summary',
          bullets: [
            'Skills the child practised, grouped by learning objective',
            'Sessions completed and time spent each day',
            'Skills that need more support next week',
          ],
        },
        {
          heading: 'How centres use it',
          text: 'Therapists review the summary before a session, then adjust the plan with the family. Centre heads can see the same view across every child in a caseload.',
        },
      ],
    },
    quote: {
      text: 'Therapists told us they spend the first 10 minutes of a session working out what happened at home. A weekly summary gives that time back to the child.',
      name: 'Meera Iyer',
      title: 'Head of Product',
      organisation: 'CognitiveBotics',
    },
    nextSteps: {
      heading: 'Availability and next steps',
      paragraphs: [
        'Weekly progress summaries are available to every therapy centre on the platform from November 18, 2026.',
        'Therapists find each summary on the child’s profile in the dashboard. Centres can also book a demo to see summaries with their own caseload.',
      ],
      links: [
        { label: 'See how it works', href: '/therapy-centres' },
        { label: 'Read our research', href: '/research' },
      ],
    },
    thumbnail: {
      kind: 'product',
      headline: 'Weekly progress summaries for centres',
      highlight: 'Weekly progress summaries',
      subline: 'A one-page view of each child’s practice',
      art: 'wave',
    },
    metaTitle: 'Weekly progress summaries for therapy centres',
    metaDescription: 'CognitiveBotics adds weekly progress summaries that give therapists a one-page view of each child’s practice before every session.',
    draft: true,
    hidden: true,
  },
  {
    slug: 'free-webinar-series-for-parents-and-caregivers',
    format: 'video',
    // DUMMY: a placeholder clip from the site's media folder. Replace it with the real announcement video.
    video: {
      src: '/media/testimonials/parent-reel.mp4',
      title: 'A parent on practising between sessions',
      caption: 'A parent talks about practising between therapy sessions.',
    },
    notice: 'For immediate release',
    headline: 'CognitiveBotics announces a free webinar series for parents and caregivers',
    subheadline: 'Four live sessions cover early communication, daily routines, and working with a child’s therapist.',
    dateline: PLACE,
    date: '2026-12-10',
    lead: 'CognitiveBotics will host a free online webinar series for parents and caregivers starting January 14, 2027 at 4:00 pm India Standard Time, covering how to support early communication at home between therapy sessions.',
    context: {
      heading: 'What the series covers',
      intro: 'Each session runs 45 minutes and leaves time for questions at the end.',
      blocks: [
        {
          heading: 'Schedule',
          bullets: [
            'January 14, 2027: early communication at home',
            'January 21, 2027: daily routines that last',
            'January 28, 2027: working with a child’s therapist',
            'February 4, 2027: questions and answers',
          ],
        },
        {
          heading: 'Who it is for',
          text: 'Parents and caregivers of children who are starting early intervention, or who want ways to continue the work between therapy sessions.',
        },
      ],
    },
    quote: {
      text: 'Parents often tell us they want to help but are not sure what to do between sessions. These webinars give them simple things to try the same day.',
      name: 'Rohan Nair',
      title: 'Head of Family Programmes',
      organisation: 'CognitiveBotics',
    },
    nextSteps: {
      heading: 'Availability and next steps',
      paragraphs: [
        'Registration is free, and each session starts at 4:00 pm India Standard Time.',
        'Every session is recorded, so families who cannot attend live can watch it later.',
      ],
      links: [{ label: 'Read more on the blog', href: '/blog' }],
    },
    thumbnail: {
      kind: 'news',
      headline: 'Free webinars for parents',
      highlight: 'Free webinars',
      subline: 'Four live sessions from January 14',
      art: 'family',
    },
    metaTitle: 'Free webinar series for parents and caregivers',
    metaDescription: 'CognitiveBotics hosts four free live webinars for parents and caregivers on early communication and daily routines, starting January 14, 2027.',
    draft: true,
  },
];

// Shared by every release so it cannot drift. 75 to 100 words.
export const BOILERPLATE =
  'CognitiveBotics builds AI-powered support for early intervention in neurodiverse children. Its play-based games help children practise communication, attention, and social skills, while therapists, schools, and parents see clear progress between sessions. The platform is designed to work alongside therapy, not replace it, so each child’s plan stays in the hands of the people who know them best. CognitiveBotics works with therapy centres, schools, and families, and is based in Hyderabad, India. To learn more about the platform, its research, and its team, visit cognitivebotics.com.';

// DUMMY contact. The email uses the reserved example.com domain and the phone number is fictional.
export const MEDIA_CONTACT = {
  name: 'Priya Menon',
  title: 'Communications Lead',
  email: 'press@example.com',
  phone: '+91 40 5555 0100',
} as const;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** "2026-12-14" becomes "December 14, 2026". Parsed by hand so the visitor's time zone can never shift the day. */
export function formatReleaseDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (m) {
    const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const d = new Date(Date.UTC(year, month - 1, day));
    if (d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day) {
      return `${MONTHS[month - 1]} ${day}, ${year}`;
    }
  }
  throw new Error(`Invalid release date: ${iso}`);
}

export function formatDateline(release: Release): string {
  const { city, region, country } = release.dateline;
  return `${city}, ${region}, ${country} – ${formatReleaseDate(release.date)}`;
}

/** The releases the site shows: everything except those marked `hidden`. */
export function visibleReleases(): Release[] {
  return RELEASES.filter((r) => !r.hidden);
}

export function releasesNewestFirst(): Release[] {
  return visibleReleases().sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

/** A shown release by slug. A hidden release has no page, so it is not found. */
export function getRelease(slug: string): Release | undefined {
  return visibleReleases().find((r) => r.slug === slug);
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}
