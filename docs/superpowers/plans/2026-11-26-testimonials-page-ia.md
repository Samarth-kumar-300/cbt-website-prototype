# Testimonials page IA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `/testimonials` as audience sections (Parents, then Therapists and centres, with Schools folded in until it has 2 stories) with one video card system, a jump bar, and 7 videos plus 3 written quotes, and confirm it works on phones.

**Architecture:** A new data module (`lib/testimonial-stories.ts`) holds stories. A pure function (`sections.ts`) turns stories into sections and blocks. Small components render them (`JumpBar`, `StoryVideoCard`, `ExpandableQuote`, `TestimonialsSections`). The home page keeps its own data and components untouched. Video plays in the existing `VideoDialog`, which gets an error message and a landscape-phone fix.

**Tech Stack:** Next.js 16 (App Router), React 19, Tailwind v4, GSAP via the shared Reveal helpers, Vitest and Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-26-testimonials-page-ia-design.md`. Read it first.

## Global Constraints

- Next.js 16 differs from older versions. Before writing Next-specific code, read the relevant guide in `node_modules/next/dist/docs/`.
- Do not run `git commit` or `git push`. Leave all changes in the working tree. The repo rule is that pushing needs explicit user approval, and the user has not asked for a commit.
- Do not edit anything under `reference/`, `verify/`, `illustrations/` or `guidelines/`.
- Do not change the exports or the data of `lib/testimonials.ts` (`TESTIMONIALS`, `VIDEO_TESTIMONIAL`). The home page uses them and tests pin their order.
- No environment variables and no API routes.
- Copy rules (every string you add): sentence case, no ALL CAPS, no `uppercase` class on text, numerals for counts and durations, no period on buttons or links, no quotation marks around UI labels, active voice, curly apostrophes (’) as the existing copy uses.
- Reuse the shared motion helpers (`RevealStagger`). Do not add one-off animations.
- Tap targets are at least 44 px tall. Body text on cards is at least 14 px.
- Run `npm run build` before you say the work is done.

## Already done (do not redo)

The media was prepared before this plan:

- 6 transcoded 720p videos in `public/media/testimonials/`: `parent-reel.mp4`, `swathi.mp4`, `pavani.mp4`, `chandrayya.mp4`, `ram-kumar.mp4`, `sravan-reddy.mp4` (46 MB in total). This folder is gitignored, because the files will be hosted on the media bucket. Until they are uploaded, production would 404 on them. That is why the video dialog gets an error message in Task 3.
- 6 posters in `public/images/testimonials/<id>.webp` (committed).
- The Ram Kamal video and poster already exist (`VIDEO_TESTIMONIAL` in `lib/testimonials.ts`).

## Spec amendments

These override the spec where they differ:

1. Written quote cards keep the existing `QuoteCard` with no metadata row. A reading time adds nothing.
2. Pavani appears once, as a video story. Her written quote stays on the home page only.
3. No place or centre name is shown on cards until consent is confirmed. Parent roles read "Parent".
4. All 7 videos already have captions burned into the picture. Phase 1 adds no caption file and no transcript.
5. Audio is phase 2. Build no audio card and no voice-notes row. The `kind` field on `Story` leaves room for one.

## Review Focus

Each line below has its test in the task named.

| Input or condition | Expected behaviour | Test |
|---|---|---|
| Only one audience has stories | One section, no jump bar | Task 2 and Task 3 |
| No stories at all | Page header and closing panel render, no sections, no crash | Task 2 |
| A video file fails to load | Dialog shows a plain message, page keeps working | Task 3 and Task 5 |
| Visitor opens `/testimonials#schools` | The Schools block lands below the fixed header and the jump bar, not under them | Task 5 |
| Longest role text (Dr. V. Sravan Reddy) at 360 px wide | Wraps, no horizontal scroll | Task 5 |

---

### Task 1: Story data and labels

**Files:**
- Create: `lib/testimonial-stories.ts`
- Test: `tests/unit/testimonial-stories.test.ts`

**Interfaces:**
- Consumes: `TESTIMONIALS`, `VIDEO_TESTIMONIAL`, `Testimonial` from `lib/testimonials.ts` (unchanged).
- Produces: `Audience`, `VideoStory`, `QuoteStory`, `Story`, `STORIES`, `TESTIMONIAL_MEDIA_BASE`, `durationLabel(seconds)`, `languageLabel(language)`, `metaLabel(story)`.

- [ ] **Step 1: Write the failing test**

Create `tests/unit/testimonial-stories.test.ts`:

```ts
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { durationLabel, languageLabel, metaLabel, STORIES, type VideoStory } from '@/lib/testimonial-stories';

const videos = STORIES.filter((s): s is VideoStory => s.kind === 'video');

describe('labels', () => {
  it('rounds durations to the nearest minute, with a floor of 1 min and seconds under a minute', () => {
    expect(durationLabel(45)).toBe('45 sec');
    expect(durationLabel(66)).toBe('1 min');
    expect(durationLabel(134)).toBe('2 min');
    expect(durationLabel(185)).toBe('3 min');
  });
  it('names the language, and the captions when the speech is not English', () => {
    expect(languageLabel('English')).toBe('English');
    expect(languageLabel('Telugu')).toBe('Telugu, English captions');
  });
  it('joins the card label', () => {
    const swathi = videos.find((v) => v.id === 'swathi')!;
    expect(metaLabel(swathi)).toBe('Watch · 1 min · Telugu, English captions');
  });
});

describe('STORIES', () => {
  it('has unique ids', () => {
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(STORIES.length);
  });
  it('holds 6 parent, 3 therapist and 1 school story', () => {
    const n = (a: string) => STORIES.filter((s) => s.audience === a).length;
    expect([n('parent'), n('therapist'), n('school')]).toEqual([6, 3, 1]);
  });
  it('shows each person once: Pavani is a video, not a second written quote', () => {
    expect(STORIES.filter((s) => s.kind === 'quote' && s.id === 'pavani')).toHaveLength(0);
    expect(videos.some((v) => v.id === 'pavani')).toBe(true);
  });
  it('has a committed poster for every video', () => {
    for (const v of videos) expect(existsSync(`public${v.poster}`), v.id).toBe(true);
  });
  it('keeps pull quotes to 25 words or fewer', () => {
    for (const v of videos) if (v.pullQuote) expect(v.pullQuote.split(/\s+/).length, v.id).toBeLessThanOrEqual(25);
  });
  it('has exactly one lead, and it is the parent reel', () => {
    const leads = videos.filter((v) => v.lead);
    expect(leads.map((v) => v.id)).toEqual(['parent-reel']);
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run tests/unit/testimonial-stories.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Write the module**

Create `lib/testimonial-stories.ts`:

```ts
import { TESTIMONIALS, VIDEO_TESTIMONIAL, type Testimonial } from '@/lib/testimonials';

export type Audience = Testimonial['audience'];

/**
 * Where the transcoded 720p files are served from. They live in public/media/testimonials (gitignored)
 * until they are uploaded to the media bucket. When they are, change this one constant.
 */
export const TESTIMONIAL_MEDIA_BASE = '/media/testimonials';

export type VideoStory = {
  readonly kind: 'video';
  readonly id: string;
  readonly audience: Audience;
  readonly name: string;
  readonly role: string;
  readonly src: string;
  readonly poster: string;
  readonly alt: string;
  readonly seconds: number;
  readonly language: 'English' | 'Telugu';
  /** The video's topic, shown above the name. Only the Ram Kamal video has one. */
  readonly headline?: string;
  /** A verbatim line from the video's captions. Add one only when it is checked against the picture. */
  readonly pullQuote?: string;
  /** Stories with the same group sit together under a small label. */
  readonly group?: string;
  /** The lead card spans two columns on wide screens. */
  readonly lead?: boolean;
};

export type QuoteStory = {
  readonly kind: 'quote';
  readonly id: string;
  readonly audience: Audience;
  readonly quote: Testimonial;
};

export type Story = VideoStory | QuoteStory;

export function durationLabel(seconds: number): string {
  if (seconds < 60) return `${seconds} sec`;
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}

export function languageLabel(language: VideoStory['language']): string {
  return language === 'English' ? 'English' : `${language}, English captions`;
}

export function metaLabel(story: VideoStory): string {
  return `Watch · ${durationLabel(story.seconds)} · ${languageLabel(story.language)}`;
}

const local = (id: string, o: Omit<VideoStory, 'kind' | 'src' | 'poster' | 'alt'>): VideoStory => ({
  kind: 'video',
  src: `${TESTIMONIAL_MEDIA_BASE}/${id}.mp4`,
  poster: `/images/testimonials/${id}.webp`,
  alt: `${o.name}, ${o.role}, in a testimonial video`,
  ...o,
});

const quote = (id: string): QuoteStory => {
  const q = TESTIMONIALS.find((t) => t.id === id);
  if (!q) throw new Error(`No testimonial with id ${id}`);
  return { kind: 'quote', id, audience: q.audience, quote: q };
};

/** Display order. Within an audience, formats are interleaved so the grid never shows a run of one kind. */
export const STORIES: readonly Story[] = [
  // Parents
  local('parent-reel', { id: 'parent-reel', audience: 'parent', name: 'Parents', role: 'Families using the app', seconds: 123, language: 'Telugu', lead: true }),
  local('swathi', { id: 'swathi', audience: 'parent', name: 'Swathi', role: 'Parent', seconds: 66, language: 'Telugu', pullQuote: 'After playing the game, he remembers it.' }),
  local('pavani', { id: 'pavani', audience: 'parent', name: 'Pavani', role: 'Parent', seconds: 134, language: 'Telugu', pullQuote: 'We have noticed many positive changes.' }),
  quote('tejaswi'),
  local('chandrayya', { id: 'chandrayya', audience: 'parent', name: 'Chandrayya', role: 'Parent', seconds: 72, language: 'Telugu' }),
  quote('mounila'),
  // Therapists and centres
  local('ram-kumar', { id: 'ram-kumar', audience: 'therapist', name: 'Dr. Major B.V. Ram Kumar', role: 'Director, NIEPID', seconds: 85, language: 'English', group: 'NIEPID, Secunderabad', pullQuote: 'Early intervention is very important.' }),
  local('sravan-reddy', { id: 'sravan-reddy', audience: 'therapist', name: 'Dr. V. Sravan Reddy', role: 'Deputy Director (Admn.) Incharge, NIEPID', seconds: 93, language: 'English', group: 'NIEPID, Secunderabad' }),
  quote('chandrashekhar'),
  // Schools
  {
    kind: 'video',
    id: VIDEO_TESTIMONIAL.id,
    audience: 'school',
    name: VIDEO_TESTIMONIAL.name,
    role: VIDEO_TESTIMONIAL.role,
    src: VIDEO_TESTIMONIAL.src,
    poster: VIDEO_TESTIMONIAL.poster,
    alt: VIDEO_TESTIMONIAL.alt,
    seconds: 185,
    language: 'English',
    headline: VIDEO_TESTIMONIAL.title,
  },
];
```

- [ ] **Step 4: Run the test to see it pass**

Run: `npx vitest run tests/unit/testimonial-stories.test.ts`
Expected: PASS (9 tests).

---

### Task 2: Section builder

**Files:**
- Create: `components/pages/testimonials/sections.ts`
- Test: `tests/unit/testimonial-sections.test.ts`

**Interfaces:**
- Consumes: `Audience`, `Story`, `STORIES` from Task 1.
- Produces: `MIN_STORIES`, `AUDIENCE_META`, `Block`, `Section`, `JumpLink`, `buildSections(stories)`, `jumpLinks(sections)`.

Rule: an audience with fewer than `MIN_STORIES` (2) stories folds into the nearest section before it, else the one after it, as a block with its own heading and anchor id. If no audience has 2, every audience that has stories keeps its own section.

- [ ] **Step 1: Write the failing test**

Create `tests/unit/testimonial-sections.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { buildSections, jumpLinks } from '@/components/pages/testimonials/sections';
import { STORIES, type Audience, type Story } from '@/lib/testimonial-stories';

const v = (id: string, audience: Audience): Story => ({ kind: 'video', id, audience, name: id, role: 'r', src: '/x.mp4', poster: '/x.webp', alt: 'a', seconds: 60, language: 'English' });
const many = (a: Audience, n: number) => Array.from({ length: n }, (_, i) => v(`${a}-${i}`, a));

describe('buildSections with the launch stories', () => {
  const sections = buildSections(STORIES);
  it('makes a Parents section and one merged section for therapists and schools', () => {
    expect(sections.map((s) => s.id)).toEqual(['parents', 'therapists']);
    expect(sections[1].title).toBe('Therapists, centres and schools');
  });
  it('keeps Schools as a block with its own anchor inside the merged section', () => {
    const blocks = sections[1].blocks;
    expect(blocks.map((b) => b.id)).toEqual([undefined, 'schools']);
    expect(blocks[1].heading).toBe('Schools');
    expect(blocks[0].stories).toHaveLength(3);
    expect(blocks[1].stories).toHaveLength(1);
  });
  it('lists three jump links in audience order', () => {
    expect(jumpLinks(sections)).toEqual([
      { id: 'parents', label: 'Parents' },
      { id: 'therapists', label: 'Therapists and centres' },
      { id: 'schools', label: 'Schools' },
    ]);
  });
  it('gives every block a next step', () => {
    expect(sections.flatMap((s) => s.blocks).map((b) => b.next.href)).toEqual(['/parents', '/therapy-centres', '/schools']);
  });
});

describe('buildSections edge cases', () => {
  it('returns nothing for no stories', () => {
    expect(buildSections([])).toEqual([]);
    expect(jumpLinks([])).toEqual([]);
  });
  it('gives each audience its own section when each has 2 or more', () => {
    const s = buildSections([...many('parent', 2), ...many('therapist', 2), ...many('school', 2)]);
    expect(s.map((x) => x.id)).toEqual(['parents', 'therapists', 'schools']);
    expect(s.every((x) => x.blocks.length === 1 && !x.blocks[0].heading)).toBe(true);
  });
  it('makes one section and one jump link when only one audience has stories', () => {
    const s = buildSections(many('parent', 3));
    expect(s).toHaveLength(1);
    expect(jumpLinks(s)).toHaveLength(1);
  });
  it('keeps every audience as its own section when none has 2 stories', () => {
    const s = buildSections([v('a', 'parent'), v('b', 'therapist'), v('c', 'school')]);
    expect(s.map((x) => x.id)).toEqual(['parents', 'therapists', 'schools']);
  });
  it('folds a thin Parents audience into the section after it, and keeps jump links in audience order', () => {
    const s = buildSections([v('a', 'parent'), ...many('therapist', 3)]);
    expect(s.map((x) => x.id)).toEqual(['therapists']);
    expect(s[0].blocks.map((b) => b.id)).toEqual(['parents', undefined]);
    expect(jumpLinks(s).map((l) => l.id)).toEqual(['parents', 'therapists']);
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run tests/unit/testimonial-sections.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Write the module**

Create `components/pages/testimonials/sections.ts`:

```ts
import type { Audience, Story } from '@/lib/testimonial-stories';

/** An audience with fewer stories than this rides inside a neighbouring section instead of standing alone. */
export const MIN_STORIES = 2;

const ORDER: readonly Audience[] = ['parent', 'therapist', 'school'];

type Next = { readonly label: string; readonly href: string };
type AudienceMeta = { readonly id: string; readonly title: string; readonly intro: string; readonly next: Next };

export const AUDIENCE_META: Record<Audience, AudienceMeta> = {
  parent: { id: 'parents', title: 'Parents', intro: 'Parents on using it at home, alongside therapy.', next: { label: 'See how it works for families', href: '/parents' } },
  therapist: { id: 'therapists', title: 'Therapists and centres', intro: 'Clinicians and centre leaders on early intervention and continuity.', next: { label: 'See how it works for centres', href: '/therapy-centres' } },
  school: { id: 'schools', title: 'Schools', intro: 'Educators on early intervention in school.', next: { label: 'See how it works for schools', href: '/schools' } },
};

const MERGED_TITLES: Record<string, string> = { 'therapist+school': 'Therapists, centres and schools' };

export type Block = {
  /** Set only on a block that rides inside another audience's section. It is the jump link's target. */
  readonly id?: string;
  readonly heading?: string;
  readonly intro?: string;
  readonly stories: readonly Story[];
  readonly next: Next;
};
export type Section = { readonly id: string; readonly title: string; readonly intro: string; readonly blocks: readonly Block[] };
export type JumpLink = { readonly id: string; readonly label: string };

export function buildSections(stories: readonly Story[]): Section[] {
  const of = (a: Audience) => stories.filter((s) => s.audience === a);
  const present = ORDER.filter((a) => of(a).length > 0);
  const strong = present.filter((a) => of(a).length >= MIN_STORIES);
  const hosts = strong.length > 0 ? strong : present;
  const hostOf = (a: Audience): Audience => {
    if (hosts.includes(a)) return a;
    const i = ORDER.indexOf(a);
    const before = ORDER.slice(0, i).reverse().find((x) => hosts.includes(x));
    return before ?? ORDER.slice(i + 1).find((x) => hosts.includes(x)) ?? a;
  };

  return hosts.map((host) => {
    const members = present.filter((a) => hostOf(a) === host);
    const guests = members.filter((a) => a !== host);
    const blocks: Block[] = members.map((a) => {
      const m = AUDIENCE_META[a];
      const guest = a !== host;
      return { id: guest ? m.id : undefined, heading: guest ? m.title : undefined, intro: guest ? m.intro : undefined, stories: of(a), next: m.next };
    });
    const title = guests.length > 0 ? MERGED_TITLES[members.join('+')] ?? members.map((a) => AUDIENCE_META[a].title).join(', ') : AUDIENCE_META[host].title;
    return { id: AUDIENCE_META[host].id, title, intro: AUDIENCE_META[host].intro, blocks };
  });
}

export function jumpLinks(sections: readonly Section[]): JumpLink[] {
  const rank = (id: string) => ORDER.findIndex((a) => AUDIENCE_META[a].id === id);
  const links = sections.flatMap((s) => {
    const host = ORDER.map((a) => AUDIENCE_META[a]).find((m) => m.id === s.id)!;
    return [{ id: s.id, label: host.title }, ...s.blocks.filter((b) => b.id).map((b) => ({ id: b.id!, label: b.heading! }))];
  });
  return links.sort((a, b) => rank(a.id) - rank(b.id));
}
```

- [ ] **Step 4: Run the test to see it pass**

Run: `npx vitest run tests/unit/testimonial-sections.test.ts`
Expected: PASS (9 tests). If the merged-title test fails, check that `members.join('+')` is `therapist+school` (audience keys, not ids).

---

### Task 3: Components, and the video dialog fixes

**Files:**
- Modify: `components/shared/VideoTestimonialCard.tsx` (export `PlayBadge`: change `function PlayBadge` to `export function PlayBadge`)
- Modify: `components/shared/VideoDialog.tsx` (error message, landscape clamp)
- Create: `components/pages/testimonials/ExpandableQuote.tsx` (moved, see step 1)
- Create: `components/pages/testimonials/StoryVideoCard.tsx`
- Create: `components/pages/testimonials/JumpBar.tsx`
- Create: `components/pages/testimonials/TestimonialsSections.tsx`
- Test: `tests/unit/story-video-card.test.tsx`, `tests/unit/jump-bar.test.tsx`, `tests/unit/expandable-quote.test.tsx`, `tests/unit/video-dialog.test.tsx`

**Interfaces:**
- Consumes: `VideoStory`, `Story`, `metaLabel`, `durationLabel` (Task 1); `buildSections`, `jumpLinks`, `Block`, `JumpLink` (Task 2).
- Produces: `StoryVideoCard({ story, lead? })`, `JumpBar({ links })`, `ExpandableQuote({ quote })`, `TestimonialsSections({ stories })`.

- [ ] **Step 1: Move ExpandableQuote**

Cut the `ExpandableQuote` function and the imports only it needs (`gsap`, `useRef`, `useState`, `clampToggle`, `QuoteCard`, `LONG_QUOTE`, the `Testimonial` type) from `components/pages/testimonials/TestimonialsGrid.tsx` into the new `ExpandableQuote.tsx`. Add `'use client';` at the top and `export` the function. Change nothing else in it. Leave `TestimonialsGrid.tsx` in place until Task 4.

- [ ] **Step 2: Write the failing tests**

Create `tests/unit/expandable-quote.test.tsx` by moving the `describe('TestimonialsGrid read more')` block and the "offers Read more only on long quotes" test out of `tests/unit/testimonials-grid.test.tsx`. Render `<ExpandableQuote quote={...} />` instead of the grid. Keep every assertion. Use one short quote and one 200-character quote as in the old file.

Create `tests/unit/video-dialog.test.tsx`:

```tsx
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { VideoDialog } from '@/components/shared/VideoDialog';

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

describe('VideoDialog', () => {
  it('says so in plain words when the video fails to load', () => {
    render(<VideoDialog src="/missing.mp4" poster="/p.webp" title="Swathi, Parent" onClose={() => {}} />);
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.error(document.querySelector('video')!);
    expect(screen.getByRole('alert')).toHaveTextContent('This video isn’t loading. Check your connection and try again.');
  });
  it('keeps the video short enough that the close button stays on screen in landscape', () => {
    render(<VideoDialog src="/v.mp4" poster="/p.webp" title="t" onClose={() => {}} />);
    const panel = screen.getByRole('dialog');
    expect(panel.className).toContain('100svh');
  });
});
```

Create `tests/unit/story-video-card.test.tsx`:

```tsx
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { StoryVideoCard } from '@/components/pages/testimonials/StoryVideoCard';
import { STORIES, type VideoStory } from '@/lib/testimonial-stories';

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

const swathi = STORIES.find((s) => s.id === 'swathi') as VideoStory;
const ramKamal = STORIES.find((s) => s.id === 'ram-kamal') as VideoStory;

describe('StoryVideoCard', () => {
  it('shows name, role, pull quote and the metadata row, and loads no video until pressed', () => {
    render(<StoryVideoCard story={swathi} />);
    expect(document.querySelector('video')).toBeNull();
    expect(screen.getByText('Swathi')).toBeInTheDocument();
    expect(screen.getByText('Parent')).toBeInTheDocument();
    expect(screen.getByText(/After playing the game/)).toBeInTheDocument();
    expect(screen.getByText('Watch · 1 min · Telugu, English captions')).toBeInTheDocument();
  });
  it('names the button for what it does', () => {
    render(<StoryVideoCard story={swathi} />);
    expect(screen.getByRole('button', { name: 'Watch Swathi, Parent, 1 min' })).toBeInTheDocument();
  });
  it('opens the video in a dialog, and Escape closes it and returns focus to the card', async () => {
    const user = userEvent.setup();
    render(<StoryVideoCard story={swathi} />);
    const card = screen.getByRole('button', { name: /^Watch Swathi/ });
    await user.click(card);
    const dialog = screen.getByRole('dialog', { name: 'Swathi, Parent' });
    expect(dialog.querySelector('video')).toHaveAttribute('src', swathi.src);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(card).toHaveFocus();
  });
  it('shows the headline when a story has one', () => {
    render(<StoryVideoCard story={ramKamal} />);
    expect(screen.getByText(ramKamal.headline!)).toBeInTheDocument();
  });
});
```

Create `tests/unit/jump-bar.test.tsx`:

```tsx
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { JumpBar } from '@/components/pages/testimonials/JumpBar';

afterEach(cleanup);

describe('JumpBar', () => {
  it('links each group by anchor', () => {
    render(<JumpBar links={[{ id: 'parents', label: 'Parents' }, { id: 'schools', label: 'Schools' }]} />);
    const nav = screen.getByRole('navigation', { name: 'Jump to a group' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Parents' })).toHaveAttribute('href', '#parents');
    expect(screen.getByRole('link', { name: 'Schools' })).toHaveAttribute('href', '#schools');
  });
  it('renders nothing when there is only one group', () => {
    const { container } = render(<JumpBar links={[{ id: 'parents', label: 'Parents' }]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
```

- [ ] **Step 3: Run them to see them fail**

Run: `npx vitest run tests/unit/expandable-quote.test.tsx tests/unit/video-dialog.test.tsx tests/unit/story-video-card.test.tsx tests/unit/jump-bar.test.tsx`
Expected: FAIL (missing modules and missing behaviour).

- [ ] **Step 4: Update `VideoDialog.tsx`**

Add `useState` to the React import. Add inside the component: `const [failed, setFailed] = useState(false);`. Replace the `max-w-[1100px]` class on the dialog panel with the class below (underscores become spaces in Tailwind arbitrary values; 1.7778 is 16 / 9), and add the error handler and message. The clamp keeps the video at most 96 px shorter than the screen, so the close button, which sits 48 px above the video, stays on screen in landscape:

```tsx
<div
  role="dialog"
  aria-modal="true"
  aria-label={title}
  className="dialog-panel-in relative w-full max-w-[min(1100px,calc((100svh_-_96px)*1.7778))]"
>
  {/* close button unchanged */}
  <video src={src} poster={poster} controls autoPlay playsInline preload="metadata" onError={() => setFailed(true)} className="aspect-video w-full rounded-[16px] bg-black" />
  {failed ? (
    <p role="alert" className="mt-3 rounded-[12px] bg-white px-4 py-3 text-[14px] leading-[22px] text-text-default">
      This video isn’t loading. Check your connection and try again.
    </p>
  ) : null}
</div>
```

Keep the comment about captions as it is.

- [ ] **Step 5: Create `StoryVideoCard.tsx`**

```tsx
'use client';

import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';
import { VideoDialog } from '@/components/shared/VideoDialog';
import { PlayBadge } from '@/components/shared/VideoTestimonialCard';
import { durationLabel, metaLabel, type VideoStory } from '@/lib/testimonial-stories';

/** One video story. Pressing it opens the video in a dialog; nothing downloads before that. */
export function StoryVideoCard({ story, lead = false }: { story: VideoStory; lead?: boolean }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    button.current?.focus();
  }, []);
  const dialogTitle = `${story.name}, ${story.role}`;

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        aria-label={`Watch ${dialogTitle}, ${durationLabel(story.seconds)}`}
        onClick={() => setOpen(true)}
        className={`group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-[20px] border-[1.5px] border-[#e4ded4] bg-white text-left shadow-[0px_6px_20px_0px_rgba(15,74,77,0.05)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal ${lead ? 'lg:flex-row' : ''}`}
      >
        <span className={`relative block ${lead ? 'lg:w-[62%] lg:shrink-0' : ''}`}>
          <Image
            src={story.poster}
            alt={story.alt}
            width={1280}
            height={720}
            sizes={lead ? '(min-width: 1024px) 760px, 100vw' : '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw'}
            className={`h-auto w-full ${lead ? 'lg:h-full lg:object-cover' : ''}`}
          />
          <PlayBadge />
        </span>
        <span className={`flex flex-1 flex-col items-start gap-3 px-5 pb-5 pt-4 ${lead ? 'lg:justify-center lg:gap-4 lg:px-8' : 'lg:px-6'}`}>
          {story.headline ? <span className="font-heading text-[16px] font-semibold leading-[24px] text-content-brand lg:text-[18px] lg:leading-[26px]">{story.headline}</span> : null}
          {story.pullQuote ? <span className="text-[16px] leading-[24px] text-text-default">{story.pullQuote}</span> : null}
          <span className="flex flex-col">
            <span className="font-heading text-[14px] font-bold text-brand-teal">{story.name}</span>
            <span className="text-[14px] leading-[21px] text-[#646871]">{story.role}</span>
          </span>
          <span className="text-[14px] leading-[22px] text-[#646871]">{metaLabel(story)}</span>
        </span>
      </button>
      {open ? <VideoDialog src={story.src} poster={story.poster} title={dialogTitle} onClose={close} /> : null}
    </>
  );
}
```

Check that `text-text-default`, `text-content-brand` and `text-brand-teal` are valid utilities (they are used in `VideoTestimonialCard.tsx` and `QuoteCard.tsx`).

- [ ] **Step 6: Create `JumpBar.tsx`**

```tsx
import type { JumpLink } from './sections';

const LINK =
  'inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full border-[1.5px] border-[#e4ded4] bg-white px-5 text-[16px] font-semibold text-content-brand hover:border-brand-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal';

/** Anchor links to each group. It sits just under the fixed header. One group needs no bar. */
export function JumpBar({ links }: { links: readonly JumpLink[] }) {
  if (links.length < 2) return null;
  return (
    <nav
      aria-label="Jump to a group"
      className="sticky top-[var(--header-h)] z-20 -mx-5 flex gap-2 overflow-x-auto bg-white px-5 py-3 [scrollbar-width:none] lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {links.map((l) => (
        <a key={l.id} href={`#${l.id}`} className={LINK}>
          {l.label}
        </a>
      ))}
    </nav>
  );
}
```

- [ ] **Step 7: Create `TestimonialsSections.tsx`**

```tsx
import Link from 'next/link';
import type { ReactNode } from 'react';
import { RevealStagger } from '@/components/shared/RevealStagger';
import type { Story } from '@/lib/testimonial-stories';
import { ExpandableQuote } from './ExpandableQuote';
import { JumpBar } from './JumpBar';
import { buildSections, jumpLinks, type Block } from './sections';
import { StoryVideoCard } from './StoryVideoCard';

function StoryGrid({ stories }: { stories: readonly Story[] }) {
  const cells: ReactNode[] = [];
  let lastGroup: string | undefined;
  for (const s of stories) {
    const group = s.kind === 'video' ? s.group : undefined;
    if (group && group !== lastGroup) {
      cells.push(
        <p key={`group-${group}`} className="col-span-full m-0 font-heading text-[16px] font-semibold leading-[24px] text-content-brand">
          {group}
        </p>,
      );
    }
    lastGroup = group;
    cells.push(
      <div key={s.id} className={s.kind === 'video' && s.lead ? 'sm:col-span-2' : undefined}>
        {s.kind === 'video' ? <StoryVideoCard story={s} lead={s.lead} /> : <ExpandableQuote quote={s.quote} />}
      </div>,
    );
  }
  return <RevealStagger className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{cells}</RevealStagger>;
}

function NextStep({ next }: { next: Block['next'] }) {
  return (
    <Link href={next.href} className="group inline-flex min-h-[44px] w-fit items-center gap-2 text-[14px] font-semibold leading-[22px] text-content-brand hover:underline">
      {next.label}
      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-hover:translate-x-1">
        <path d="M4 12h16m0 0-6-6m6 6-6 6" />
      </svg>
    </Link>
  );
}

const SCROLL_MARGIN = 'scroll-mt-[calc(var(--header-h)+72px)]';

export function TestimonialsSections({ stories }: { stories: readonly Story[] }) {
  const sections = buildSections(stories);
  return (
    <div className="mx-auto flex max-w-[1248px] flex-col gap-10 lg:gap-14">
      <JumpBar links={jumpLinks(sections)} />
      {sections.map((section) => (
        <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className={`flex flex-col gap-8 ${SCROLL_MARGIN}`}>
          <header className="flex flex-col gap-2">
            <h2 id={`${section.id}-heading`} className="font-heading text-[28px] font-semibold leading-[38px] text-brand-teal lg:text-[32px] lg:leading-[44px]">
              {section.title}
            </h2>
            <p className="m-0 text-[16px] leading-[26px] text-text-default">{section.intro}</p>
          </header>
          {section.blocks.map((block) => (
            <div key={block.id ?? section.id} id={block.id} className={`flex flex-col gap-6 ${SCROLL_MARGIN}`}>
              {block.heading ? (
                <div className="flex flex-col gap-1">
                  <h3 className="font-heading text-[22px] font-semibold leading-[30px] text-brand-teal">{block.heading}</h3>
                  {block.intro ? <p className="m-0 text-[16px] leading-[26px] text-text-default">{block.intro}</p> : null}
                </div>
              ) : null}
              <StoryGrid stories={block.stories} />
              <NextStep next={block.next} />
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
```

`TestimonialsSections` has no `'use client'` on purpose: it is a server component that renders client children.

- [ ] **Step 8: Run the tests to see them pass**

Run: `npx vitest run tests/unit/expandable-quote.test.tsx tests/unit/video-dialog.test.tsx tests/unit/story-video-card.test.tsx tests/unit/jump-bar.test.tsx`
Expected: PASS. If `video-testimonial.test.tsx` now fails because `VideoDialog`'s panel changed, fix the assertion that reads the old `max-w` class; do not change behaviour.

---

### Task 4: Wire the page, remove the old grid, update the tests that pinned it

**Files:**
- Modify: `components/pages/testimonials/TestimonialsPage.tsx`
- Modify: `components/pages/testimonials/content.ts`
- Delete: `components/pages/testimonials/TestimonialsGrid.tsx`
- Delete: `tests/unit/testimonials-grid.test.tsx` (its tests moved in Task 3)
- Modify: `tests/unit/video-testimonial.test.tsx`
- Modify: `tests/e2e/stories.spec.ts` (3 tests)

**Interfaces:**
- Consumes: `TestimonialsSections`, `STORIES`.
- Produces: the finished page.

- [ ] **Step 1: Update `TestimonialsPage.tsx`**

Replace the imports of `TESTIMONIALS, VIDEO_TESTIMONIAL` and `TestimonialsGrid` with:

```tsx
import { STORIES } from '@/lib/testimonial-stories';
import { TestimonialsSections } from './TestimonialsSections';
```

Replace `<TestimonialsGrid quotes={TESTIMONIALS} video={VIDEO_TESTIMONIAL} />` with `<TestimonialsSections stories={STORIES} />`. Keep the hero, the comment about review structured data, and `CtaPanel`.

- [ ] **Step 2: Trim `content.ts`**

Remove `chipsLabel`, `TestimonialGroup`, `GROUPS`, `testimonialGroups` and the `WithAudience` type. Keep `title`, `subtitle`, `cta` and `LONG_QUOTE`. Keep the `Testimonial` type import only if still used.

- [ ] **Step 3: Delete the old grid and its test**

Delete `components/pages/testimonials/TestimonialsGrid.tsx` and `tests/unit/testimonials-grid.test.tsx`. Run `grep -rn "TestimonialsGrid\|testimonialGroups" app components lib tests` and fix every hit. `tests/unit/video-testimonial.test.tsx` imports `TestimonialsGrid`: remove that import and the test that used it, keeping the `VideoTestimonialCard` tests (the home page still uses that card).

- [ ] **Step 4: Update `tests/e2e/stories.spec.ts`**

Replace the three old testimonials tests (the chips test near line 115, "the video card leads row 1" near line 167, "the video card stacks full width on a phone" near line 193) with a single test that matches the new page:

```ts
test('testimonials: sections with a jump bar, 7 videos and 3 written quotes', async ({ page }) => {
  await page.goto('/testimonials');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What families and professionals say');
  await expect(page.getByRole('navigation', { name: 'Jump to a group' }).getByRole('link')).toHaveCount(3);
  await expect(page.getByRole('button', { name: /^Watch / })).toHaveCount(7);
  await expect(page.getByRole('figure')).toHaveCount(3);
});
```

Keep the overflow test and the home tests as they are.

- [ ] **Step 5: Run unit tests and lint**

Run: `npm test && npm run lint`
Expected: all pass. Fix any failure before moving on.

---

### Task 5: End-to-end tests, then check it on phones

**Files:**
- Create: `tests/e2e/testimonials.spec.ts`
- Create then delete: `tests/e2e/zz-shots.spec.ts` (a throwaway; delete it at the end of this task)
- Modify (only if the checks below find a problem): files from Tasks 3 and 4

- [ ] **Step 1: Write the e2e spec**

Create `tests/e2e/testimonials.spec.ts`:

```ts
import { expect, test } from '@playwright/test';
import { noConsentBanner } from './helpers';

const MEDIA = /\/media\/testimonials\/|amazonaws\.com\//;
const HEADER_AND_BAR = 130; // 74 px header plus the jump bar

test.beforeEach(async ({ page }) => {
  await noConsentBanner(page);
  await page.route(MEDIA, (route) => route.fulfill({ status: 200, contentType: 'video/mp4', body: '' }));
});

test.describe('desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('shows the sections, the jump bar and every story once', async ({ page }) => {
    await page.goto('/testimonials');
    await expect(page.getByRole('heading', { level: 2, name: 'Parents' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Therapists, centres and schools' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: 'Schools' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Watch / })).toHaveCount(7);
    await expect(page.getByRole('figure')).toHaveCount(3);
    await expect(page.getByRole('button', { name: /^Watch Pavani/ })).toHaveCount(1);
  });

  test('loads no video until a card is pressed, then Escape returns focus to the card', async ({ page }) => {
    await page.goto('/testimonials');
    const card = page.getByRole('button', { name: /^Watch Swathi/ });
    await expect(page.locator('video')).toHaveCount(0);
    await card.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.locator('video')).toHaveAttribute('src', /\/media\/testimonials\/swathi\.mp4$/);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(card).toBeFocused();
  });

  test('a jump link lands the group below the header and the jump bar', async ({ page }) => {
    await page.goto('/testimonials');
    await page.getByRole('navigation', { name: 'Jump to a group' }).getByRole('link', { name: 'Schools' }).click();
    await expect(page).toHaveURL(/#schools$/);
    await page.waitForTimeout(400);
    const top = await page.locator('#schools').evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(HEADER_AND_BAR);
    expect(top).toBeLessThan(400);
  });

  test('opening /testimonials#schools lands the Schools block clear of the header', async ({ page }) => {
    await page.goto('/testimonials#schools');
    await page.waitForTimeout(400);
    const top = await page.locator('#schools').evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(HEADER_AND_BAR);
    expect(top).toBeLessThan(500);
  });

  test('a video that fails to load shows a message and the page keeps working', async ({ page }) => {
    await page.route('**/media/testimonials/swathi.mp4', (route) => route.abort());
    await page.goto('/testimonials');
    await page.getByRole('button', { name: /^Watch Swathi/ }).click();
    await expect(page.getByRole('alert')).toContainText('isn’t loading');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test.describe('phone, portrait', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test('has no horizontal overflow, with cards full width and every control at least 44 px tall', async ({ page }) => {
    await page.goto('/testimonials');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const cards = page.getByRole('button', { name: /^Watch / });
    for (const box of await cards.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height }; }))) {
      expect(box.w).toBeGreaterThan(300);
      expect(box.h).toBeGreaterThanOrEqual(44);
    }
    const links = page.getByRole('navigation', { name: 'Jump to a group' }).getByRole('link');
    for (const h of await links.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(h).toBeGreaterThanOrEqual(44);
  });

  test('the jump bar scrolls sideways inside itself, not the page', async ({ page }) => {
    await page.goto('/testimonials');
    const nav = page.getByRole('navigation', { name: 'Jump to a group' });
    const fits = await nav.evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
    // Either all three links fit, or the bar scrolls on its own. The page must not.
    expect(fits || (await nav.evaluate((el) => getComputedStyle(el).overflowX)) === 'auto').toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test('the dialog fits the screen and its close button is reachable', async ({ page }) => {
    await page.goto('/testimonials');
    await page.getByRole('button', { name: /^Watch Swathi/ }).tap();
    const panel = (await page.getByRole('dialog').boundingBox())!;
    expect(panel.x).toBeGreaterThanOrEqual(0);
    expect(panel.x + panel.width).toBeLessThanOrEqual(375);
    const close = (await page.getByRole('button', { name: 'Close video' }).boundingBox())!;
    expect(close.y).toBeGreaterThanOrEqual(0);
    await page.getByRole('button', { name: 'Close video' }).tap();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test.describe('phone, landscape', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });

  test('the close button stays on screen', async ({ page }) => {
    await page.goto('/testimonials');
    await page.getByRole('button', { name: /^Watch Swathi/ }).tap();
    const close = (await page.getByRole('button', { name: 'Close video' }).boundingBox())!;
    expect(close.y).toBeGreaterThanOrEqual(0);
    expect(close.y + close.height).toBeLessThanOrEqual(375);
    const panel = (await page.getByRole('dialog').boundingBox())!;
    expect(panel.y + panel.height).toBeLessThanOrEqual(375);
  });
});

test.describe('narrow phone', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });

  test('the longest role text wraps without overflow', async ({ page }) => {
    await page.goto('/testimonials');
    await expect(page.getByText('Deputy Director (Admn.) Incharge, NIEPID')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
```

- [ ] **Step 2: Run the e2e spec**

Run: `npx playwright test tests/e2e/testimonials.spec.ts`
Expected: PASS (the first run also builds the site, which takes a few minutes). Fix any real failure in the components, not in the test. Likely fixes:
- A jump link lands under the header: raise `SCROLL_MARGIN` in `TestimonialsSections.tsx`.
- The jump bar's white background hides the section heading on scroll: that is intended. If the bar looks cramped, adjust `py-3`, not the sticky `top`.
- A card is narrower than 300 px at 375: check for a stray `max-w` or a grid `min-width` issue.

- [ ] **Step 3: Take screenshots and look at them**

Create the throwaway `tests/e2e/zz-shots.spec.ts`. It saves PNGs to `/private/tmp/claude-501/-Users-samarthkumar-CBT-cbt-site/447505e2-970c-47c7-beaf-a97e5cfb3f5b/scratchpad/shots/` (outside the repo) for: full page at 360, 375, 390, 768, 1024 and 1440 wide; the dialog open at 375×812 and at 667×375; and the page scrolled so the jump bar is stuck, at 375 and 1440. Use `page.screenshot({ path, fullPage: true })`, call `noConsentBanner(page)` first, and route media as in the spec above. Run it, then open the images with the Read tool and check each of these by eye:

- The jump bar is under the fixed header, not behind it, and nothing shows through it.
- At 375 and 390, cards are one column, the poster fills the card, and no text is clipped or overlaps.
- At 768, cards are two columns and the lead spans both.
- At 1024 and 1440, cards are three columns, the lead spans two with poster left and text right, and the NIEPID label sits above its two videos.
- The Schools block has its own heading under the merged section heading.
- Each next-step link is visible and not crowded by the card above it.
- The dialog at 667×375 shows the whole video and the close button.

Write what you saw per width in your report, including anything you fixed.

- [ ] **Step 4: Delete the throwaway**

Delete `tests/e2e/zz-shots.spec.ts`. Confirm with `git status --short tests/e2e` that only `testimonials.spec.ts` (new) and `stories.spec.ts` (modified) remain.

- [ ] **Step 5: Run the existing mobile and stories specs**

Run: `npx playwright test tests/e2e/mobile.spec.ts tests/e2e/stories.spec.ts tests/e2e/home.spec.ts`
Expected: PASS. The home page must be unchanged. If a home test fails, the cause is the shared `VideoDialog` change from Task 3: fix it there.

---

### Task 6: Final verification

- [ ] **Step 1: Run everything**

Run in this order and report the result of each:
1. `npm run lint`
2. `npm test`
3. `npm run build`
4. `npx playwright test tests/e2e/testimonials.spec.ts tests/e2e/stories.spec.ts tests/e2e/mobile.spec.ts tests/e2e/home.spec.ts`

A plain retry of the build has fixed transient failures here before. Anything else, fix it.

- [ ] **Step 2: Copy check**

Re-read every string you added against the copy rules in Global Constraints. List anything you were unsure about.

- [ ] **Step 3: Report**

Reply with: files created, modified and deleted; the result of each command in Step 1; what you saw in the screenshots at each width and what you changed because of it; anything you could not verify (for example, real iOS Safari behaviour); and any decision you made that this plan did not cover. Do not commit and do not push.
